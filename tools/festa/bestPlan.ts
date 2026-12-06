/**
 * Section 46.1: the best Festa day, and how random days fare, under the rules of src/core/festa/rules.ts.
 *
 *   npx tsx tools/festa/bestPlan.ts [random=200]
 *
 * The rule is a sum over what a plan holds (khazans, planted banks, desilted stretches, the walls in front of the
 * Festa, the mangroves cut), so the search is exact: every mix of 10 actions the board can hold is scored, and the
 * best is built on real tiles and scored again with the game's own resolveDay. Also: nothing built, each kind alone,
 * the owner's scenarios, and random days (the share dry, partly and fully flooded). Writes
 * docs/qa/section42/best_plan.json (tests/festa/bestPlan.test.ts replays it) and docs/qa/section42/best_plan.md.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadFestaDay } from "./loadBoard";
import { mulberry } from "./random";
import {
  ACTIONS,
  CUT_CM,
  DESILT_FULL_CM,
  DESILT_FULL_COUNT,
  DESILT_LATER_CM,
  FRONT_WALLS_CM,
  KHAZAN_CM,
  MANGROVE_CM,
  PARTLY_UP_TO_CM,
  POINTS_FESTA,
  POINTS_PER_MANGROVE_BANK,
  SURGE_CM,
  cannotBuild,
  resolveDay,
  type DayResult
} from "../../src/core/festa/rules";
import { ACTION_KINDS, WALL, buildKind, buildOf, buildTile, type ActionKind, type FestaBoard } from "../../src/core/festa/board";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs/qa/section42");

/** Every number the rule has: the best plan records them, and its test checks they are still the game's. */
export const RULE_NUMBERS = { ACTIONS, SURGE_CM, KHAZAN_CM, MANGROVE_CM, DESILT_FULL_CM, DESILT_FULL_COUNT, DESILT_LATER_CM, FRONT_WALLS_CM, CUT_CM, PARTLY_UP_TO_CM, POINTS_FESTA, POINTS_PER_MANGROVE_BANK };

/** The playable tiles of each kind, nearest the Festa first. */
export function tilesOf(board: FestaBoard): { khazan: number[]; bare: number[]; standing: number[]; creek: number[]; front: number[] } {
  const [cx, cz] = board.scene.fest.centre;
  const near = (a: number, b: number) => Math.hypot(board.tiles[a].x - cx, board.tiles[a].z - cz) - Math.hypot(board.tiles[b].x - cx, board.tiles[b].z - cz);
  const of = (f: (t: FestaBoard["tiles"][number]) => boolean) => board.tiles.flatMap((t, i) => (t.playable && f(t) ? [i] : [])).sort(near);
  return {
    khazan: of((t) => t.action === "khazan"),
    bare: of((t) => t.type === "bank" && !t.standing && t.actions.length > 0),
    standing: of((t) => t.standing),
    creek: of((t) => t.action === "desilt"),
    front: [...board.front]
  };
}

export interface Mix {
  khazans: number;
  planted: number;
  desilts: number;
  /** Walls on every bank in front of the Festa. */
  front: boolean;
  /** Walls on bare banks elsewhere (they give nothing; a filler). */
  extraWalls: number;
}

/**
 * A plan on real tiles for a mix: khazans and desilting nearest the Festa, planting on the bare banks not in front of
 * it first, the front walls on board.front, extra walls on bare banks left over. Null when the board cannot hold it.
 */
export function planFor(board: FestaBoard, m: Mix): number[] | null {
  const t = tilesOf(board);
  const front = m.front ? t.front : [];
  const bareFree = t.bare.filter((i) => !front.includes(i));
  // plant away from the front first, so a plan with front walls can still plant
  const plantOrder = [...bareFree];
  if (m.khazans > t.khazan.length || m.desilts > t.creek.length || m.planted + m.extraWalls > plantOrder.length) return null;
  const planted = plantOrder.slice(0, m.planted);
  const extra = plantOrder.slice(m.planted, m.planted + m.extraWalls);
  const plan = [
    ...t.khazan.slice(0, m.khazans).map((i) => buildOf(i, "khazan")),
    ...planted.map((i) => buildOf(i, "mangrove")),
    ...t.creek.slice(0, m.desilts).map((i) => buildOf(i, "desilt")),
    ...front.map((i) => buildOf(i, "wall")),
    ...extra.map((i) => buildOf(i, "wall"))
  ];
  return plan.every((b, i) => cannotBuild(board, plan.slice(0, i), b) === null) ? plan : null;
}

