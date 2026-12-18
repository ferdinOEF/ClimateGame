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


const job = (run as unknown as { prep: { tiles?: string[]; picks?: string[] }[] }).prep;
console.log("objective jobs", JSON.stringify(job).slice(0, 600));
