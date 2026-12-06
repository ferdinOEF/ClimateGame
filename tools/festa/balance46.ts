/**
 * Section 46.6: the balance record. Checks the owner's aims for the Festa against every legal mix of 10 actions on the
 * real board (tools/festa/bestPlan.ts allMixes), and for each aim that fails, sweeps every number of the rule on its own
 * to find the smallest change that fixes it, and says what that change does to the other aims. Nothing is retuned:
 * the game's numbers stay as they are; this only reports.
 *
 *   npx tsx tools/festa/balance46.ts      (writes docs/qa/section46/balance.md and balance.json)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadFestaDay } from "./loadBoard";
import { allMixes, describe, planFor, randomKindPlan, tilesOf, type Mix } from "./bestPlan";
import { mulberry } from "./random";
import { ACTIONS, CUT_CM, DESILT_FULL_CM, DESILT_FULL_COUNT, DESILT_LATER_CM, FRONT_WALLS_CM, KHAZAN_CM, MANGROVE_CM, PARTLY_UP_TO_CM, SURGE_CM, planCounts, resolveDay } from "../../src/core/festa/rules";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs/qa/section46");
const { board } = loadFestaDay();
const t = tilesOf(board);

type Numbers = { SURGE_CM: number; KHAZAN_CM: number; MANGROVE_CM: number; DESILT_FULL_CM: number; DESILT_FULL_COUNT: number; DESILT_LATER_CM: number; FRONT_WALLS_CM: number; CUT_CM: number; PARTLY_UP_TO_CM: number };
const GAME: Numbers = { SURGE_CM, KHAZAN_CM, MANGROVE_CM, DESILT_FULL_CM, DESILT_FULL_COUNT, DESILT_LATER_CM, FRONT_WALLS_CM, CUT_CM, PARTLY_UP_TO_CM };

/** A mix's counts, as the rule reads them. `cut` is the standing banks cut by its walls (on this board, 903 only). */
interface Counts {
  khazans: number;
  planted: number;
  desilts: number;
  frontWalled: boolean;
  cut: number;
  mix: Mix;
}
const mixes: Counts[] = allMixes(board).map(({ mix, plan }) => {
  const c = planCounts(board, plan);
  return { khazans: c.khazans, planted: c.planted, desilts: c.desilts, frontWalled: c.frontWalled, cut: c.cut, mix };
});

/** The same rule as src/core/festa/rules.ts waterFromCounts, with the numbers given (checked against it below). */
function water(c: Omit<Counts, "mix">, n: Numbers): number {
  const full = Math.min(c.desilts, n.DESILT_FULL_COUNT);
  const desilt = full * n.DESILT_FULL_CM + Math.max(0, c.desilts - n.DESILT_FULL_COUNT) * n.DESILT_LATER_CM;
  return n.SURGE_CM - c.khazans * n.KHAZAN_CM - c.planted * n.MANGROVE_CM - desilt - (c.frontWalled ? n.FRONT_WALLS_CM : 0) + c.cut * n.CUT_CM;
}
for (const { mix } of mixes.slice(0, 50)) {
  const plan = planFor(board, mix)!;
  const c = planCounts(board, plan);
  if (water(c, GAME) !== resolveDay(board, plan).cm) throw new Error("balance46: the rule here is not the game's");
}

/** The owner's count scenario of walls in front cutting three mangroves (what the aim speaks of), with any khazans. */
const cutThree = (khazans: number, desilts: number): Omit<Counts, "mix"> => ({ khazans, planted: 0, desilts, frontWalled: true, cut: 3 });

