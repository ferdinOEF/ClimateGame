/**
 * Section 43 QA: a day that keeps the Festa dry in both floods but loses most of the at risk homes in the second (the
 * "Festa stayed dry, but the water reached N homes" headline). Searches random plans with the game's own rules.
 *   npx tsx tools/festa/qa/findDry.ts
 */
import { loadFestaDay } from "../loadBoard";
import { mulberry } from "../random";
import { ACTIONS, cannotBuild, resolveDay } from "../../../src/core/festa/rules";
import { buildOf } from "../../../src/core/festa/board";

const { day } = loadFestaDay();
const rnd = mulberry(43);
const builds: number[] = [];
day.board.tiles.forEach((t, i) => t.actions.forEach((k) => builds.push(buildOf(i, k))));
let best: { plan: number[]; lost: number; atRisk: number } | null = null;
for (let n = 0; n < Number(process.env.N ?? 300); n++) {
  const plan: number[] = [];
  while (plan.length < ACTIONS) {
    const b = builds[Math.floor(rnd() * builds.length)];
    if (cannotBuild(day.board, plan, b) === null) plan.push(b);
  }
  const r = resolveDay(day, plan);
  const f0 = r.floods[0];
  const f1 = r.floods[1];
  if (f0.festWet || f1.festWet) continue;
  const lost = f1.atRisk - f1.kept;
  if (!best || lost > best.lost) {
    best = { plan, lost, atRisk: f1.atRisk };
    console.log(n, JSON.stringify(best));
  }
}
console.log(JSON.stringify(best));
