/**
 * Section 48.5: storm 1 (the 2030 cyclone) after the guided start. Plays the guided start's two builds (core/guide.ts,
 * the same tiles the game glows) and prints the cyclone's homes at risk before and after, with the place each stands
 * nearest. Usage: npx tsx tools/panjim48/storm1.ts
 */
import { newPanjimRun } from "../../src/levels/panjimRun";
import { guideDune, guideTiles } from "../../src/core/guide";
import { mapById } from "../../src/levels/levelMap";
import { axialDistance } from "../../src/core/hex";

const run = newPanjimRun();
const map = mapById("panaji")!;
const storm = run.nextChallenge()!;
const near = (key: string): string => {
  const [q, r] = key.split(",").map(Number);
  return [...map.localities].sort((a, b) => axialDistance(a, { q, r }) - axialDistance(b, { q, r }))[0].name;
};
const tally = (keys: readonly string[]): string => {
  const by = new Map<string, number>();
  for (const k of keys) by.set(near(k), (by.get(near(k)) ?? 0) + 1);
  return [...by].map(([n, c]) => `${n} ${c}`).join(", ");
};
const before = run.homesAtRiskKeys(storm);
console.log(`${storm.id} strength ${storm.strength}: at risk before ${before.length} (${tally(before)})`);
const picks = run.objective?.picks ?? [];
const tiles = guideTiles(picks, picks.some((p) => p.elementId === "dune") ? null : guideDune(run))!;
for (const t of tiles) {
  const [q, r] = t.key.split(",").map(Number);
  console.log("guided build", t.elementId, t.key, near(t.key), run.build({ q, r }, t.elementId).ok);
}
const after = run.homesAtRiskKeys(storm);
console.log(`after the guided start: ${after.length} (${tally(after)})`);
const school = map.monuments.find((m) => /Sharada/.test(m.name));
if (school) {
  const water = run.exposureFor(storm)?.exposure.get(`${school.q},${school.r}`);
  console.log(`${school.name} (${school.q},${school.r}): water there after the guided start ${water === undefined ? "none" : JSON.stringify(water)}`);
}