interface Aims {
  winPossible: boolean;
  needTwoKhazans: boolean;
  fiveMangrovesTwoKhazans: boolean;
  cutWallsNeedFive: boolean;
  cutWallsNeedFiveCounts: boolean;
  manyClose: boolean;
}
function aims(n: Numbers): Aims & { dry: number; close: number } {
  const w = mixes.map((m) => ({ m, cm: water(m, n) }));
  const dry = w.filter((x) => x.cm <= 0);
  const close = w.filter((x) => x.cm > 0 && x.cm <= n.PARTLY_UP_TO_CM).length + w.filter((x) => x.cm <= 0 && x.cm > -n.PARTLY_UP_TO_CM).length;
  // 5 mangroves and 2 khazans, the other 3 actions neither (desilting or walls): some such mix is dry
  const fiveTwo = w.some((x) => x.m.khazans === 2 && x.m.planted === 5 && x.cm <= 0);
  // walls in front that cut mangroves: every dry mix with them has all 5 khazans (on this board: they cut 903)
  const cutDry = dry.filter((x) => x.m.frontWalled && x.m.cut > 0);
  // the same in the owner's counts: three cut; any khazans below 5 cannot be dry, whatever fills the other actions
  let countsOk = true;
  for (let k = 0; k <= 5; k++) {
    const rest = ACTIONS - 3 - k;
    for (let d = 0; d <= rest; d++) {
      const planted = rest - d; // the most a plan of this shape can take off: the rest planted or desilted
      const cm = water({ ...cutThree(k, d), planted: Math.min(planted, t.bare.length - 2) }, n);
      if (cm <= 0 && k < 5) countsOk = false;
    }
  }
  return {
    winPossible: dry.length > 0,
    needTwoKhazans: dry.length > 0 && dry.every((x) => x.m.khazans >= 2),
    fiveMangrovesTwoKhazans: fiveTwo,
    cutWallsNeedFive: cutDry.every((x) => x.m.khazans === 5) && cutDry.length > 0,
    cutWallsNeedFiveCounts: countsOk,
    manyClose: close >= mixes.length * 0.1,
    dry: dry.length,
    close
  };
}

const AIM_WORDS: Record<keyof Aims, string> = {
  winPossible: "a win (dry) is always possible in 10 actions",
  needTwoKhazans: "at least 2 khazans are needed to win",
  fiveMangrovesTwoKhazans: "5 mangroves with 2 khazans can win",
  cutWallsNeedFive: "walls that cut mangroves need all 5 khazans (on this board: the front walls, which cut 903)",
  cutWallsNeedFiveCounts: "the same in the owner's counts (front walls cutting 3 mangroves): fewer than 5 khazans never wins",
  manyClose: "many plans come close (at least 10% of mixes within 10 cm of dry, either side)"
};
const KEYS = Object.keys(AIM_WORDS) as (keyof Aims)[];

const now = aims(GAME);
const lines: string[] = [];
lines.push("# Section 46.6: the balance record", "", "`npx tsx tools/festa/balance46.ts` (every legal mix of 10 actions on the real board; the game's numbers are not changed)", "");
lines.push(`Numbers: ${Object.entries(GAME).map(([k, v]) => `${k} ${v}`).join(", ")}.`, "");
lines.push(`Playable: ${t.khazan.length} khazans, ${t.bare.length} bare banks, ${t.standing.length} with standing mangroves, ${t.creek.length} creek tiles. In front of the Festa: ${t.front.join(", ")}.`, "");

