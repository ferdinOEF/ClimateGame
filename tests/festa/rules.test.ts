import { describe, expect, it } from "vitest";
import { loadFestaDay, readField } from "../../tools/festa/loadBoard";
import { distanceTransform, actionForTile, alongCreek, buildOf, frontBanks, WALL } from "@core/festa/board";
import { floodDepth } from "@core/festa/flood";
import {
  ACTIONS,
  CUT_CM,
  DESILT_FULL_CM,
  DESILT_FULL_COUNT,
  DESILT_LATER_CM,
  FLOOD_AFTER,
  FRONT_WALLS_CM,
  KHAZAN_CM,
  MANGROVE_CM,
  PARTLY_UP_TO_CM,
  POINTS_FESTA,
  POINTS_PER_MANGROVE_BANK,
  SURGE_CM,
  cannotBuild,
  desiltCm,
  festaDepthOf,
  festaSafeNow,
  festaState,
  festaWater,
  resolveDay,
  surgeDepth,
  waterFromCounts
} from "@core/festa/rules";
import { planFor, tilesOf, type Mix } from "../../tools/festa/bestPlan";

/** Section 46.1 (owner decisions of 6 December): save the Festa. One surge; the water over the Festa ground in cm. */
const { board } = loadFestaDay();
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
    const depth = floodDepth(board, { level: 3.0, fallPer100m: 0.45 });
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

describe("Section 46.1: one surge after 10 actions", () => {
  it("a bank takes mangroves, khazan land a khazan, the creek desilting; nothing else is buildable", () => {
    expect(actionForTile("bank")).toBe("mangrove");
    expect(actionForTile("khazan")).toBe("khazan");
    expect(actionForTile("creek")).toBe("desilt");
    for (const type of ["land", "plaza", "water", "pond", "mangrove", "marsh", "mudflat"]) expect(actionForTile(type)).toBeNull();
    const plaza = board.tiles.findIndex((t) => t.type === "plaza");
    expect(cannotBuild(board, [], plaza)).toBe("notBuildable");
  });

  it("10 actions, one surge after the 10th, a tile takes one build", () => {
    expect(ACTIONS).toBe(10);
    expect([...FLOOD_AFTER]).toEqual([10]);
    const banks = byAction("mangrove");
    expect(cannotBuild(board, [banks[0]], banks[0])).toBe("taken");
    const full = [...byAction("khazan"), ...byAction("desilt")].slice(0, ACTIONS);
    expect(cannotBuild(board, full, banks[1])).toBe("noActionsLeft");
  });

  it("the rule's numbers, each named", () => {
    expect([SURGE_CM, KHAZAN_CM, MANGROVE_CM, DESILT_FULL_CM, DESILT_FULL_COUNT, DESILT_LATER_CM, FRONT_WALLS_CM, CUT_CM, PARTLY_UP_TO_CM]).toEqual([98, 15, 11, 6, 2, 3, 45, 11, 10]);
    expect(POINTS_FESTA).toEqual({ dry: 500, partly: 200, flooded: 0 });
    expect(POINTS_PER_MANGROVE_BANK).toBe(10);
    expect([0, 1, 2, 3, 4, 5].map(desiltCm)).toEqual([0, 6, 12, 15, 18, 21]);
  });

  it("dry at 0 cm or below, partly flooded up to 10 cm (10 is partly), fully flooded above", () => {
    expect(festaState(-5)).toBe("dry");
    expect(festaState(0)).toBe("dry");
    expect(festaState(0.5)).toBe("partly");
    expect(festaState(10)).toBe("partly");
    expect(festaState(11)).toBe("flooded");
  });
});

