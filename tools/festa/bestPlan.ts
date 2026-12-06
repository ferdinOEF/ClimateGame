/**
 * Section 42.2: a perfect Festa day exists, and nothing built loses.
 *
 *   npx tsx tools/festa/bestPlan.ts [restarts=12] [random=200]
 *
 * Searches for the best plan (tools/festa/search.ts), then scores four things with the game's own resolveDay: nothing
 * built, random runs (any buildable tile, 15 actions), one kind of action only (the best plan of that kind alone) and
 * the best plan. Writes docs/qa/section42/best_plan.json (the plan tests/festa/bestPlan.test.ts replays) and
 * docs/qa/section42/best_plan.md.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadFestaDay } from "./loadBoard";
import { buildSpace, searchPlan } from "./search";
import { mulberry } from "./random";
import { ACTIONS, EFFECTS, HAZARDS, maxPoints, resolveDay, type DayResult, type FestaDay } from "../../src/core/festa/rules";
import { ACTION_KINDS, KHAZAN_OPEN_FIELD, buildKind, buildOf, buildTile } from "../../src/core/festa/board";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs/qa/section42");

export function describe(r: DayResult): string {
  const [a, b] = r.floods;
  return `high tide ${a.flooded} of ${a.atRisk} lost, second flood ${b.flooded} of ${b.atRisk} lost; Festa ${a.festWet ? "wet" : "dry"} then ${b.festWet ? "wet" : "dry"}; ${r.stars} of 5 stars, ${r.points} points`;
}

/** A random day: any buildable tile, and on a bank either of its two actions, 15 times (no tile twice). */
export function randomPlan(day: FestaDay, rand: () => number): number[] {
  const buildable = day.board.tiles.map((t, i) => (t.action ? i : -1)).filter((i) => i >= 0);
  const plan: number[] = [];
  while (plan.length < ACTIONS) {
    const t = buildable[Math.floor(rand() * buildable.length)];
    const kinds = day.board.tiles[t].actions;
    if (!plan.some((b) => buildTile(b) === t)) plan.push(buildOf(t, kinds[Math.floor(rand() * kinds.length)]));
  }
  return plan;
}

/**
 * Section 43.4: a random day as a player who picks at random: each action a random one of the four kinds, on a random
 * free tile that takes it. (randomPlan picks a random tile, so three in four of its actions are khazans: there are
 * 836 khazan tiles to 167 banks and 89 creek tiles.)
 */
export function randomKindPlan(day: FestaDay, rand: () => number): number[] {
  const byKind = new Map<string, number[]>();
  for (const k of ACTION_KINDS) byKind.set(k, day.board.tiles.map((t, i) => (t.actions.includes(k) ? i : -1)).filter((i) => i >= 0));
  const plan: number[] = [];
  while (plan.length < ACTIONS) {
    const kind = ACTION_KINDS[Math.floor(rand() * ACTION_KINDS.length)];
    const tiles = byKind.get(kind)!;
    const t = tiles[Math.floor(rand() * tiles.length)];
    if (!plan.some((b) => buildTile(b) === t)) plan.push(buildOf(t, kind));
  }
  return plan;
}

