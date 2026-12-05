/**
 * Section 44 balance: the tuning record. Each row adds one change to the row above (starting from the numbers 44.7
 * left) and reports the balance (tools/festa/balance.ts): the best mixed plan, each kind alone, random days.
 *
 *   npx tsx tools/festa/tune44.ts <row>      (prints one table row; row 0 is the start)
 *   npx tsx tools/festa/tune44.ts count
 */
import { EFFECTS, HAZARDS } from "../../src/core/festa/rules";
import { balance } from "./balance";
import type { DayResult } from "../../src/core/festa/rules";

type Step = [string, () => void];
const fx = EFFECTS as unknown as Record<string, { radius: number; cap: number[]; strength: number; creekWidth?: number }>;
const hz = HAZARDS as unknown as { level: number }[];
const env = (k: string, d: number) => Number(process.env[k] ?? d);

export const STEPS: Step[] = [
  ["Start: the numbers 44.7 left", () => {}],
  ["Wall cap in the big flood", () => (fx.wall.cap = [fx.wall.cap[0], env("WALL1", 0.7)])],
  ["Desilting cap in the big flood", () => (fx.desilt.cap = [fx.desilt.cap[0], env("DESILT1", 0.75)])],
  ["Mangrove cap in the big flood, and reach", () => ((fx.mangrove.cap = [fx.mangrove.cap[0], env("MANG1", 0.9)]), (fx.mangrove.radius = env("MANGR", 70)))],
  ["Khazan cap in the big flood, and reach", () => ((fx.khazan.cap = [fx.khazan.cap[0], env("KHAZ1", 0.9)]), (fx.khazan.radius = env("KHAZR", 520)))],
  ["Big flood level", () => (hz[1].level = env("LEVEL1", 3.0))]
];

const lost = (r: DayResult) => `${r.floods[0].flooded}, ${r.floods[1].flooded}${r.festDry ? ", Festa dry" : ""}, ${r.stars}★`;

const arg = process.argv[2];
if (arg === "count") console.log(STEPS.length);
else if (arg !== undefined) {
  const row = Number(arg);
  for (let i = 0; i <= row; i++) STEPS[i][1]();
  const b = balance(Number(process.env.RESTARTS ?? 8), Number(process.env.RUNS ?? 200));
  const n = b.best.nature.percent.toFixed(0);
  const cells = [STEPS[row][0], `${b.best.floods[0].flooded}, ${b.best.floods[1].flooded}, ${b.best.festDry ? "dry" : "floods"}, nature ${n}%, ${b.best.stars}★, ${b.best.points}`, ...(["mangrove", "wall", "khazan", "desilt"] as const).map((k) => lost(b.singles[k])), `Festa dry ${b.randomKind.festDry}/200, ${b.randomKind.medianStars}★`];
  console.log(`| ${cells.join(" | ")} |`);
  if (process.env.PLAN) console.log(JSON.stringify(b.bestPlan));
}
