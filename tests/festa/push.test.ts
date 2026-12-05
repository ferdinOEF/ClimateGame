import { describe, expect, it } from "vitest";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { WALL } from "@core/festa/board";
import { PUSH_SHARE, creekPlaces, dropField, previewBuild, pushSources, pushedHomes, resolveDay, resolveFlood, resolveHomes, scoreFlood } from "@core/festa/rules";
import { postFestaBoard, type FestaCtx } from "../../server/festa/handlers";
import { memoryDb } from "../helpers/memoryDb";
import saved from "../../docs/qa/section42/best_plan.json";

/** Section 44.6 (owner decision, a game rule): a wall holds the water back, but the water has to go somewhere. */
const { board, day } = loadFestaDay();
const { W, PX, PZ } = board;
const base = [dropField(board, [], 0), dropField(board, [], 1)] as const;
const cellOf = (x: number, z: number) => Math.round(z / PZ) * W + Math.round(x / PX);
const bare = board.tiles.flatMap((t, i) => (t.playable && t.type === "bank" && !t.standing ? [i] : []));
const { banks } = creekPlaces(board);

describe("Section 44.6: walls push the water", () => {
  it("the push is a named share of what the wall holds", () => {
    expect(PUSH_SHARE).toBe(0.6);
  });

  it("a wall raises the water across the creek, and the flood there stands deeper", () => {
    const wall = bare.find((i) => i === 743)!;
    const t = board.tiles[wall];
    const f = dropField(board, [wall + WALL], 0);
    const own = board.creekSide[cellOf(t.x, t.z)];
    let raised = 0;
    for (let i = 0; i < f.length; i++) {
      if (f[i] < base[0][i] - 1e-6) {
        raised++;
        const x = (i % W) * PX;
        const z = Math.floor(i / W) * PZ;
        // raised cells are across from it or along its own bank beyond its ends, never behind it
        if (board.creekSide[i] === own) expect(Math.abs(banks.get(wall)!.s - creekPlaces(board).s[i])).toBeGreaterThan(13);
        expect(Math.hypot(x - t.x, z - t.z)).toBeLessThanOrEqual(110 + 3);
      }
    }
    expect(raised).toBeGreaterThan(50);
    // across the creek, the water is deeper with the wall than without it
    const d0 = resolveFlood(board, [], 1).depth;
    const d1 = resolveFlood(board, [wall + WALL], 1).depth;
    let deeper = 0;
    for (let i = 0; i < d0.length; i++) if (board.creekSide[i] !== own && d1[i] > d0[i] + 0.05) deeper++;
    expect(deeper).toBeGreaterThan(20);
  });

  it("a khazan and a mangrove bank raise the water nowhere", () => {
    const k = board.tiles.findIndex((t) => t.playable && t.type === "khazan");
    for (const b of [k, bare[3]]) {
      for (const flood of [0, 1] as const) {
        const f = dropField(board, [b], flood);
        let lowest = 0;
        for (let i = 0; i < f.length; i++) lowest = Math.min(lowest, f[i] - base[flood][i]);
        expect(lowest).toBeGreaterThanOrEqual(-1e-6);
      }
      expect(pushSources(board, [b], 0)).toEqual([]);
    }
  });

  it("a row of walls pushes along its bank from its two ends only", () => {
    // two neighbouring banks on one side
    const pair = bare.filter((i) => banks.get(i)!.side === 1).sort((a, b) => banks.get(a)!.k - banks.get(b)!.k);
    let a = -1;
    let b = -1;
    for (let k = 0; k + 1 < pair.length; k++) if (banks.get(pair[k + 1])!.k === banks.get(pair[k])!.k + 1) [a, b] = [pair[k], pair[k + 1]];
    expect(a).toBeGreaterThanOrEqual(0);
    const one = pushSources(board, [a + WALL], 0);
    const row = pushSources(board, [a + WALL, b + WALL], 0);
    // one wall: one push across and two along; a row of two: two across (one each) and still two along, at its ends
    expect(one.filter((s) => s.beyond)).toHaveLength(2);
    expect(row.filter((s) => s.beyond)).toHaveLength(2);
    expect(row.filter((s) => !s.beyond)).toHaveLength(2);
    const ends = row.filter((s) => s.beyond).map((s) => s.beyond!);
    const [sa, sb] = [banks.get(a)!.s, banks.get(b)!.s].sort((x, y) => x - y);
    expect(ends.find((e) => e.dir === -1)!.s).toBeLessThan(sa);
    expect(ends.find((e) => e.dir === 1)!.s).toBeGreaterThan(sb);
    // between the two walls, on their own bank, nothing is pushed
    const f = dropField(board, [a + WALL, b + WALL], 0, "kept", true);
    const g = dropField(board, [a + WALL, b + WALL], 0, "kept", false);
    const places = creekPlaces(board).s;
    for (let i = 0; i < f.length; i++) if (board.creekSide[i] === 1 && places[i] > sa && places[i] < sb) expect(f[i]).toBeCloseTo(g[i], 6);
  });

  it("homes the push floods count as flooded, even ones safe with nothing built", () => {
    // every wall on the playable banks of one side: some homes across flood that nothing built left dry
    const east = board.tiles.flatMap((t, i) => (t.playable && t.type === "bank" && banks.get(i)!.side === -1 ? [i + WALL] : [])).slice(0, 15);
    const r = scoreFlood(day, resolveHomes(day, east, 0));
    const p = pushedHomes(day, east, 0);
    expect(p.homes).toBeGreaterThan(0);
    expect(r.extra).toBeGreaterThan(0);
    expect(r.flooded).toBe(r.atRisk - r.kept + r.extra);
  });

  it("the preview, the result and the server agree", async () => {
    const plan: number[] = [];
    const walls = bare.slice(0, 15);
    for (const b of walls) {
      const p = previewBuild(day, plan, b + WALL);
      plan.push(b + WALL);
      const after = scoreFlood(day, resolveHomes(day, plan, p.flood));
      expect(after.flooded).toBe(p.after.homesAtRisk);
      expect(p.before.homesAtRisk - p.homes).toBe(after.flooded);
      expect(p.dried - p.wetted).toBe(p.homes);
    }
    const db = memoryDb();
    await db.apply();
    const ctx: FestaCtx = { sql: db, env: { RATE_SALT: "s" }, ip: "10.9.0.1", now: new Date("2026-12-05T18:00:00Z"), day: () => day };
    const res = await postFestaBoard(ctx, { runId: "00000044-0000-4000-8000-000000000044", name: "Walls", builds: plan });
    expect(res.status).toBe(200);
    expect(res.body.points).toBe(resolveDay(day, plan).points);
  });
});

describe("Section 44 review: a home flooded only by a wall's push counts as lost on the cards", () => {
  it("homesDryAllDay takes off every home in the zone wet in either flood, pushed homes included", () => {
    const { day } = loadFestaDay();
    for (const plan of [[743 + WALL], [743 + WALL, 796 + WALL], (saved as { plan: number[] }).plan]) {
      const r = resolveDay(day, plan);
      const o0 = resolveHomes(day, plan, 0);
      const o1 = resolveHomes(day, plan, 1);
      const wet = day.zone.filter((h) => o0.wetBuildings.has(h) || o1.wetBuildings.has(h)).length;
      expect(r.homesDryAllDay).toBe(Math.max(0, day.homes.length - wet));
      // "every home stayed dry" only when no home went under at all
      if (r.homesDryAllDay === r.homes) expect(r.floods[0].flooded + r.floods[1].flooded).toBe(0);
    }
  });
});