export const KIND_NAME = { mangrove: "mangroves", wall: "walls", khazan: "khazans", desilt: "desilting" } as const;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
  const restarts = Number(arg.restarts ?? 12);
  const runs = Number(arg.random ?? 200);
  const { day } = loadFestaDay();
  const lines: string[] = [];
  const log = (s: string) => {
    console.log(s);
    lines.push(s);
  };
  log(`Homes by the creek: ${day.homes.length}; at risk with nothing built: ${day.atRisk[0].size} in the high tide, ${day.atRisk[1].size} in the second flood. Most points a day can give: ${maxPoints(day)}.`);
  const nothing = resolveDay(day, []);
  log(`- Nothing built: ${describe(nothing)}.`);
  const rand = mulberry(42);
  const results = Array.from({ length: runs }, () => resolveDay(day, randomPlan(day, rand)));
  const by = <T,>(f: (r: DayResult) => number) => results.map(f).sort((x, y) => x - y);
  const pts = by((r) => r.points);
  const lost1 = by((r) => r.floods[0].flooded);
  const lost2 = by((r) => r.floods[1].flooded);
  const festDry = results.filter((r) => r.festDry).length;
  const med = (a: number[]) => a[a.length >> 1];
  log(`- ${runs} random runs (seed 42): points median ${med(pts)}, worst ${pts[0]}, best ${pts[pts.length - 1]}; homes lost in the high tide median ${med(lost1)}, worst ${lost1[lost1.length - 1]}; in the second flood median ${med(lost2)}, worst ${lost2[lost2.length - 1]}; the Festa dry in ${festDry} of ${runs}.`);
  const starsOf = (rs: DayResult[]) => rs.map((r) => r.stars).sort((x, y) => x - y);
  const s1 = starsOf(results);
  log(`  Stars: median ${med(s1)} of 5, worst ${s1[0]}, best ${s1[s1.length - 1]}.`);
  const rand2 = mulberry(43);
  const kindResults = Array.from({ length: runs }, () => resolveDay(day, randomKindPlan(day, rand2)));
  const s2 = starsOf(kindResults);
  const kp = kindResults.map((r) => r.points).sort((x, y) => x - y);
  log(`- ${runs} random runs by kind (seed 43: each action a random one of the four kinds, on a random tile that takes it): stars median ${med(s2)} of 5, worst ${s2[0]}, best ${s2[s2.length - 1]}; points median ${med(kp)}, worst ${kp[0]}; the Festa dry in ${kindResults.filter((r) => r.festDry).length} of ${runs}.`);
  const singles: Record<string, { plan: number[]; result: DayResult }> = {};
  for (const kind of ACTION_KINDS) {
    const plan = searchPlan(buildSpace(day, [kind]), { passes: 4, restarts: 3 });
    const result = resolveDay(day, plan);
    singles[kind] = { plan, result };
    log(`- Only ${KIND_NAME[kind]} (the best plan of that kind alone): ${describe(result)}.`);
  }
  // Section 45.5: the open field's nine khazans alone (all of them; a day has 15 actions)
  const openField = KHAZAN_OPEN_FIELD.map((t) => buildOf(t, "khazan"));
  const openFieldResult = resolveDay(day, openField);
  log(`- Only the open field's ${openField.length} khazans: ${describe(openFieldResult)}.`);
  const t0 = Date.now();
  const plan = searchPlan(buildSpace(day), { passes: 8, restarts });
  const best = resolveDay(day, plan);
  log(`- The best plan (${restarts} restarts, ${((Date.now() - t0) / 1000).toFixed(0)} s): ${describe(best)}.`);
  log(`  Its actions: ${plan.map((b, i) => `${i + 1} ${buildKind(day.board, b)} (tile ${buildTile(b)})`).join(", ")}.`);
  // Section 44: the best plan without walls, against the best plan (which may use them) and walls alone
  const noWalls = searchPlan(buildSpace(day, ["mangrove", "khazan", "desilt"]), { passes: 8, restarts: Math.max(4, restarts >> 1) });
  const noWallsResult = resolveDay(day, noWalls);
  log(`- The best plan without walls: ${describe(noWallsResult)}; nature ${noWallsResult.nature.percent.toFixed(0)}%.`);
  log(`- The best plan's nature: ${best.nature.percent.toFixed(0)}%; its walls: ${plan.filter((b) => b >= 65536).length}, on ${plan.filter((b) => b >= 65536 && day.board.tiles[buildTile(b)].standing).length} banks with standing mangroves.`);
  fs.mkdirSync(OUT, { recursive: true });
  const record = {
    note: "Section 42.2 (Section 43): the best Festa plan the search found. Builds in action order: a tile index into public/festa/scene.json tiles, or a tile index plus 65536 for a wall on a bank. tests/festa/bestPlan.test.ts replays it.",
    rules: { hazards: HAZARDS, effects: EFFECTS },
    plan,
    actions: plan.map((b) => ({ build: b, tile: buildTile(b), action: buildKind(day.board, b), x: day.board.tiles[buildTile(b)].x, z: day.board.tiles[buildTile(b)].z })),
    result: best,
    nothing,
    random: { runs, seed: 42, medianPoints: med(pts), worstPoints: pts[0], bestPoints: pts[pts.length - 1], medianLostHighTide: med(lost1), worstLostHighTide: lost1[lost1.length - 1], medianLostSecond: med(lost2), worstLostSecond: lost2[lost2.length - 1], festDry },
    singles,
    openField: { plan: openField, result: openFieldResult },
    noWalls: { plan: noWalls, result: noWallsResult }
  };
  fs.writeFileSync(path.join(OUT, "best_plan.json"), JSON.stringify(record, null, 1) + "\n");
  fs.writeFileSync(path.join(OUT, "best_plan.md"), `# Section 42.2: the best Festa plan\n\n\`npx tsx tools/festa/bestPlan.ts restarts=${restarts} random=${runs}\`\n\n${lines.join("\n")}\n`);
}
