import { describe, expect, it } from "vitest";
import { loadFestaDay, readScene } from "../../tools/festa/loadBoard";
import { WALL, buildKind } from "@core/festa/board";
import { cannotBuild, cutCost, resolveDay, resolveFlood, resolveHomes, scoreFlood, standingKept } from "@core/festa/rules";

/** Section 44.5: plant where there are none; a wall on mangroves cuts them down. */
const { board, day } = loadFestaDay();
const scene = readScene();

describe("Section 44.5: banks with standing mangroves", () => {
  it("the pipeline marks them; ten playable banks, four on the west side and six on the east", () => {
    expect(board.standing).toEqual([466, 499, 501, 543, 545, 901, 903, 956, 1006, 1220]);
    const side = (i: number) => board.creekSide[Math.round(board.tiles[i].z / board.PZ) * board.W + Math.round(board.tiles[i].x / board.PX)];
    expect(board.standing.filter((i) => side(i) === 1)).toHaveLength(4);
    expect(board.standing.filter((i) => side(i) === -1)).toHaveLength(6);
    for (const i of board.standing) expect(scene.mangroveStanding).toContain(i);
  });

  it("a bank with standing mangroves offers only the wall; a bank without offers both", () => {
    for (const i of board.standing) {
      expect(board.tiles[i].actions).toEqual(["wall"]);
      expect(buildKind(board, i)).toBeNull();
      expect(cannotBuild(board, [], i)).toBe("notBuildable");
      expect(cannotBuild(board, [], i + WALL)).toBeNull();
    }
    const bare = board.tiles.findIndex((t) => t.playable && t.type === "bank" && !t.standing);
    expect(board.tiles[bare].actions).toEqual(["mangrove", "wall"]);
  });

  it("they protect in the base, as built mangrove banks: without them more homes flood", () => {
    // in the high tide they keep homes dry on their own; in the big flood they lower the water, but every home at risk
    // floods with nothing built either way
    const kept = resolveFlood(board, [], 0, day.zone);
    const none = resolveFlood(board, [], 0, day.zone, "none");
    expect(none.wetBuildings.size).toBeGreaterThan(kept.wetBuildings.size);
    expect(standingKept(day, [], 0).homes).toBeGreaterThan(0);
    const d1 = resolveFlood(board, [], 1).depth;
    const n1 = resolveFlood(board, [], 1, undefined, "none").depth;
    let lower = 0;
    for (let i = 0; i < d1.length; i++) if (d1[i] < n1[i] - 0.05) lower++;
    expect(lower).toBeGreaterThan(100);
  });

  it("a wall that cuts them removes that protection: the homes it lets the water reach count as flooded", () => {
    const plan = board.standing.map((t) => t + WALL).slice(0, 10);
    const cost = cutCost(day, plan, 1);
    expect(cost.banks).toBe(10);
    expect(cost.homes).toBeGreaterThan(0);
    const s = scoreFlood(day, resolveHomes(day, plan, 1));
    const uncut = scoreFlood(day, resolveHomes(day, plan, 1, "uncut"));
    expect(s.flooded).toBeGreaterThan(uncut.flooded);
    // the homes the cut floods: every one counts, at risk with nothing built or not
    expect(s.flooded).toBe(s.atRisk - s.kept + s.extra);
    // a cut only counts from the flood after it: a wall at action 6 cuts nothing in the high tide
    const late = [...board.tiles.flatMap((t, i) => (t.type === "khazan" && t.playable ? [i] : [])).slice(0, 5), board.standing[0] + WALL];
    expect(cutCost(day, late, 0).banks).toBe(0);
    expect(cutCost(day, late, 1).banks).toBe(1);
  });

  it("losses never take points away", () => {
    const plan = board.standing.map((t) => t + WALL);
    expect(resolveDay(day, plan).points).toBeGreaterThanOrEqual(0);
  });
});
