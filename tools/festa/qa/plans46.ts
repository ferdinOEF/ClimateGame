/** Section 46 QA: the plans the screenshots play (a dry, a partly flooded and a fully flooded day), as JSON. */
import { loadFestaDay } from "../loadBoard";
import { planFor } from "../bestPlan";
import { resolveDay } from "../../../src/core/festa/rules";

const { board } = loadFestaDay();
const mixes = {
  dry: { khazans: 2, planted: 5, desilts: 3, front: false, extraWalls: 0 },
  partly: { khazans: 2, planted: 4, desilts: 4, front: false, extraWalls: 0 },
  flooded: { khazans: 0, planted: 2, desilts: 3, front: false, extraWalls: 5 },
  walls: { khazans: 5, planted: 0, desilts: 2, front: true, extraWalls: 0 }
};
const out: Record<string, { plan: number[]; cm: number; state: string }> = {};
for (const [k, m] of Object.entries(mixes)) {
  const plan = planFor(board, m);
  if (!plan) continue;
  const r = resolveDay(board, plan);
  out[k] = { plan, cm: r.cm, state: r.state };
}
console.log(JSON.stringify(out));
