// St Inez creek: what each storm does around it, and what stops it. Usage: npx tsx .mock/creek.ts
import { BOT_LEVEL, newRun } from "../tools/panjimBots/bots";
import { computeWater, HAZARD_MODEL, damageAt, floodsHouse } from "../src/core/hazardModel";
import { shelterOf } from "../src/core/climate";
import { ELEMENT_BY_ID, ELEMENT_DEFS as ELEMENTS } from "../src/core/elements";
import map from "../src/data/maps/panaji.json";

const run = newRun("creek", BOT_LEVEL);
const st = run.state as any;
const creek = (map as any).tiles.filter((t: any) => t.terrainId === "river" && t.q <= 7 && t.r >= 9 && t.r <= 20);
const key = (q: number, r: number) => `${q},${r}`;
const creekKeys = new Set(creek.map((t: any) => key(t.q, t.r)));
const dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
const T = new Map((map as any).tiles.map((t: any) => [key(t.q, t.r), t]));
// the creek's catchment: tiles within 2 hexes of the creek
const near = new Set<string>();
for (const t of creek) for (const [a, b] of dirs) for (const [c, d] of [[0, 0], ...dirs]) { const k = key(t.q + a + c, t.r + b + d); if (T.has(k) && !creekKeys.has(k)) near.add(k); }
const houses = [...near].filter((k) => { const i = st.elements.get(k); return i && ELEMENT_BY_ID.get(i.elementId)?.kind === "building" && !st.isScenery(k); });
console.log("creek tiles", creek.length, "land within 2 hexes", near.size, "house tiles there", houses.length);

function storm(ch: any) {
  return { kind: ch.kind, strength: run.intensityOf(ch) / (run as any).climate.intensityPerStrength, landfall: run.landfallOf(ch), sheltered: shelterOf(ch), wind: ch.wind, turn: ch.turn - 1 };
}
function report(label: string, state: any) {
  for (const ch of run.schedule) {
    const w = computeWater(state, storm(ch) as any, { landfallZoneTiles: (run as any).zones?.keys("z1") });
    const lost = houses.filter((k) => floodsHouse(damageAt(w, k)));
    const wetCreek = creek.filter((t: any) => (w.depth.get(key(t.q, t.r)) ?? 0) > 0).length;
    const deep = houses.map((k) => [k, +(damageAt(w, k)).toFixed(2), (w.surge.get(k) ?? 0) >= (w.flood.get(k) ?? 0) ? "S" : "F"]).filter((x) => (x[1] as number) > 0);
    console.log(`${label} | ${ch.year} ${ch.kind}: creek tiles wet ${wetCreek}/${creek.length}; creek homes lost ${lost.length}/${houses.length}`, lost.length ? JSON.stringify(deep) : "");
  }
}
report("nothing built", st);
console.log("creek elevations", creek.map((t: any) => `${t.q},${t.r}:${t.elevationM}`).join(" "));
// what may stand on a creek tile and on its banks
for (const e of ELEMENTS.filter((e: any) => e.kind === "defense")) console.log(e.id, e.name, (e as any).validTerrainIds.join("/"), (e as any).placement ?? "", (e as any).targetsHazards?.join("/"));
// which buildable spots exist on/near the creek
for (const id of ["mangrove", "khazan", "small_dam", "seawall", "dune", "sandy_vegetation"]) {
  const def = ELEMENT_BY_ID.get(id); if (!def) continue;
  const ok = [...creekKeys, ...near].filter((k) => { const [q, r] = k.split(",").map(Number); try { return st.canBuild({ q, r }, id); } catch { return false; } });
  console.log("can build", id, ok.length, ok.slice(0, 12).join(" "));
}

// ---- variants
function variant(label: string, f: (s: any) => void) { const s = st.clone(); f(s); report(label, s); }
const beachNear = (map as any).tiles.filter((t: any) => t.terrainId === "beach" && Math.abs(t.q + 1) + Math.abs(t.r - 19) <= 8).map((t: any) => key(t.q, t.r));
console.log("beach near mouth", beachNear.join(" "));
const firstSeaNear = (map as any).tiles.filter((t: any) => t.terrainId === "coast" && Math.abs(t.q + 1) + Math.abs(t.r - 19) <= 5).map((t: any) => key(t.q, t.r));
const P = (k: string) => { const [q, r] = k.split(",").map(Number); return { q, r }; };
variant("3 small dams on creek", (s) => { for (const k of ["3,15", "4,13", "2,17"]) s.build(P(k), "small_dam", false); });
variant("dune+pandanus at mouth beaches", (s) => { let n = 0; for (const k of beachNear) { if (s.build(P(k), n % 2 ? "sandy_vegetation" : "dune", false)) n++; if (n >= 4) break; } console.log("  built", n); });
variant("seawalls by mouth", (s) => { let n = 0; for (const k of [...beachNear, ...firstSeaNear]) { if (s.build(P(k), "seawall", false)) n++; if (n >= 3) break; } console.log("  built", n); });
variant("IF creek took mangroves (4)", (s) => { for (const k of creekKeys) { const p = s.placed.get(k); if (p) p.terrainId = "estuary"; } let n = 0; for (const k of ["-1,19", "0,18", "1,18", "2,17", "3,16", "3,15"]) { if (s.build(P(k), "mangrove", false)) n++; if (n >= 4) break; } console.log("  built", n); });
variant("IF creek took mangroves (4) + 2 dunes at mouth", (s) => { for (const k of creekKeys) { const p = s.placed.get(k); if (p) p.terrainId = "estuary"; } let n = 0; for (const k of ["-1,19", "0,18", "1,18", "2,17", "3,16", "3,15"]) { if (s.build(P(k), "mangrove", false)) n++; if (n >= 4) break; } let m = 0; for (const k of beachNear) { if (s.build(P(k), "dune", false)) m++; if (m >= 2) break; } console.log("  built", n, m); });
// ---- the creek's bed falling to the Mandovi, as the real creek does (a test, not a measurement)
const order = ["7,9","7,10","6,11","5,12","4,13","3,14","3,15","3,16","2,17","1,18","0,18","-1,19"];
function realBed(s: any) { order.forEach((k, i) => { const p = s.placed.get(k); if (p) p.elevationM = +(0.5 + i * 0.2).toFixed(2); }); }
variant("bed falls to the Mandovi", (s) => realBed(s));
variant("bed falls + 4 mangroves on creek", (s) => { realBed(s); for (const k of creekKeys) { const p = s.placed.get(k); if (p) p.terrainId = "estuary"; } let n = 0; for (const k of ["7,10", "6,11", "4,13", "3,15"]) if (s.build(P(k), "mangrove", false)) n++; console.log("  built", n); });
variant("bed falls + small dam x2", (s) => { realBed(s); let n=0; for (const k of ["5,12","3,15"]) if (s.build(P(k), "small_dam", false)) n++; console.log("  built", n); });
