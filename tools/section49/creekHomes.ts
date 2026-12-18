/**
 * Section 49.2: the creek side homes, by locality, with their ground, distance to the creek and to the nearest beach
 * tile, and what each storm does to them with the creek choked and dredged (nothing else built).
 * Usage: tsx tools/section49/creekHomes.ts
 */
import { newPanjimRun } from "../../src/levels/panjimRun";
import { mapById } from "../../src/levels/levelMap";
import { creekSideHomes } from "../../src/core/creek";
import { axialDistance } from "../../src/core/hex";
import { nearestLocality } from "../../src/core/stretch";

const map = mapById("panaji")!;
const run = newPanjimRun({ objectives: false, points: false });
const state = run.state;
const homes = creekSideHomes(state);
const beach = [...state.placed.values()].filter((t) => t.terrainId === "beach").map((t) => t.coord);
const creek = state.creek!.order.map((k) => { const [q, r] = k.split(",").map(Number); return { q, r }; });
const rows: string[] = [];
for (const key of homes) {
  const [q, r] = key.split(",").map(Number);
  const tile = state.placed.get(key)!;
  const place = nearestLocality({ q, r }, map.localities)?.name ?? "?";
  const dBeach = Math.min(...beach.map((b) => axialDistance(b, { q, r })));
  const dCreek = Math.min(...creek.map((c) => axialDistance(c, { q, r })));
  rows.push(`${place.padEnd(12)} ${key.padEnd(7)} ground ${tile.elevationM?.toFixed(2)}  creek ${dCreek}  beach ${dBeach}  ${state.elements.get(key)?.elementId}`);
}
rows.sort();
console.log(`creek side homes: ${homes.length}`);
for (const r of rows) console.log(r);
console.log("creek tiles", state.creek!.order.join(" "), "mouth ground", state.placed.get(state.creek!.order[0])?.elevationM);

// What each storm does now, nothing built, the creek choked and then dredged.
import { computeWater, LANDFALL_ZONE } from "../../src/core/hazardModel";
import { shelterOf } from "../../src/core/climate";
import { HAZARD_MODEL } from "../../src/core/hazardModel";
const zonesKeys = (run as unknown as { zones: { keys: (z: string) => string[] } }).zones.keys(LANDFALL_ZONE);
for (const clean of [false, true]) {
  state.creek!.clean = clean;
  for (const challenge of run.schedule) {
    const storm = { kind: challenge.kind, strength: challenge.strength, landfall: run.landfallOf(challenge), sheltered: shelterOf(challenge), wind: challenge.wind, turn: challenge.turn - 1 };
    const field = computeWater(state, storm, { landfallZoneTiles: zonesKeys });
    const lost = homes.filter((k) => (field.depth.get(k) ?? 0) + (field.wind.get(k) ?? 0) >= HAZARD_MODEL.houseLossDepthM);
    const detail = homes.map((k) => `${k}:s${(field.surge.get(k) ?? 0).toFixed(1)}/f${(field.flood.get(k) ?? 0).toFixed(1)}/w${(field.wind.get(k) ?? 0).toFixed(1)}${storm.sheltered?.has(k) ? "*" : ""}`).join(" ");
    const mouth = state.creek!.order[0];
    console.log(`${clean ? "dredged" : "choked "} ${challenge.year} ${challenge.kind.padEnd(8)} lost ${lost.length}/${homes.length}  mouth surge ${(field.surge.get(mouth) ?? 0).toFixed(2)} flood ${(field.flood.get(mouth) ?? 0).toFixed(2)} levels s${field.surgeLevel.toFixed(2)} f${field.floodLevel.toFixed(2)}  ${detail}`);
  }
}
console.log("house loss depth", HAZARD_MODEL.houseLossDepthM);