// the reports the step asks for
const day = (plan: number[]) => describe(resolveDay(board, plan));
lines.push("## Days", "");
lines.push(`- Nothing built: ${day([])}.`);
for (const [name, mix] of [
  ["5 khazans (and 5 walls elsewhere)", { khazans: 5, planted: 0, desilts: 0, front: false, extraWalls: 5 }],
  ["10 mangroves", { khazans: 0, planted: 10, desilts: 0, front: false, extraWalls: 0 }],
  ["10 desilts", { khazans: 0, planted: 0, desilts: 10, front: false, extraWalls: 0 }],
  ["the 3 walls in front (and 7 walls elsewhere)", { khazans: 0, planted: 0, desilts: 0, front: true, extraWalls: 7 }]
] as const) {
  const plan = planFor(board, mix as Mix);
  lines.push(`- Each kind alone, ${name}: ${plan ? day(plan) : "not possible on this board"}.`);
}
lines.push("", "The owner's scenarios (count terms pinned in tests/festa/rules.test.ts; on real tiles the front walls cut one standing bank, 903, not three):", "");
const OWNER: [string, Mix, Omit<Counts, "mix">][] = [
  ["5 mangroves, 2 khazans, 3 desilts", { khazans: 2, planted: 5, desilts: 3, front: false, extraWalls: 0 }, { khazans: 2, planted: 5, desilts: 3, frontWalled: false, cut: 0 }],
  ["5 mangroves, 1 khazan, 4 desilts", { khazans: 1, planted: 5, desilts: 4, front: false, extraWalls: 0 }, { khazans: 1, planted: 5, desilts: 4, frontWalled: false, cut: 0 }],
  ["4 mangroves, 2 khazans, 4 desilts", { khazans: 2, planted: 4, desilts: 4, front: false, extraWalls: 0 }, { khazans: 2, planted: 4, desilts: 4, frontWalled: false, cut: 0 }],
  ["3 walls in front cutting 3 mangroves, 5 khazans, 2 desilts", { khazans: 5, planted: 0, desilts: 2, front: true, extraWalls: 0 }, cutThree(5, 2)],
  ["3 walls in front cutting 3 mangroves, 4 khazans, 3 desilts", { khazans: 4, planted: 0, desilts: 3, front: true, extraWalls: 0 }, cutThree(4, 3)],
  ["5 khazans, 5 desilts", { khazans: 5, planted: 0, desilts: 5, front: false, extraWalls: 0 }, { khazans: 5, planted: 0, desilts: 5, frontWalled: false, cut: 0 }],
  ["5 mangroves, 2 khazans, 2 desilts, 1 wall", { khazans: 2, planted: 5, desilts: 2, front: false, extraWalls: 1 }, { khazans: 2, planted: 5, desilts: 2, frontWalled: false, cut: 0 }]
];
lines.push("| Scenario | By the counts | On real tiles |", "|---|---|---|");
for (const [name, mix, counts] of OWNER) {
  const cm = water(counts, GAME);
  const plan = planFor(board, mix);
  const st = (v: number) => (v <= 0 ? `dry, ${-v} cm to spare` : v <= PARTLY_UP_TO_CM ? `partly, ${v} cm over` : `fully flooded, ${v} cm over`);
  lines.push(`| ${name} | ${st(cm)} | ${plan ? st(resolveDay(board, plan).cm) : "not possible"} |`);
}
const all = allMixes(board);
const share = (s: string) => all.filter((m) => m.result.state === s).length;
lines.push("", `Every legal mix (${all.length}): dry ${share("dry")} (${Math.round((share("dry") / all.length) * 100)}%), partly ${share("partly")} (${Math.round((share("partly") / all.length) * 100)}%), fully flooded ${share("flooded")} (${Math.round((share("flooded") / all.length) * 100)}%).`);
const rand = mulberry(42);
const days = Array.from({ length: 200 }, () => resolveDay(board, randomKindPlan(board, rand)));
const rs = (s: string) => days.filter((d) => d.state === s).length;
lines.push(`200 random days (seed 42, each action a random kind on a random free tile): dry ${rs("dry")} (${(rs("dry") / 2).toFixed(1)}%), partly ${rs("partly")} (${(rs("partly") / 2).toFixed(1)}%), fully flooded ${rs("flooded")} (${(rs("flooded") / 2).toFixed(1)}%).`);
const best = all.reduce((a, b) => (b.result.points > a.result.points || (b.result.points === a.result.points && b.result.cm < a.result.cm) ? b : a));
lines.push(`The best plan (${best.mix.khazans} khazans, ${best.mix.planted} mangroves, ${best.mix.desilts} desilts${best.mix.front ? ", the front walls" : ""}): ${describe(best.result)} (pinned by tests/festa/bestPlan.test.ts).`, "");

