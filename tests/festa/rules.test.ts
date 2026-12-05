import { describe, expect, it } from "vitest";
import { loadFestaDay, readField } from "../../tools/festa/loadBoard";
import { distanceTransform, actionForTile, buildKind, buildOf, HOME_GROUND_MIN, HOMES_BY_CREEK, WALL } from "@core/festa/board";
import { floodDepth } from "@core/festa/flood";
import {
  ACTIONS,
  FLOOD_AFTER,
  HAZARDS,
  POINTS_FESTA_DRY,
  POINTS_PER_HOME,
  cannotBuild,
  dropField,
  maxPoints,
  nextFlood,
  resolveDay,
  resolveFlood,
  starsFor,
  whatKeptWaterOut
} from "@core/festa/rules";

/** Section 42.1: the Festa edition's rules and floods (src/core/festa/). */
const { board, day } = loadFestaDay();
const byAction = (kind: string) => board.tiles.map((t, i) => (t.action === kind ? i : -1)).filter((i) => i >= 0);

describe("the flood model is the pipeline's, ported", () => {
  it("matches 04_floods.py's fields with nothing built, at the bundle's levels", () => {
    for (const [hazard, name] of [[{ level: 2.33, fallPer100m: 1.0 }, "tide"], [{ level: 3.0, fallPer100m: 0.45 }, "flood2"]] as const) {
      const ours = floodDepth(board, hazard);
      const ref = readField(name);
      let worst = 0;
      for (let i = 0; i < ours.length; i++) worst = Math.max(worst, Math.abs(ours[i] - ref[i]));
      expect(worst).toBeLessThan(1e-4);
    }
  });

  it("the distance transform is exact on a small case", () => {
    const src = new Uint8Array(25);
    src[12] = 1;
    const d = distanceTransform(src, 5, 5);
    expect(d[12]).toBe(0);
    expect(d[0]).toBeCloseTo(Math.SQRT2 * 2, 5);
    expect(d[2]).toBeCloseTo(2, 5);
  });

  it("water only reaches ground connected to the water", () => {
    // A hollow far below the flood's level that no wet path reaches stays dry: every wet cell is connected.
    const depth = floodDepth(board, HAZARDS[1]);
    const { W, H } = board;
    const seen = new Uint8Array(W * H);
    const q: number[] = [];
    for (let i = 0; i < W * H; i++) if (board.water0[i]) { seen[i] = 1; q.push(i); }
    while (q.length) {
      const i = q.pop()!;
      for (const j of [i - 1, i + 1, i - W, i + W]) {
        if (j < 0 || j >= W * H || seen[j] || Math.abs((j % W) - (i % W)) > 1) continue;
        if (depth[j] > 0 || board.water0[j]) { seen[j] = 1; q.push(j); }
      }
    }
    for (let i = 0; i < W * H; i++) if (depth[i] > 0) expect(seen[i]).toBe(1);
  });
});

describe("tiles and actions", () => {
  it("a bank takes mangroves, khazan land a khazan, the creek desilting; nothing else is buildable", () => {
    expect(actionForTile("bank")).toBe("mangrove");
    expect(actionForTile("khazan")).toBe("khazan");
    expect(actionForTile("creek")).toBe("desilt");
    for (const type of ["land", "plaza", "water", "pond", "mangrove", "marsh", "mudflat"]) expect(actionForTile(type)).toBeNull();
    const plaza = board.tiles.findIndex((t) => t.type === "plaza");
    expect(cannotBuild(board, [], plaza)).toBe("notBuildable");
  });

  it("a tile takes one build, and there are 15 actions", () => {
    const banks = byAction("mangrove");
    expect(cannotBuild(board, [banks[0]], banks[0])).toBe("taken");
    const full = [...byAction("khazan"), ...byAction("desilt")].slice(0, ACTIONS);
    expect(cannotBuild(board, full, banks[1])).toBe("noActionsLeft");
    expect(cannotBuild(board, [], banks[1])).toBeNull();
  });

  it("floods come after action 5 and action 15", () => {
    expect(FLOOD_AFTER).toEqual([5, 15]);
    expect(nextFlood(0)).toBe(0);
    expect(nextFlood(4)).toBe(0);
    expect(nextFlood(5)).toBe(1);
    expect(nextFlood(14)).toBe(1);
    expect(nextFlood(15)).toBeNull();
  });

  it("each action only lowers the water near its tile, and only builds made before a flood count", () => {
    const k = byAction("mangrove")[0];
    const t = board.tiles[k];
    const drop = dropField(board, [k], 0);
    const { W, PX, PZ } = board;
    const at = (x: number, z: number) => drop[Math.round(z / PZ) * W + Math.round(x / PX)];
    expect(at(t.x, t.z)).toBeGreaterThan(0);
    expect(at(t.x + 400, t.z)).toBe(0);
    // A build at action 6 is not there for the high tide.
    const plan = [...byAction("desilt").slice(0, 5), k];
    expect(dropField(board, plan, 0)[Math.round(t.z / PZ) * W + Math.round(t.x / PX)]).toBe(dropField(board, plan.slice(0, 5), 0)[Math.round(t.z / PZ) * W + Math.round(t.x / PX)]);
  });

  it("desilting more than 8 actions before a flood gives half its effect", () => {
    const c = byAction("desilt")[10];
    const filler = [...byAction("khazan"), ...byAction("mangrove")].slice(0, 15);
    const early = [c, ...filler.slice(0, 14)]; // action 1: 14 actions before the second flood
    const late = [...filler.slice(0, 14), c]; // action 15
    const t = board.tiles[c];
    const i = Math.round(t.z / board.PZ) * board.W + Math.round(t.x / board.PX);
    const de = dropField(board, early, 1)[i] - dropField(board, filler.slice(0, 14), 1)[i];
    const dl = dropField(board, late, 1)[i] - dropField(board, filler.slice(0, 14), 1)[i];
    expect(dl).toBeGreaterThan(0);
    expect(de).toBeLessThan(dl * 0.6);
  });
});

