/**
 * Section 42.2: a perfect Festa day exists. Replays docs/qa/section42/best_plan.json through the game's own rules: no
 * home lost in either flood, the Festa ground dry. After any change to a Festa rule or the board, search again
 * (npx tsx tools/festa/bestPlan.ts) and commit the new plan.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ACTIONS, EFFECTS, HAZARDS, cannotBuild, maxPoints, resolveDay } from "../../src/core/festa/rules";
import { loadFestaDay } from "../../tools/festa/loadBoard";

const saved = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../docs/qa/section42/best_plan.json"), "utf8")) as {
  rules: { hazards: unknown; effects: unknown };
  plan: number[];
};

describe("Section 42.2: the best Festa plan", () => {
  const { day } = loadFestaDay();

  it("was searched with the rules the game has now", () => {
    expect(saved.rules.hazards).toEqual(JSON.parse(JSON.stringify(HAZARDS)));
    expect(saved.rules.effects).toEqual(JSON.parse(JSON.stringify(EFFECTS)));
  });

  it("is a legal day: 15 actions, each on a tile that takes it", () => {
    expect(saved.plan).toHaveLength(ACTIONS);
    saved.plan.forEach((tile, i) => expect(cannotBuild(day.board, saved.plan.slice(0, i), tile)).toBeNull());
  });

  it("loses no home in the high tide or the second flood and keeps the Festa ground dry", () => {
    const r = resolveDay(day, saved.plan);
    expect(r.floods[0].flooded).toBe(0);
    expect(r.floods[1].flooded).toBe(0);
    expect(r.festDry).toBe(true);
    expect(r.floods[0].points + r.floods[1].points).toBe(maxPoints(day));
    // Section 44.7: stars 1 to 4 (the homes and the Festa); star 5 (nature) waits for the balance step's new plan
    expect(r.starLines.slice(0, 4)).toEqual([true, true, true, true]);
  });
});

/**
 * Section 43.4: it takes a mix. The best plan of each kind alone (searched with the plan above) floods the Festa in the
 * second flood and gets at most 3 of 6 stars; with nothing built every home at risk is lost and the Festa floods.
 */
describe("Section 43.4: one kind alone is not enough", () => {
  const { day } = loadFestaDay();
  const singles = (saved as unknown as { singles: Record<string, { plan: number[] }> }).singles;

  it("nothing built loses every home and floods the Festa", () => {
    const r = resolveDay(day, []);
    expect(r.floods[0].kept + r.floods[1].kept).toBe(0);
    expect(r.festDry).toBe(false);
  });

  it("each kind alone, walls included, floods the Festa with at most 3 stars", () => {
    expect(Object.keys(singles).sort()).toEqual(["desilt", "khazan", "mangrove", "wall"]);
    for (const [kind, s] of Object.entries(singles)) {
      const r = resolveDay(day, s.plan);
      expect(r.festDry, kind).toBe(false);
      expect(r.stars, kind).toBeLessThanOrEqual(3);
    }
  });

  it("the high tide is at most 2.33 m", () => {
    expect(HAZARDS[0].level).toBeLessThanOrEqual(2.33);
  });
});