lines.push("## The owner's aims, with the game's numbers", "");
for (const k of KEYS) lines.push(`- ${now[k] ? "HOLDS" : "FAILS"}: ${AIM_WORDS[k]}.`);
lines.push(`  (dry mixes ${now.dry}; within 10 cm of dry either side ${now.close} of ${mixes.length})`, "");

// the sweeps: each number alone, from a quarter to four times its value (whole numbers)
lines.push("## The smallest change to one number for each failing aim", "");
const result: Record<string, unknown> = { numbers: GAME, aims: now, fixes: {} };
for (const k of KEYS.filter((k) => !now[k])) {
  const found: { name: keyof Numbers; value: number; delta: number; breaks: (keyof Aims)[]; keepsAll: boolean }[] = [];
  for (const name of Object.keys(GAME) as (keyof Numbers)[]) {
    const v0 = GAME[name];
    const lo = name === "DESILT_FULL_COUNT" ? 0 : Math.max(0, Math.floor(v0 / 4));
    const hi = name === "DESILT_FULL_COUNT" ? 10 : Math.ceil(v0 * 4) + 5;
    let bestFix: (typeof found)[number] | null = null;
    for (let v = lo; v <= hi; v++) {
      if (v === v0) continue;
      const a = aims({ ...GAME, [name]: v });
      if (!a[k]) continue;
      const breaks = KEYS.filter((q) => now[q] && !a[q]);
      const keepsAll = breaks.length === 0;
      const cand = { name, value: v, delta: v - v0, breaks, keepsAll };
      // prefer a change that keeps every aim that held, then the smallest change
      if (!bestFix || (keepsAll && !bestFix.keepsAll) || (keepsAll === bestFix.keepsAll && Math.abs(cand.delta) < Math.abs(bestFix.delta))) bestFix = cand;
    }
    if (bestFix) found.push(bestFix);
  }
  found.sort((a, b) => Number(b.keepsAll) - Number(a.keepsAll) || Math.abs(a.delta) / (GAME[a.name] || 1) - Math.abs(b.delta) / (GAME[b.name] || 1));
  (result.fixes as Record<string, unknown>)[k] = found;
  lines.push(`### ${AIM_WORDS[k]}`, "");
  if (!found.length) lines.push("No single number fixes it, at any value from a quarter to four times its own.");
  const keeping = found.filter((f) => f.keepsAll);
  if (found.length && !keeping.length) lines.push("No single number fixes it without breaking an aim that holds now. The smallest changes that fix it alone:");
  if (keeping.length) lines.push(`Fixed, keeping every aim that holds now, by: ${keeping.map((f) => `${f.name} ${GAME[f.name]} → ${f.value}`).join("; ")}.`);
  for (const f of found.filter((f) => !f.keepsAll).slice(0, 4)) lines.push(`- ${f.name} ${GAME[f.name]} → ${f.value}: breaks ${f.breaks.map((b) => `"${AIM_WORDS[b]}"`).join(", ")}.`);
  lines.push("");
}
// one number for every aim at once
const allAt: string[] = [];
for (const name of Object.keys(GAME) as (keyof Numbers)[]) {
  const v0 = GAME[name];
  const hi = name === "DESILT_FULL_COUNT" ? 10 : Math.ceil(v0 * 4) + 5;
  for (let v = 0; v <= hi; v++) {
    const a = aims({ ...GAME, [name]: v });
    if (KEYS.every((q) => a[q])) allAt.push(`${name} ${v}`);
  }
}
result.allAimsAt = allAt;
lines.push("### Every aim at once", "");
lines.push(allAt.length ? `One number changed alone meets every aim at: ${allAt.join(", ")}.` : "No single number, at any value from 0 to four times its own, meets every aim at once. Meeting them all needs two numbers changed, or a new rule (for example, a cap on how many planted banks count), which is the owner's call.");
lines.push("");
fs.writeFileSync(path.join(OUT, "balance.md"), lines.join("\n") + "\n");
fs.writeFileSync(path.join(OUT, "balance.json"), JSON.stringify(result, null, 1) + "\n");
console.log(lines.join("\n"));
