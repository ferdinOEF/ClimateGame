import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { assess, replay, trialBoard, type PlanAction } from "../tools/bestPlan/plan";
import { BOT_LEVEL, newRun } from "../tools/panjimBots/bots";
import { creekSideHomes } from "../src/core/creek";

/**
 * Section 24: the best plan the solver found, replayed through the game's own run with nothing but its actions, gives
 * the stars and homes the plan file says, storm by storm. If the rules or the map change, this fails until the plan is
 * searched again.
 *
 * Section 41.5: the plan was docs/qa/section41/best_plan.json, on Section 41's rules (seawalls and breakwaters at the
 * shore, a seawall holding the river in 2050, the first cyclone at 1.15, the 2050 wind share 0.9, Campal's water edge
 * open, two khazans and a mangrove standing from the start).
 *
 * Section 41.6.2: a storm's path is counted with the standing nature in place (41.6.1). The plan is
 * docs/qa/section41-6/best_plan.json, from `npm run bestplan -- beam=20 keep=16 jobs=4 out=docs/qa/section41-6
 * seed=tools/bestPlan/seed41.json` (Section 41's width, no lever needed; saved as tools/bestPlan/seed41_6.json). It
 * loses no home in any storm: 8 of 8, 42 of 42, 54 of 54, 9 of 9 stars.
 *
 * Section 48.8: with St Inez creek (choked until dredged) and the new points, the plan is
 * docs/qa/section48/bestplan/best_plan.json, from `npm run bestplan -- beam=20 keep=16 jobs=4
 * out=docs/qa/section48/bestplan seed=tools/bestPlan/seed41_6.json`, Dredge and clean among the actions (saved as
 * tools/bestPlan/seed48.json). The path is counted with the creek choked (a dredged creek's homes are in the path and saved). The search was run
 * again from that seed. It loses no home in any storm: 8 of 8, 55 of 55, 56 of 56, 9 of 9.
 *
 * Section 49.4: with the creek surge in every storm (Section 49.2), the plan is docs/qa/section49/bestplan/best_plan.json,
 * from `npm run bestplan -- beam=20 keep=16 jobs=4 out=docs/qa/section49/bestplan seed=tools/bestPlan/seed49.json`,
 * run twice: first seeded with the Section 48 plan, its dredge moved into each of the first five years, then seeded with
 * that run's best (saved over the seed as tools/bestPlan/seed49.json). It dredges in 2026 and loses no home in any
 * storm: 7 of 7, 50 of 50, 62 of 62, 9 of 9; all 20 whole plans the search kept dredge (top10.json).
 *
 * Section 51.2: with the north bank of the Mandovi out of play (owner decision of 18 December 2026), the Section 49
 * plan's breakwater at 6,0 (a closed inlet inside Reis Magos) is refused. The plan is
 * docs/qa/section51/bestplan/best_plan.json, from `npm run bestplan -- beam=20 keep=16 jobs=4
 * out=docs/qa/section51/bestplan seed=tools/bestPlan/seed51.json` (Section 49's seed less that build,
 * tools/section51/makeSeed51.ts; the plan found is saved over that seed). It dredges in 2026 and loses no home in any storm: 7 of 7, 50 of 50, 62 of 62, 9 of 9;
 * 5920 points (Section 49's plan: 5915).
 */
interface PlanFile {
  goal1: { stars: number; lost: number; nineOfNine: boolean; storms: { id: string; stars: number; saved: number; total: number }[]; actions: { action: string; elementId: string; q: number; r: number }[] };
  goal2: { sameAsGoal1: boolean; stars: number; lost: number; everyHomeSaved: boolean; storms: { id: string; stars: number; saved: number; total: number }[]; actions: { action: string; elementId: string; q: number; r: number }[] };
}
const plan = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "../docs/qa/section51/bestplan/best_plan.json"), "utf8")) as PlanFile;
const actionsOf = (rows: PlanFile["goal1"]["actions"]): PlanAction[] =>
  rows.map((r) => (r.action === "repair" || r.action === "dredge" ? { type: r.action, q: r.q, r: r.r } : { type: "build", q: r.q, r: r.r, elementId: r.elementId }));

