/**
 * Section 51.2: the seed for the best plan search on the board with the north bank out of play. Section 49's seed plans
 * with every action the new board refuses taken out (the breakwater at 6,0, a closed inlet inside Reis Magos, is no
 * longer a first sea tile); the search fills the year again. The search's plan was then saved over the seed
 * (tests/bestPlan.test.ts), so running this again starts the search over from Section 49's seed.
 *
 *   npx tsx tools/section51/makeSeed51.ts
 */
import fs from "node:fs";
import { BOT_LEVEL, newRun } from "../panjimBots/bots";
import type { PlanAction } from "../bestPlan/plan";

const plans = JSON.parse(fs.readFileSync("tools/bestPlan/seed49.json", "utf8")) as PlanAction[][];
const out = plans.map((plan) => {
  const run = newRun("seed51", BOT_LEVEL);
  return plan.filter((a) => {
    const coord = { q: a.q, r: a.r };
    const ok = (a.type === "build" ? run.build(coord, a.elementId) : a.type === "dredge" ? run.dredge() : run.repair(coord)).ok;
    if (!ok) console.log("refused, left out:", JSON.stringify(a));
    return ok;
  });
});
fs.writeFileSync("tools/bestPlan/seed51.json", JSON.stringify(out));
console.log(`${out.length} seed plans, ${out.map((p) => p.length).join(", ")} actions`);
