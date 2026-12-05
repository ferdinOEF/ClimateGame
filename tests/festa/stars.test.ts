import { describe, expect, it } from "vitest";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { WALL } from "@core/festa/board";
import { NATURE_LIFE, POINTS_PER_MANGROVE_BANK, STAR_COUNT, STAR_HOMES_SHARE, floodStarLines, natureOf, resolveDay } from "@core/festa/rules";
import { postFestaBoard, type FestaCtx } from "../../server/festa/handlers";
import { memoryDb } from "../helpers/memoryDb";

/** Section 44.7 (owner decision, game rules): nature on the creek, its points, and five stars at most. */
const { board, day } = loadFestaDay();
const banks = board.tiles.flatMap((t, i) => (t.playable && t.type === "bank" ? [i] : []));
const bare = banks.filter((i) => !board.tiles[i].standing);
const khazans = board.tiles.flatMap((t, i) => (t.playable && t.type === "khazan" ? [i] : []));
const creek = board.tiles.flatMap((t, i) => (t.playable && t.type === "creek" ? [i] : []));

describe("Section 44.7: nature on the creek", () => {
  it("starts at 100%; mangroves hold the most life, bare mud some, a wall little", () => {
    expect(natureOf(board, []).percent).toBe(100);
    expect(NATURE_LIFE.mangrove).toBeGreaterThan(NATURE_LIFE.mud);
    expect(NATURE_LIFE.mud).toBeGreaterThan(NATURE_LIFE.wall);
  });

  it("planting raises it above 100%; a wall on mud lowers it a little; a wall that cuts mangroves lowers it a lot", () => {
    const plant = natureOf(board, [bare[0]]).percent;
    const mudWall = natureOf(board, [bare[0] + WALL]).percent;
    const cutWall = natureOf(board, [board.standing[0] + WALL]).percent;
    expect(plant).toBeGreaterThan(100);
    expect(mudWall).toBeLessThan(100);
    expect(cutWall).toBeLessThan(mudWall);
    expect(100 - cutWall).toBeGreaterThan(2 * (100 - mudWall));
    expect(natureOf(board, [board.standing[0] + WALL]).cut).toBe(1);
  });

  it("desilting and khazans leave it as it is", () => {
    expect(natureOf(board, [...khazans.slice(0, 5), ...creek.slice(0, 5)]).percent).toBe(100);
  });

  it("10 points for each playable bank with mangroves at the end of the day", () => {
    const plan = [...bare.slice(0, 3), board.standing[0] + WALL];
    const r = resolveDay(day, plan);
    expect(r.nature.mangroveBanks).toBe(board.standing.length - 1 + 3);
    expect(r.naturePoints).toBe(r.nature.mangroveBanks * POINTS_PER_MANGROVE_BANK);
    expect(r.points).toBe(r.floods[0].points + r.floods[1].points + r.naturePoints);
  });
});

describe("Section 44.7: five stars, one per line", () => {
  const flood1 = (flooded: number, festWet = false) => floodStarLines({ flood: 1, atRisk: 81, flooded, festWet });

  it("five at most", () => {
    expect(STAR_COUNT).toBe(5);
    for (const r of [resolveDay(day, []), resolveDay(day, bare.slice(0, 15))]) {
      expect(r.starLines).toHaveLength(5);
      expect(r.stars).toBe(r.starLines.filter(Boolean).length);
    }
  });

  it("star 1: the Festa stays dry in the big flood", () => {
    expect(flood1(81, false)[0]).toBe(true);
    expect(flood1(0, true)[0]).toBe(false);
  });

  it("star 2: every home dry at the high tide", () => {
    expect(floodStarLines({ flood: 0, atRisk: 17, flooded: 0, festWet: false })).toEqual([true]);
    expect(floodStarLines({ flood: 0, atRisk: 17, flooded: 1, festWet: false })).toEqual([false]);
  });

  it("star 3: at least 85% of homes dry in the big flood", () => {
    expect(STAR_HOMES_SHARE).toBe(0.85);
    const most = Math.floor(81 * 0.15);
    expect(flood1(most)[1]).toBe(true);
    expect(flood1(most + 1)[1]).toBe(false);
  });

  it("star 4: every home dry in the big flood", () => {
    expect(flood1(0)[2]).toBe(true);
    expect(flood1(1)[2]).toBe(false);
  });

  it("star 5: nature on the creek at 100% or more at the end of the day", () => {
    expect(resolveDay(day, [bare[0] + WALL]).starLines[4]).toBe(false);
    expect(resolveDay(day, [bare[0] + WALL, bare[1], khazans[0]]).starLines[4]).toBe(true);
    expect(resolveDay(day, [board.standing[0] + WALL, bare[1]]).starLines[4]).toBe(false);
  });

  it("the day's lines follow its floods", () => {
    const r = resolveDay(day, [...bare.slice(0, 5), ...khazans.slice(0, 10)]);
    expect(r.starLines[0]).toBe(!r.floods[1].festWet);
    expect(r.starLines[1]).toBe(r.floods[0].flooded === 0);
    expect(r.starLines[3]).toBe(r.floods[1].flooded === 0);
    expect(r.floods[0].stars + r.floods[1].stars + (r.starLines[4] ? 1 : 0)).toBe(r.stars);
  });

  it("the server's replay computes the same stars and points, and records them", async () => {
    const plan = [...bare.slice(0, 5), ...khazans.slice(0, 5), ...creek.slice(0, 5)];
    const want = resolveDay(day, plan);
    const db = memoryDb();
    await db.apply();
    const ctx: FestaCtx = { sql: db, env: { RATE_SALT: "s" }, ip: "10.9.0.7", now: new Date("2026-12-05T18:00:00Z"), day: () => day };
    const runId = "00000447-0000-4000-8000-000000000447";
    const res = await postFestaBoard(ctx, { runId, name: "Stars", builds: plan });
    expect(res.status).toBe(200);
    expect(res.body.points).toBe(want.points);
    const run = (await db.query("SELECT stars FROM runs WHERE id = $1", [runId]))[0] as { stars: number[] };
    expect(run.stars.reduce((a, b) => a + b, 0)).toBe(want.stars);
    const row = (await db.query("SELECT stars FROM board WHERE name = $1", ["Stars"]))[0] as { stars: number };
    expect(Number(row.stars)).toBe(want.stars);
  });
});