/** Every legal mix of exactly ACTIONS actions, scored by the rule (and checked on real tiles). */
export function allMixes(board: FestaBoard): { mix: Mix; plan: number[]; result: DayResult }[] {
  const t = tilesOf(board);
  const out: { mix: Mix; plan: number[]; result: DayResult }[] = [];
  for (const front of t.front.length ? [false, true] : [false]) {
    const fw = front ? t.front.length : 0;
    for (let khazans = 0; khazans <= Math.min(ACTIONS, t.khazan.length); khazans++)
      for (let planted = 0; planted + khazans + fw <= ACTIONS; planted++)
        for (let desilts = 0; desilts + planted + khazans + fw <= ACTIONS; desilts++) {
          const extraWalls = ACTIONS - khazans - planted - desilts - fw;
          const mix = { khazans, planted, desilts, front, extraWalls };
          const plan = planFor(board, mix);
          if (plan) out.push({ mix, plan, result: resolveDay(board, plan) });
        }
  }
  return out;
}

/** The best day: the most points, then the most cm to spare. */
export function bestOf<T extends { result: DayResult }>(xs: T[]): T {
  return xs.reduce((a, b) => (b.result.points > a.result.points || (b.result.points === a.result.points && b.result.cm < a.result.cm) ? b : a));
}

/** A random day as a player who picks at random: each action a random kind, on a random free tile that takes it. */
export function randomKindPlan(board: FestaBoard, rand: () => number): number[] {
  const byKind = new Map<ActionKind, number[]>();
  for (const k of ACTION_KINDS) byKind.set(k, board.tiles.flatMap((t, i) => (t.actions.includes(k) ? [i] : [])));
  const kinds = ACTION_KINDS.filter((k) => byKind.get(k)!.length);
  const plan: number[] = [];
  for (let guard = 0; plan.length < ACTIONS && guard < 10000; guard++) {
    const kind = kinds[Math.floor(rand() * kinds.length)];
    const tiles = byKind.get(kind)!;
    const b = buildOf(tiles[Math.floor(rand() * tiles.length)], kind);
    if (cannotBuild(board, plan, b) === null) plan.push(b);
  }
  return plan;
}

export function describe(r: DayResult): string {
  const where = r.cm <= 0 ? `${-r.cm} cm to spare` : `${r.cm} cm over`;
  return `${r.state === "dry" ? "dry" : r.state === "partly" ? "partly flooded" : "fully flooded"}, ${where}; ${r.points} points (Festa ${r.festaPoints}, biodiversity ${r.naturePoints})`;
}