describe("the best plan, replayed headless", () => {
  for (const goal of ["goal1", "goal2"] as const) {
    it(`${goal}: 25 actions, the same stars and homes saved in every storm`, () => {
      const p = plan[goal];
      expect(p.actions).toHaveLength(25);
      const run = replay(actionsOf(p.actions));
      expect(run.finished).toBe(true);
      const got = run.schedule.map((c) => {
        const o = run.outcomes.get(c.id)!;
        return { id: c.id, stars: o.stars, saved: o.housesSaved, total: o.housesTotal };
      });
      expect(got).toEqual(p.storms.map(({ id, stars, saved, total }) => ({ id, stars, saved, total })));
      expect(got.reduce((s, x) => s + x.stars, 0)).toBe(p.stars);
      expect(got.reduce((s, x) => s + x.total - x.saved, 0)).toBe(p.lost);
    });
  }

  it("states the goals as the replay has them", () => {
    expect(plan.goal1.nineOfNine).toBe(plan.goal1.stars === 9);
    expect(plan.goal2.everyHomeSaved).toBe(plan.goal2.lost === 0);
  });

  // Section 41.5 and 41.6.2 (owner's target): a perfect plan saves every home in all three storms.
  for (const goal of ["goal1", "goal2"] as const) {
    it(`${goal}: the committed plan, replayed through the game's own run, loses no home in any storm and takes 9 of 9 stars`, () => {
      const run = replay(actionsOf(plan[goal].actions));
      expect(run.finished).toBe(true);
      expect(run.schedule).toHaveLength(3);
      for (const c of run.schedule) {
        const o = run.outcomes.get(c.id)!;
        expect(o.housesDamaged, c.id).toBe(0);
        expect(o.housesSaved, c.id).toBe(o.housesTotal);
        expect(o.housesTotal, c.id).toBeGreaterThan(0);
        expect(o.stars, c.id).toBe(3);
      }
      // Its builds are the player's own 25: none is one of the three defenses standing from the start.
      expect(run.buildLog).toHaveLength(25);
      expect([...run.state.elements.values()].filter((inst) => inst.fromStart)).toHaveLength(3);
    });
  }

  it("Section 49.4 (51.2: tools/bestPlan/seed51.json): the committed plan is the search's own, saved as its seed, and dredges the creek once, before the 2030 cyclone", () => {
    const seed = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "../tools/bestPlan/seed51.json"), "utf8")) as PlanAction[][];
    expect(seed).toHaveLength(1);
    expect(seed[0]).toEqual(actionsOf(plan.goal1.actions));
    const dredges = plan.goal1.actions.map((a, i) => (a.action === "dredge" ? i : -1)).filter((i) => i >= 0);
    expect(dredges).toHaveLength(1);
    // The first 5 actions are the years before the 2030 cyclone.
    expect(dredges[0]).toBeLessThan(5);
    expect(plan.goal1.storms.map((s) => `${s.saved} of ${s.total}`)).toEqual(["7 of 7", "50 of 50", "62 of 62"]);
  });

  it("Section 49.4: the best plan without its dredge (that year passing with nothing done) loses creek side homes in every storm that finds any standing, all 8 by the end, and cannot reach full stars", () => {
    const actions = actionsOf(plan.goal1.actions);
    const run = newRun("best-plan", BOT_LEVEL);
    const passYear = (run as unknown as { endYear: () => unknown }).endYear.bind(run);
    for (const a of actions) {
      if (a.type === "dredge") {
        passYear();
        continue;
      }
      const outcome = a.type === "build" ? run.build({ q: a.q, r: a.r }, a.elementId) : run.repair({ q: a.q, r: a.r });
      expect(outcome.ok).toBe(true);
    }
    expect(run.finished).toBe(true);
    expect(run.state.creek!.clean).toBe(false);
    const side = new Set(creekSideHomes(run.state));
    let stars = 0;
    let lost = 0;
    const perStorm: number[] = [];
    for (const c of run.schedule) {
      const record = run.stormRecords.get(c.id)!;
      const n = record.outcome.damagedHouses.filter((key) => side.has(key)).length;
      perStorm.push(n);
      lost += n;
      stars += record.outcome.stars;
    }
    // A ruined home stays ruined: the 2030 cyclone takes 4, the 2040 flood the other 4, and the 2050 storm finds none
    // standing (each storm on a board that still has them takes them: tests/section49Creek.test.ts).
    expect(perStorm).toEqual([4, 4, 0]);
    expect(lost).toBe(side.size);
    expect(stars).toBeLessThan(9);
  });

  it("Section 49.4 (51.2: the Section 51 search): every whole plan the search kept at its last year dredges, the top 10 before the 2030 cyclone", () => {
    const top = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "../docs/qa/section51/bestplan/top10.json"), "utf8")) as { finals: number; finalsThatDredge: number; top10: { stars: number; dredgeYear: number | null }[] };
    expect(top.finals).toBeGreaterThan(0);
    expect(top.finalsThatDredge).toBe(top.finals);
    expect(top.top10).toHaveLength(10);
    for (const row of top.top10) expect(row.dredgeYear !== null && row.dredgeYear < 2030).toBe(true);
  });

  it("Section 49.4: the search with the dredge left out reaches no full stars (docs/qa/section49/bestplan_nodredge)", () => {
    const file = path.resolve(import.meta.dirname, "../docs/qa/section49/bestplan_nodredge/best_plan.json");
    const best = JSON.parse(fs.readFileSync(file, "utf8")) as PlanFile;
    for (const goal of [best.goal1, best.goal2]) {
      expect(goal.actions.some((a) => a.action === "dredge")).toBe(false);
      expect(goal.stars).toBeLessThan(9);
      expect(goal.lost).toBeGreaterThan(0);
    }
  });

  it("scores a board exactly as the run then goes: the solver's assessment before the last build equals the real run after it", () => {
    const actions = actionsOf(plan.goal1.actions);
    const before = replay(actions.slice(0, 24));
    const predicted = assess(before, trialBoard(before, actions[24]));
    const real = replay(actions);
    expect(predicted.storms.map(({ id, stars, saved, total }) => ({ id, stars, saved, total }))).toEqual(
      real.schedule.map((c) => ({ id: c.id, stars: real.outcomes.get(c.id)!.stars, saved: real.outcomes.get(c.id)!.housesSaved, total: real.outcomes.get(c.id)!.housesTotal }))
    );
    // And from the end of the first phase, with the rest of the plan's builds left out: the 2040 and 2050 storms as the resolver has them.
    const phase1 = replay(actions.slice(0, 5));
    const ahead = assess(phase1, phase1.state);
    expect(ahead.storms).toHaveLength(3);
    expect(ahead.storms[0]).toMatchObject({ stars: real.outcomes.get("c1-cyclone")!.stars });
  });

  it("needs its builds after 2040 for the 2050 storm's three stars (Section 26.2)", () => {
    const actions = actionsOf(plan.goal1.actions);
    const real = replay(actions);
    const last = real.schedule[real.schedule.length - 1];
    const target = real.houseStarsFor(last)!.bioThree!;
    expect(real.outcomes.get(last.id)!.biodiversityChange!).toBeGreaterThanOrEqual(target);
    expect(real.outcomes.get(last.id)!.stars).toBe(3);
    // The board after the 2040 flood, nothing more built: the 2050 storm short of three stars. Section 30: on this
    // plan's board that is its homes (37 of 57 saved), as its biodiversity is past the +40 already (+42).
    const at2040 = replay(actions.slice(0, 15));
    expect(assess(at2040, at2040.state).storms[2].stars).toBeLessThan(3);
  });
});