describe("Section 43.2: a wall on a bank", () => {
  const bank = byAction("mangrove")[15];
  const t = board.tiles[bank];
  const { W, PX, PZ } = board;
  const cell = (x: number, z: number) => Math.round(z / PZ) * W + Math.round(x / PX);

  it("a bank offers mangroves or a wall; no other tile takes a wall; a tile takes one build", () => {
    expect(t.actions).toEqual(["mangrove", "wall"]);
    expect(buildKind(board, buildOf(bank, "wall"))).toBe("wall");
    expect(buildKind(board, bank)).toBe("mangrove");
    const k = byAction("khazan")[3];
    expect(cannotBuild(board, [], k + WALL)).toBe("notBuildable");
    expect(cannotBuild(board, [bank], bank + WALL)).toBe("taken");
    expect(cannotBuild(board, [bank + WALL], bank)).toBe("taken");
    expect(cannotBuild(board, [], bank + WALL)).toBeNull();
  });

  it("holds the water back strongly right behind it, over a short stretch, and nowhere across the creek", () => {
    // Section 44.5: the standing mangroves are in every field; compare with them as the base
    const base = dropField(board, [], 0);
    const wall = dropField(board, [bank + WALL], 0).map((v, i) => v - base[i]);
    const mang = dropField(board, [bank], 0).map((v, i) => v - base[i]);
    const own = cell(t.x, t.z);
    // Behind it: away from the creek, on its own side.
    let behind = -1;
    let across = -1;
    let far = -1;
    for (let i = 0; i < wall.length; i++) {
      const x = (i % W) * PX;
      const z = Math.floor(i / W) * PZ;
      const d = Math.hypot(x - t.x, z - t.z);
      if (behind < 0 && d < 25 && board.creekSide[i] === board.creekSide[own] && board.distCreek[i] > board.distCreek[own] + 8) behind = i;
      if (across < 0 && d < 60 && board.creekSide[i] !== board.creekSide[own] && board.distCreek[i] > 10) across = i;
      if (far < 0 && d > 100 && d < 130 && board.creekSide[i] === board.creekSide[own]) far = i;
    }
    expect(behind).toBeGreaterThanOrEqual(0);
    expect(wall[behind]).toBeGreaterThan(mang[behind]);
    expect(wall[across]).toBeCloseTo(0, 6);
    expect(wall[far]).toBeCloseTo(0, 6);
    // Mangroves act on both sides of the creek near their bank (Section 44.5: 70 m, so not as far as `far`).
    expect(mang[across]).toBeGreaterThan(0);
  });

  it("what kept the water out has a row for walls", () => {
    const banks = byAction("mangrove");
    const plan = [banks[10] + WALL, banks[11] + WALL, banks[12]];
    const rows = whatKeptWaterOut(day, plan, 0);
    expect(rows.map((r) => r.kind).sort()).toEqual(["mangrove", "wall"]);
    expect(rows.find((r) => r.kind === "wall")!.tiles).toBe(2);
  });
});

describe("homes, the Festa, points and stars", () => {
  it("homes are buildings by the creek, on land, that a flood reaches with nothing built", () => {
    expect(day.homes.length).toBeGreaterThan(40);
    for (const h of day.homes) {
      expect(board.inPlayZone[h]).toBe(1);
      expect(board.onLand[h]).toBe(1);
      expect(day.atRisk[0].has(h) || day.atRisk[1].has(h)).toBe(true);
    }
    expect(HOMES_BY_CREEK).toBe(150);
    expect(HOME_GROUND_MIN).toBe(0.5);
  });

  it("with nothing built the Festa ground floods in the second flood", () => {
    expect(day.festWetBase[1]).toBe(true);
    expect(resolveFlood(board, [], 1).festShare).toBeGreaterThan(0.1);
  });

  it("10 points a home kept dry in each flood, 300 for a dry Festa in the second, never less for losses", () => {
    const nothing = resolveDay(day, []);
    expect(nothing.points).toBe(0);
    expect(nothing.stars).toBe(0);
    expect(maxPoints(day)).toBe((day.atRisk[0].size + day.atRisk[1].size) * POINTS_PER_HOME + POINTS_FESTA_DRY);
    const some = resolveDay(day, byAction("mangrove").slice(0, 15));
    expect(some.points).toBe(some.floods[0].kept * 10 + some.floods[1].kept * 10 + (some.festDry ? 300 : 0));
    expect(some.points).toBeGreaterThanOrEqual(0);
  });

  it("stars at 30%, 55% and 85% of a flood's at risk homes kept dry", () => {
    expect(starsFor(0, 100)).toBe(0);
    expect(starsFor(29, 100)).toBe(0);
    expect(starsFor(30, 100)).toBe(1);
    expect(starsFor(55, 100)).toBe(2);
    expect(starsFor(84, 100)).toBe(2);
    expect(starsFor(85, 100)).toBe(3);
  });

  it("what kept the water out: a row for each kind the player built, none for the rest", () => {
    const plan = [byAction("mangrove")[10], byAction("mangrove")[11], byAction("desilt")[5]];
    const rows = whatKeptWaterOut(day, plan, 0);
    expect(rows.map((r) => r.kind).sort()).toEqual(["desilt", "mangrove"]);
    expect(rows.find((r) => r.kind === "mangrove")!.tiles).toBe(2);
  });
});