const mixName = (m: Mix) =>
  [m.khazans && `${m.khazans} khazans`, m.planted && `${m.planted} mangroves`, m.desilts && `${m.desilts} desilts`, m.front && "the walls in front of the Festa", m.extraWalls && `${m.extraWalls} other walls`].filter(Boolean).join(", ") || "nothing";

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
  const runs = Number(arg.random ?? 200);
  const { board } = loadFestaDay();
  const t = tilesOf(board);
  const lines: string[] = [];
  const log = (s: string) => {
    console.log(s);
    lines.push(s);
  };
  log(`Playable: ${t.khazan.length} khazan tiles, ${t.bare.length} bare banks, ${t.standing.length} banks with standing mangroves, ${t.creek.length} creek tiles. In front of the Festa: ${t.front.map((i) => `${i}${board.tiles[i].standing ? " (standing mangroves)" : " (bare)"}`).join(", ")}.`);
  const nothing = resolveDay(board, []);
  log(`- Nothing built: ${describe(nothing)}.`);
  const mixes = allMixes(board);
  const singles: Record<string, { plan: number[]; result: DayResult }> = {};
  // each kind alone: as many of it as the board holds (up to 10), the rest of the day walls on bare banks, which give
  // nothing; walls alone: the walls in front of the Festa and walls elsewhere
  const alone: Record<string, Mix> = {
    khazan: { khazans: Math.min(ACTIONS, t.khazan.length), planted: 0, desilts: 0, front: false, extraWalls: ACTIONS - Math.min(ACTIONS, t.khazan.length) },
    mangrove: { khazans: 0, planted: Math.min(ACTIONS, t.bare.length), desilts: 0, front: false, extraWalls: ACTIONS - Math.min(ACTIONS, t.bare.length) },
    desilt: { khazans: 0, planted: 0, desilts: Math.min(ACTIONS, t.creek.length), front: false, extraWalls: ACTIONS - Math.min(ACTIONS, t.creek.length) },
    wall: { khazans: 0, planted: 0, desilts: 0, front: t.front.length > 0, extraWalls: ACTIONS - t.front.length }
  };
  for (const [kind, mix] of Object.entries(alone)) {
    const plan = planFor(board, mix);
    if (!plan) {
      log(`- Only ${kind}: the board cannot hold ${mixName(mix)}.`);
      continue;
    }
    const result = resolveDay(board, plan);
    singles[kind] = { plan, result };
    log(`- Only ${kind === "khazan" ? "khazans" : kind === "mangrove" ? "mangroves" : kind === "desilt" ? "desilting" : "walls"} (${mixName(mix)}): ${describe(result)}.`);
  }
  const share = (rs: DayResult[]) => {
    const n = rs.length;
    const c = (s: string) => rs.filter((r) => r.state === s).length;
    return `dry ${c("dry")} (${((100 * c("dry")) / n).toFixed(0)}%), partly flooded ${c("partly")} (${((100 * c("partly")) / n).toFixed(0)}%), fully flooded ${c("flooded")} (${((100 * c("flooded")) / n).toFixed(0)}%)`;
  };
  log(`- Every legal mix of ${ACTIONS} (${mixes.length} mixes): ${share(mixes.map((m) => m.result))}; within 10 cm either side of dry: ${mixes.filter((m) => Math.abs(m.result.cm) <= 10).length}.`);
  const atLeast = (k: number) => mixes.filter((m) => m.result.state === "dry" && m.mix.khazans === k).length;
  log(`  Dry mixes by khazans: ${[0, 1, 2, 3, 4, 5].map((k) => `${k}: ${atLeast(k)}`).join(", ")}.`);
  const rand = mulberry(42);
  const randomDays = Array.from({ length: runs }, () => resolveDay(board, randomKindPlan(board, rand)));
  const cms = randomDays.map((r) => r.cm).sort((a, b) => a - b);
  log(`- ${runs} random days (seed 42; each action a random kind on a random free tile): ${share(randomDays)}; water over the Festa median ${cms[cms.length >> 1]} cm, best ${cms[0]} cm, worst ${cms[cms.length - 1]} cm.`);
  const best = bestOf(mixes);
  log(`- The best plan (${mixName(best.mix)}): ${describe(best.result)}.`);
  log(`  Its actions: ${best.plan.map((b, i) => `${i + 1} ${buildKind(board, b)} (tile ${buildTile(b)})`).join(", ")}.`);
  fs.mkdirSync(OUT, { recursive: true });
  const record = {
    note: "Section 46.1: the best Festa day under the cm rules (exact: every legal mix of 10 scored). Builds in action order: a tile index into public/festa/scene.json tiles, or a tile index plus 65536 for a wall. tests/festa/bestPlan.test.ts replays it.",
    rules: RULE_NUMBERS,
    plan: best.plan,
    mix: best.mix,
    actions: best.plan.map((b) => ({ build: b, tile: buildTile(b), action: buildKind(board, b), wall: b >= WALL })),
    result: best.result,
    nothing,
    singles,
    random: { runs, seed: 42, dry: randomDays.filter((r) => r.state === "dry").length, partly: randomDays.filter((r) => r.state === "partly").length, flooded: randomDays.filter((r) => r.state === "flooded").length, medianCm: cms[cms.length >> 1] }
  };
  fs.writeFileSync(path.join(OUT, "best_plan.json"), JSON.stringify(record, null, 1) + "\n");
  fs.writeFileSync(path.join(OUT, "best_plan.md"), `# The best Festa plan (Section 46)\n\n\`npx tsx tools/festa/bestPlan.ts random=${runs}\`\n\n${lines.join("\n")}\n`);
}
