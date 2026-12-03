/**
 * Section 42.2: the tuning record. Starts from the numbers Section 42.1 began with and makes the tuning changes one at
 * a time, scoring each with the best plan search and the one-kind-only plans (proxy search, exact scoring by
 * resolveDay). Writes docs/qa/section42/tuning.md.   npx tsx tools/festa/tuneSteps.ts
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareBoard, type ActionKind } from "../../src/core/festa/board";
import { EFFECTS, HAZARDS, prepareDay, resolveDay } from "../../src/core/festa/rules";
import { readHeights, readScene } from "./loadBoard";
import { buildSpace, searchPlan } from "./search";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs/qa/section42/tuning.md");
const final = JSON.parse(JSON.stringify({ EFFECTS, HAZARDS }));
const set = (k: ActionKind, v: Partial<(typeof EFFECTS)[ActionKind]>) => Object.assign((EFFECTS as Record<string, object>)[k], v);
const level = (i: 0 | 1, v: number) => ((HAZARDS as unknown as { level: number }[])[i].level = v);
// The numbers Section 42.1 started from (the brief's reach and levels; the caps and strengths were the first guess).
set("mangrove", { radius: 120, cap: [0.45, 0.45], strength: 0.75 });
set("khazan", { radius: 250, cap: [0.35, 0.5], strength: 0.55 });
set("desilt", { radius: 300, cap: [0.15, 0.7], strength: 0.6, creekWidth: 200 });
level(0, 2.33);
level(1, 3.0);
const steps: [string, () => void][] = [
  ["Start: the numbers Section 42.1 began with", () => undefined],
  ["Mangrove caps 0.45 and 0.45 m to 1.4 and 1.1 m", () => set("mangrove", { cap: final.EFFECTS.mangrove.cap })],
  ["Khazan caps 0.35 and 0.5 m to 1.0 and 1.4 m", () => set("khazan", { cap: final.EFFECTS.khazan.cap })],
  ["Desilting caps 0.15 and 0.7 m to 0.8 and 1.5 m", () => set("desilt", { cap: final.EFFECTS.desilt.cap })],
  ["Desilting strength 0.6 to 0.5", () => set("desilt", { strength: final.EFFECTS.desilt.strength })],
  ["Mangrove reach 120 m to 200 m", () => set("mangrove", { radius: final.EFFECTS.mangrove.radius })],
  ["Khazan reach 250 m to 300 m", () => set("khazan", { radius: final.EFFECTS.khazan.radius })],
  ["Desilting reach 300 m to 400 m", () => set("desilt", { radius: final.EFFECTS.desilt.radius })],
  ["High tide level 2.33 m to 2.1 m", () => level(0, final.HAZARDS[0].level)]
];
const board = prepareBoard(readScene(), readHeights());
const rows: string[] = ["| Change | Homes at risk | Best plan: lost (high tide, second) | Festa (second) | Only mangroves | Only khazans | Only desilting |", "|---|---|---|---|---|---|---|"];
for (const [label, apply] of steps) {
  apply();
  const day = prepareDay(board);
  const best = resolveDay(day, searchPlan(buildSpace(day), { passes: 6, restarts: 6 }));
  const one = (k: ActionKind) => {
    const r = resolveDay(day, searchPlan(buildSpace(day, [k]), { passes: 3, restarts: 2 }));
    return `${r.floods[0].flooded}, ${r.floods[1].flooded}${r.festDry ? ", Festa dry" : ""}`;
  };
  const row = `| ${label} | ${day.atRisk[0].size}, ${day.atRisk[1].size} | ${best.floods[0].flooded}, ${best.floods[1].flooded} | ${best.festDry ? "dry" : "wet"} | ${one("mangrove")} | ${one("khazan")} | ${one("desilt")} |`;
  console.log(row);
  rows.push(row);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  `# Section 42.2: tuning, one change at a time\n\n\`npx tsx tools/festa/tuneSteps.ts\`. Each row adds one change to the row above. "Lost" is homes lost in the high tide and in the second flood (the best plan the search finds, scored by the game's own resolveDay); the one-kind columns are the best plan of that kind alone.\n\nBefore tuning, Section 42.2 settled what a home is (src/core/festa/board.ts, rules.ts): a building within 150 m of the creek's centre line (the Mandovi's own shore and its islands flood too, but no action reaches them), on land (a few buildings are drawn with an edge on the mud bank or the river, ground from -0.22 to 0.32 m), that a flood reaches with nothing built; flooded when the mean depth over its footprint is more than 0.05 m. Every row uses those rules.\n\n${rows.join("\n")}\n`
);
