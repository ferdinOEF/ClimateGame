/**
 * Section 43.4: the tuning record, one change at a time. Each row adds one change to the row above (starting from
 * the numbers Section 43.3 left) and reports the balance with tools/festa/balance.ts. Rows run separately so they can
 * run side by side:
 *
 *   npx tsx tools/festa/tune43.ts <row>      (prints one table row; row 0 is the start)
 *   npx tsx tools/festa/tune43.ts count
 */
import { EFFECTS, HAZARDS } from "../../src/core/festa/rules";
import { balance } from "./balance";
import type { DayResult } from "../../src/core/festa/rules";

type Step = [string, () => void];
const fx = EFFECTS as unknown as Record<string, { radius: number; cap: number[]; strength: number; creekWidth?: number }>;
const hz = HAZARDS as unknown as { level: number }[];

export const STEPS: Step[] = [
  ["Start: the numbers Section 43.3 left (walls at their first numbers)", () => {}],
  ["High tide level 2.1 m to 1.7 m", () => (hz[0].level = 1.7)],
  ["Mangrove cap in the second flood 1.1 m to 0.72 m", () => (fx.mangrove.cap = [1.4, 0.72])],
  ["Mangrove reach 200 m to 320 m", () => (fx.mangrove.radius = 320)],
  ["Mangrove strength 0.75 to 0.9", () => (fx.mangrove.strength = 0.9)],
  ["Khazan cap in the high tide 1.0 m to 1.2 m", () => (fx.khazan.cap = [1.2, fx.khazan.cap[1]])],
  ["Khazan cap in the second flood 1.4 m to 0.9 m", () => (fx.khazan.cap = [fx.khazan.cap[0], 0.9])],
  ["Khazan reach 300 m to 520 m", () => (fx.khazan.radius = 520)],
  ["Khazan strength 0.55 to 0.7", () => (fx.khazan.strength = 0.7)],
  ["Desilting cap in the high tide 0.8 m to 0.05 m", () => (fx.desilt.cap = [0.05, fx.desilt.cap[1]])],
  ["Desilting cap in the second flood 1.5 m to 0.95 m", () => (fx.desilt.cap = [fx.desilt.cap[0], 0.95])],
  ["Desilting strength 0.5 to 0.85", () => (fx.desilt.strength = 0.85)],
  ["Desilting reach 400 m to 500 m", () => (fx.desilt.radius = 500)],
  ["Desilting width along the creek 200 m to 260 m", () => (fx.desilt.creekWidth = 260)],
  ["Wall cap in the second flood 1.6 m to 0.95 m", () => (fx.wall.cap = [fx.wall.cap[0], 0.95])],
  ["Wall reach 75 m to 90 m", () => (fx.wall.radius = 90)],
  ["Wall strength 0.95 to 1.0", () => (fx.wall.strength = 1)]
];

const lost = (r: DayResult) => `${r.floods[0].flooded}, ${r.floods[1].flooded}${r.festDry ? ", Festa dry" : ""}, ${r.stars}★`;

const arg = process.argv[2];
if (arg === "count") console.log(STEPS.length);
else if (arg !== undefined) {
  const row = Number(arg);
  for (let i = 0; i <= row; i++) STEPS[i][1]();
  const last = row === STEPS.length - 1;
  const b = balance(last ? 6 : 2, last ? 200 : 0);
  const cells = [STEPS[row][0], b.atRisk.join(", "), `${b.best.floods[0].flooded}, ${b.best.floods[1].flooded}, ${b.best.stars}★`, b.best.festDry ? "dry" : "floods", ...(["mangrove", "wall", "khazan", "desilt"] as const).map((k) => lost(b.singles[k])), last ? `${b.randomKind.medianStars}★` : ""];
  console.log(`| ${cells.join(" | ")} |`);
}