describe("Section 46.1: the three banks in front of the Festa", () => {
  it("are the Festa side banks whose place along the creek lies within the plaza's stretch: 798, 851 and 903", () => {
    expect(frontBanks(board.scene)).toEqual([798, 851, 903]);
    expect(board.front).toEqual([798, 851, 903]);
    const festa = alongCreek(board.scene.creek, ...board.scene.fest.centre);
    for (const i of board.front) expect(alongCreek(board.scene.creek, board.tiles[i].x, board.tiles[i].z).side).toBe(festa.side);
  });

  it("only 903 has standing mangroves (the owner expected all three: reported)", () => {
    expect(board.front.map((i) => board.tiles[i].standing)).toEqual([false, false, true]);
  });

  it("one or two walls give the Festa nothing; all three take FRONT_WALLS_CM off", () => {
    const [a, b, c] = board.front;
    expect(festaWater(board, [buildOf(a, "wall")])).toBe(SURGE_CM);
    expect(festaWater(board, [buildOf(a, "wall"), buildOf(b, "wall")])).toBe(SURGE_CM);
    // 903 has standing mangroves: walling it cuts them (CUT_CM back on)
    expect(festaWater(board, [buildOf(a, "wall"), buildOf(b, "wall"), buildOf(c, "wall")])).toBe(SURGE_CM - FRONT_WALLS_CM + CUT_CM);
  });

  it("a wall that cuts standing mangroves anywhere puts CUT_CM back on and lowers nature", () => {
    const standing = board.standing.find((i) => !board.front.includes(i))!;
    const r = resolveDay(board, [standing + WALL]);
    expect(r.cm).toBe(SURGE_CM + CUT_CM);
    expect(r.nature.percent).toBeLessThan(100);
  });
});

/** The owner's scenarios (10 actions each; the surge 98 cm), by the rule's counts. */
const OWNER: { name: string; khazans: number; planted: number; desilts: number; frontWalled: boolean; cut: number; state: string; cm: number }[] = [
  { name: "5 mangroves, 2 khazans, 3 desilts", khazans: 2, planted: 5, desilts: 3, frontWalled: false, cut: 0, state: "dry", cm: -2 },
  { name: "5 mangroves, 1 khazan, 4 desilts", khazans: 1, planted: 5, desilts: 4, frontWalled: false, cut: 0, state: "partly", cm: 10 },
  { name: "4 mangroves, 2 khazans, 4 desilts", khazans: 2, planted: 4, desilts: 4, frontWalled: false, cut: 0, state: "partly", cm: 6 },
  { name: "3 walls in front cutting 3 mangroves, 5 khazans, 2 desilts", khazans: 5, planted: 0, desilts: 2, frontWalled: true, cut: 3, state: "dry", cm: -1 },
  { name: "3 walls in front cutting 3 mangroves, 4 khazans, 3 desilts", khazans: 4, planted: 0, desilts: 3, frontWalled: true, cut: 3, state: "flooded", cm: 11 },
  { name: "5 khazans, 5 desilts", khazans: 5, planted: 0, desilts: 5, frontWalled: false, cut: 0, state: "partly", cm: 2 },
  { name: "5 mangroves, 2 khazans, 2 desilts, 1 wall", khazans: 2, planted: 5, desilts: 2, frontWalled: false, cut: 0, state: "partly", cm: 1 },
  { name: "nothing built", khazans: 0, planted: 0, desilts: 0, frontWalled: false, cut: 0, state: "flooded", cm: 98 }
];

describe("Section 46.1: the owner's scenarios, by the rule", () => {
  for (const o of OWNER) {
    it(`${o.name}: ${o.state}, ${o.cm} cm`, () => {
      const cm = waterFromCounts(o);
      expect(cm).toBe(o.cm);
      expect(festaState(cm)).toBe(o.state);
    });
  }
});

/**
 * The same scenarios on real playable tiles. The board holds every plan but the two with walls cutting three
 * mangroves: in front of the Festa only 903 has standing mangroves, so the walls there cut one, not three (the nearest
 * legal plan, reported).
 */
