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
    // Section 44.7: five stars (Section 44's balance): every home dry in both floods, the Festa dry, nature at 100% or more
    expect(r.stars).toBe(5);
    expect(r.nature.percent).toBeGreaterThanOrEqual(100);
  });
});

/**
 * Section 43.4, retuned in Section 44: it takes a mix. The best plan of each kind alone (searched with the plan above)
 * gets at most 2 of 5 stars, well short of the mix's 5; walls, mangroves and khazans alone each lose the Festa in the
 * big flood. Desilting alone keeps it dry but loses most homes: the balance could not make it flood the Festa without
 * also taking away the mix's 5 star day (tools/festa/tune44.ts; Section 44's record). With nothing built every home at
 * risk is lost and the Festa floods.
 */
describe("Section 43.4: one kind alone is not enough", () => {
  const { day } = loadFestaDay();
  const singles = (saved as unknown as { singles: Record<string, { plan: number[] }> }).singles;

  it("nothing built loses every home and floods the Festa", () => {
    const r = resolveDay(day, []);
    expect(r.floods[0].kept + r.floods[1].kept).toBe(0);
    expect(r.festDry).toBe(false);
  });

  it("each kind alone gets at most 2 stars; walls, mangroves and khazans alone lose the Festa", () => {
    expect(Object.keys(singles).sort()).toEqual(["desilt", "khazan", "mangrove", "wall"]);
    for (const [kind, s] of Object.entries(singles)) {
      const r = resolveDay(day, s.plan);
      expect(r.stars, kind).toBeLessThanOrEqual(2);
      if (kind !== "desilt") expect(r.festDry, kind).toBe(false);
      // desilting alone: the Festa dry, but most homes lost in the big flood
      else expect(r.floods[1].flooded / r.floods[1].atRisk, kind).toBeGreaterThan(0.5);
    }
  });

  it("a mix beats walls alone, in stars and in points", () => {
    const walls = resolveDay(day, singles.wall.plan);
    const best = resolveDay(day, saved.plan);
    expect(best.stars).toBeGreaterThan(walls.stars);
    expect(best.points).toBeGreaterThan(walls.points);
  });

  it("the high tide is at most 2.33 m", () => {
    expect(HAZARDS[0].level).toBeLessThanOrEqual(2.33);
  });
});
