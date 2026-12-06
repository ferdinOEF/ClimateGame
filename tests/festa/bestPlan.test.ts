/**
 * Section 46.1: the best Festa day. Replays docs/qa/section42/best_plan.json through the game's own rules. After any
 * change to a Festa rule or the board, search again (npm run bestplan:festa) and commit the new plan.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ACTIONS, cannotBuild, maxPoints, resolveDay } from "../../src/core/festa/rules";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { RULE_NUMBERS, allMixes, bestOf } from "../../tools/festa/bestPlan";

const saved = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../docs/qa/section42/best_plan.json"), "utf8")) as {
  rules: unknown;
  plan: number[];
  result: { points: number; cm: number };
};

describe("Section 46.1: the best Festa plan", () => {
  const { board } = loadFestaDay();

  it("was searched with the rules the game has now", () => {
    expect(saved.rules).toEqual(JSON.parse(JSON.stringify(RULE_NUMBERS)));
  });

  it("is a legal day: 10 actions, each on a tile that takes it", () => {
    expect(saved.plan).toHaveLength(ACTIONS);
    saved.plan.forEach((b, i) => expect(cannotBuild(board, saved.plan.slice(0, i), b)).toBeNull());
  });

  it("keeps the Festa dry and scores what was recorded; no legal mix scores more", () => {
    const r = resolveDay(board, saved.plan);
    expect(r.state).toBe("dry");
    expect([r.points, r.cm]).toEqual([saved.result.points, saved.result.cm]);
    expect(r.points).toBeLessThanOrEqual(maxPoints(board));
    expect(bestOf(allMixes(board)).result.points).toBe(r.points);
  });

  it("nothing built floods the Festa, 98 cm over", () => {
    const r = resolveDay(board, []);
    expect(r.state).toBe("flooded");
    expect(r.cm).toBe(98);
  });
});