const REAL: { mix: Mix; state: string; cm: number }[] = [
  { mix: { khazans: 2, planted: 5, desilts: 3, front: false, extraWalls: 0 }, state: "dry", cm: -2 },
  { mix: { khazans: 1, planted: 5, desilts: 4, front: false, extraWalls: 0 }, state: "partly", cm: 10 },
  { mix: { khazans: 2, planted: 4, desilts: 4, front: false, extraWalls: 0 }, state: "partly", cm: 6 },
  { mix: { khazans: 5, planted: 0, desilts: 2, front: true, extraWalls: 0 }, state: "dry", cm: -23 },
  { mix: { khazans: 4, planted: 0, desilts: 3, front: true, extraWalls: 0 }, state: "dry", cm: -11 },
  { mix: { khazans: 5, planted: 0, desilts: 5, front: false, extraWalls: 0 }, state: "partly", cm: 2 },
  { mix: { khazans: 2, planted: 5, desilts: 2, front: false, extraWalls: 1 }, state: "partly", cm: 1 },
  { mix: { khazans: 0, planted: 0, desilts: 0, front: false, extraWalls: 0 }, state: "flooded", cm: 98 }
];

describe("Section 46.1: the owner's scenarios on real tiles", () => {
  REAL.forEach(({ mix, state, cm }, k) => {
    it(`${OWNER[k].name}: ${state}, ${cm} cm`, () => {
      const plan = planFor(board, mix)!;
      expect(plan).not.toBeNull();
      expect(plan.length).toBe(mix.khazans + mix.planted + mix.desilts + (mix.front ? 3 : 0) + mix.extraWalls);
      const r = resolveDay(board, plan);
      expect(r.cm).toBe(cm);
      expect(r.state).toBe(state);
    });
  });
});

describe("Section 46.1: the scoreboard", () => {
  it("Festa dry 500, partly 200, fully flooded 0, plus 10 for each playable bank with mangroves at the end", () => {
    const t = tilesOf(board);
    const dry = resolveDay(board, planFor(board, { khazans: 2, planted: 5, desilts: 3, front: false, extraWalls: 0 })!);
    expect(dry.festaPoints).toBe(500);
    expect(dry.naturePoints).toBe((t.standing.length + 5) * 10);
    expect(dry.points).toBe(dry.festaPoints + dry.naturePoints);
    const partly = resolveDay(board, planFor(board, { khazans: 5, planted: 0, desilts: 5, front: false, extraWalls: 0 })!);
    expect(partly.festaPoints).toBe(200);
    const nothing = resolveDay(board, []);
    expect(nothing.festaPoints).toBe(0);
    expect(nothing.naturePoints).toBe(t.standing.length * 10);
    expect(nothing.stars).toBe(0);
  });

  it("the HUD's Safe now is the result's dry", () => {
    const plan = planFor(board, { khazans: 2, planted: 5, desilts: 3, front: false, extraWalls: 0 })!;
    for (let i = 0; i <= plan.length; i++) expect(festaSafeNow(board, plan.slice(0, i))).toBe(resolveDay(board, plan.slice(0, i)).state === "dry");
  });
});

describe("Section 46.1: the surge as the picture shows it", () => {
  it("the deepest water over the Festa ground is the rule's cm", () => {
    for (const cm of [98, 28, 10, 4]) expect(festaDepthOf(board, surgeDepth(board, cm)) * 100).toBeCloseTo(cm, 0);
    for (const cm of [0, -2, -30]) expect(festaDepthOf(board, surgeDepth(board, cm))).toBe(0);
  });

  it("nothing floods on the far bank of the creek; the creek itself rises", () => {
    const d = surgeDepth(board, 98);
    let far = 0;
    let creek = 0;
    for (let i = 0; i < d.length; i++) {
      if (!board.water0[i] && board.creekSide[i] !== board.festaSide && d[i] > 0) far++;
      if (board.water0[i] && d[i] > 0) creek++;
    }
    expect(far).toBe(0);
    expect(creek).toBeGreaterThan(0);
  });
});
