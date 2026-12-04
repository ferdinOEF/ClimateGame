/**
 * Section 43.4: the balance numbers for the Festa day as the rules stand (or with changes applied first, by the
 * tuning record tools/festa/tune43.ts): nothing built; each single kind of action (the best plan of that kind alone);
 * random days (median and worst); the best mixed plan. Exact scoring by the game's own resolveDay.
 *
 *   npx tsx tools/festa/balance.ts [restarts=6] [random=200]
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ACTION_KINDS, type ActionKind } from "../../src/core/festa/board";
import { prepareBoard } from "../../src/core/festa/board";
import { prepareDay, resolveDay, type DayResult } from "../../src/core/festa/rules";
import { readHeights, readScene } from "./loadBoard";
import { buildSpace, searchPlan } from "./search";
import { mulberry } from "./random";
import { randomKindPlan, randomPlan } from "./bestPlan";

export interface RandomStats {
  medianStars: number;
  worstStars: number;
  bestStars: number;
  medianPoints: number;
  worstPoints: number;
  festDry: number;
  starsHist: number[];
}

function stats(results: DayResult[]): RandomStats {
  const stars = results.map((r) => r.stars).sort((a, b) => a - b);
  const pts = results.map((r) => r.points).sort((a, b) => a - b);
  return { medianStars: stars[stars.length >> 1], worstStars: stars[0], bestStars: stars[stars.length - 1], medianPoints: pts[pts.length >> 1], worstPoints: pts[0], festDry: results.filter((r) => r.festDry).length, starsHist: [0, 1, 2, 3, 4, 5, 6].map((s) => stars.filter((x) => x === s).length) };
}

export interface Balance {
  atRisk: [number, number];
  nothing: DayResult;
  singles: Record<ActionKind, DayResult>;
  random: RandomStats;
  /** Random days, each action a random kind on a random tile (randomKindPlan). */
  randomKind: RandomStats;
  best: DayResult;
  bestPlan: number[];
  desiltFlood1: number;
}

let board: ReturnType<typeof prepareBoard> | null = null;

export function balance(restarts = 6, runs = 200): Balance {
  board ??= prepareBoard(readScene(), readHeights());
  const day = prepareDay(board);
  const singles = {} as Record<ActionKind, DayResult>;
  for (const k of ACTION_KINDS) singles[k] = resolveDay(day, searchPlan(buildSpace(day, [k]), { passes: 4, restarts: 3 }));
  const rand = mulberry(42);
  const results = Array.from({ length: runs }, () => resolveDay(day, randomPlan(day, rand)));
  const rand2 = mulberry(43);
  const kindResults = Array.from({ length: runs }, () => resolveDay(day, randomKindPlan(day, rand2)));
  const bestPlan = searchPlan(buildSpace(day), { passes: 8, restarts });
  // Desilting in the high tide: the best desilting-only plan's homes kept in flood 1, against mangroves-only's.
  return {
    atRisk: [day.atRisk[0].size, day.atRisk[1].size],
    nothing: resolveDay(day, []),
    singles,
    random: stats(results),
    randomKind: stats(kindResults),
    best: resolveDay(day, bestPlan),
    bestPlan,
    desiltFlood1: singles.desilt.floods[0].kept
  };
}

export function line(r: DayResult): string {
  return `${r.floods[0].flooded}/${r.floods[0].atRisk}, ${r.floods[1].flooded}/${r.floods[1].atRisk} lost, Festa ${r.festDry ? "dry" : "floods"}, ${r.stars}★`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
  const b = balance(Number(arg.restarts ?? 6), Number(arg.random ?? 200));
  console.log(`at risk ${b.atRisk.join(", ")}; nothing: ${line(b.nothing)}`);
  for (const k of ACTION_KINDS) console.log(`  only ${k}: ${line(b.singles[k])}`);
  console.log(`  random kind: median ${b.randomKind.medianStars}★ (${b.randomKind.medianPoints} pts), worst ${b.randomKind.worstStars}★, best ${b.randomKind.bestStars}★, hist ${b.randomKind.starsHist.join(" ")}, Festa dry ${b.randomKind.festDry}`);
  console.log(`  random: median ${b.random.medianStars}★ (${b.random.medianPoints} pts), worst ${b.random.worstStars}★, best ${b.random.bestStars}★, hist ${b.random.starsHist.join(" ")}, Festa dry ${b.random.festDry}`);
  console.log(`  best: ${line(b.best)}`);
}
