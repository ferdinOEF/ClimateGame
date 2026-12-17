import { BOT_LEVEL, newRun } from "../tools/panjimBots/bots";
import { computeWater } from "../src/core/hazardModel";
import { shelterOf } from "../src/core/climate";
const run = newRun("creek", BOT_LEVEL); const st = run.state as any;
const order = ["7,9","7,10","6,11","5,12","4,13","3,14","3,15","3,16","2,17","1,18","0,18","-1,19"];
const g = order.map((k) => st.placed.get(k)?.elevationM);
console.log("ground", JSON.stringify(g));
for (const ch of run.schedule) {
  const s = { kind: ch.kind, strength: run.intensityOf(ch) / (run as any).climate.intensityPerStrength, landfall: run.landfallOf(ch), sheltered: shelterOf(ch), wind: ch.wind, turn: ch.turn - 1 };
  const w = computeWater(st, s as any, { landfallZoneTiles: (run as any).zones?.keys("z1") });
  console.log(ch.year, ch.kind, JSON.stringify(order.map((k, i) => +(((w.depth.get(k) ?? 0) + (g[i] ?? 0))).toFixed(2))), "src", w.surgeLevel.toFixed(2), w.floodLevel.toFixed(2));
}
