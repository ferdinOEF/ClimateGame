/**
 * Section 49.2 and 49.3: the 2030 cyclone's homes at risk by locality, with nothing built and after the guided start
 * (the guide's dune and the objective's pandanus by Sharada Mandir School), the creek choked and dredged; and what one
 * build on each tile near the school saves. Usage: tsx tools/section49/storm1.ts
 */
import { newPanjimRun } from "../../src/levels/panjimRun";
import { mapById } from "../../src/levels/levelMap";
import { nearestLocality } from "../../src/core/stretch";
import { creekSideHomes } from "../../src/core/creek";
import type { ActionRun } from "../../src/core/actionRun";
import { guideDune, guideTiles } from "../../src/core/guide";
import { sessionRun } from "../../tests/helpers/sessionRun";
import { LEVEL_BY_ID } from "../../src/levels/levels";
import { PANJIM_LEVEL_ID } from "../../src/levels/panjimRun";

const map = mapById("panaji")!;
const byPlace = (keys: readonly string[]): string => {
  const count = new Map<string, number>();
  for (const key of keys) {
    const [q, r] = key.split(",").map(Number);
    const name = nearestLocality({ q, r }, map.localities)?.name ?? "?";
    count.set(name, (count.get(name) ?? 0) + 1);
  }
  return [...count].sort().map(([n, c]) => `${n} ${c}`).join(", ");
};
const atRisk = (run: ActionRun): string[] => [...(run.exposureFor(run.schedule[0])?.housesAtRisk ?? [])];
export function report(label: string, run: ActionRun): void {
  const keys = atRisk(run);
  const side = new Set(creekSideHomes(run.state));
  console.log(`${label}: ${keys.length} at risk (${byPlace(keys)}); creek side ${keys.filter((k) => side.has(k)).length}: ${keys.join(" ")}`);
}

const run = newPanjimRun();
report("2030, nothing built", run);



const live = sessionRun(LEVEL_BY_ID.get(PANJIM_LEVEL_ID)!);
console.log("rows", live.prep.map((r) => r.label));
console.log("picks", live.objective!.picks.map((p) => `${p.elementId}@${p.key}`), "lost", live.objective!.lostBefore, "->", live.objective!.lostAfter);
report("before guided start", live);
const tiles = guideTiles(live.objective!.picks, live.objective!.picks.some((p) => p.elementId === "dune") ? null : guideDune(live));
console.log("guide", JSON.stringify(tiles));
for (const t of tiles ?? []) { const [q, r] = t.key.split(",").map(Number); console.log(t.key, live.build({ q, r }, t.elementId).ok); }
report("after guided start (creek choked)", live);
live.state.creek!.clean = true;
report("after guided start, creek dredged", live);
