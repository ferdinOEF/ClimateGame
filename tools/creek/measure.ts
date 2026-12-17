/**
 * Section 48.4: what St Inez creek does to each storm. Plays Panjim with nothing built (skipping years by building
 * nothing is not allowed, so it asks the exposure of each storm on the starting board) with the creek choked and
 * clean, and prints the homes at risk, the creek side homes among them and the difference.
 * Usage: npx tsx tools/creek/measure.ts
 */
import { newPanjimRun } from "../../src/levels/panjimRun";
import { creekSideHomes, CREEK_CHOKED_M, CREEK_CLEAN_M } from "../../src/core/creek";

const run = newPanjimRun({ objectives: false, points: false });
const side = new Set(creekSideHomes(run.state));
console.log(`CREEK_CHOKED_M ${CREEK_CHOKED_M}, CREEK_CLEAN_M ${CREEK_CLEAN_M}, creek side homes ${side.size}`);
for (const challenge of run.schedule) {
  run.state.creek!.clean = false;
  run.moment++;
  const choked = run.homesAtRiskKeys(challenge);
  run.state.creek!.clean = true;
  run.moment++;
  const clean = run.homesAtRiskKeys(challenge);
  run.state.creek!.clean = false;
  run.moment++;
  const chokedSide = choked.filter((k) => side.has(k)).length;
  const cleanSide = clean.filter((k) => side.has(k)).length;
  console.log(`${challenge.id} (${challenge.kind}, ${2026 + challenge.turn - 1}): choked ${choked.length} (creek side ${chokedSide}), clean ${clean.length} (creek side ${cleanSide})`);
}
