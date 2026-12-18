/**
 * Section 51.2: a best plan file's points and homes as the game plays it (Play Panjim, points on, objectives chosen as
 * the game chooses them).
 *
 *   npx tsx tools/section51/planPoints.ts <best_plan.json>
 */
import fs from "node:fs";
import { newPanjimRun } from "../../src/levels/panjimRun";
import { runPoints } from "../../src/core/resiliencePoints";

const file = process.argv[2] ?? "docs/qa/section51/bestplan/best_plan.json";
const plan = JSON.parse(fs.readFileSync(file, "utf8")) as { goal1: { actions: { action: string; elementId: string; q: number; r: number }[] } };
const run = newPanjimRun();
for (const a of plan.goal1.actions) {
  const coord = { q: a.q, r: a.r };
  const ok = (a.action === "dredge" ? run.dredge() : a.action === "repair" ? run.repair(coord) : run.build(coord, a.elementId)).ok;
  if (!ok) throw new Error(`refused: ${JSON.stringify(a)}`);
}
const pts = runPoints(run);
console.log(JSON.stringify({ file, points: pts.total, storms: run.schedule.map((c) => { const o = run.outcomes.get(c.id)!; return `${c.id} ${o.stars}★ ${o.housesSaved}/${o.housesTotal} ${run.stormPoints.get(c.id)?.total}`; }), end: pts.end?.total }));
