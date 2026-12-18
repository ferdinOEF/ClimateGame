/**
 * Section 49.4: homes lost per storm over the 20 bot seeds, every strategy twice: dredging (its own rule; greedy and
 * far, which never dredge by themselves, dredge in their first year) and never dredging; nothing built; the committed
 * best plan. Each row says when it dredged and how many creek side homes each storm took. Writes
 * docs/qa/section49/bots49.md and .json.
 *
 *   npx tsx tools/panjimBots/table49.ts
 *   RERUN=far:first npx tsx tools/panjimBots/table49.ts   (only that row again)
 *   BOTS_OUT=docs/qa/section51 BOTS_NAME=bots51 BOTS_PLAN=docs/qa/section51/bestplan npx tsx tools/panjimBots/table49.ts
 *   (Section 51: where the table goes and which best plan it lists)
 */
const OUT_DIR = process.env.BOTS_OUT ?? "docs/qa/section49";
const OUT_NAME = process.env.BOTS_NAME ?? "bots49";
const PLAN_DIR = process.env.BOTS_PLAN ?? "docs/qa/section49/bestplan";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

interface Row { lost: number[]; side: number[]; stars: number[]; dredgeYear: number | null }
const child = process.argv[2];
if (child) {
  const [style, mode] = child.split(":");
  if (mode === "never") process.env.BOTS_NO_DREDGE = "1";
  if (mode === "first") process.env.BOTS_DREDGE_FIRST = "1";
  const bots = await import("./bots");
  const { creekSideHomes } = await import("../../src/core/creek");
  const rows: Row[] = [];
  for (const seed of bots.SEEDS) {
    if (style === "nothing") {
      const run = bots.newRun(seed, bots.BOT_LEVEL);
      const passYear = (run as unknown as { endYear: () => unknown }).endYear.bind(run);
      while (!run.finished) passYear();
      const side = new Set(creekSideHomes(run.state));
      rows.push({
        lost: run.schedule.map((c) => { const o = run.outcomes.get(c.id)!; return o.housesTotal - o.housesSaved; }),
        side: run.schedule.map((c) => run.stormRecords.get(c.id)!.outcome.damagedHouses.filter((k) => side.has(k)).length),
        stars: run.schedule.map((c) => run.outcomes.get(c.id)!.stars),
        dredgeYear: null
      });
    } else {
      const r = bots.runBot(style as Parameters<typeof bots.runBot>[0], seed);
      rows.push({ lost: r.houses.map((h) => h.total - h.saved), side: r.creekSideLost ?? [], stars: r.stars, dredgeYear: r.dredgeYear ?? null });
    }
  }
  process.stdout.write(JSON.stringify(rows));
  process.exit(0);
}

const STYLES: [string, string, "own" | "first"][] = [
  ["casual", "Casual", "own"],
  ["greedy", "Greedy", "first"],
  ["smart", "Smart", "own"],
  ["far", "Far", "first"],
  ["random", "Random", "own"],
  ["nature", "Nature only", "own"],
  ["seawalls", "Seawalls only", "own"],
  ["guided", "Guided (objective first)", "own"]
];
const median = (v: number[]): number => { const s = [...v].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const runs: [string, string, string][] = [["nothing", "Nothing built", "nothing"]];
for (const [id, name, mode] of STYLES) {
  runs.push([`${id}:${mode}`, `${name}, dredging${mode === "first" ? " (made to dredge in its first year)" : ""}`, id]);
  runs.push([`${id}:never`, `${name}, never dredging`, id]);
}
// RERUN=far:first,far:never keeps the other rows from the last bots49.json and runs only these.
const rerun = process.env.RERUN?.split(",");
const last = rerun && fs.existsSync(`${OUT_DIR}/${OUT_NAME}.json`) ? JSON.parse(fs.readFileSync(`${OUT_DIR}/${OUT_NAME}.json`, "utf8")) : {};
const out: Record<string, Row[]> = {};
for (const [key] of runs) {
  if (rerun && !rerun.includes(key) && last[key]) { out[key] = last[key]; continue; }
  out[key] = JSON.parse(execFileSync(process.execPath, [...process.execArgv, process.argv[1], key], { encoding: "utf8", maxBuffer: 1 << 26 }));
  console.log(key, "done");
}
const dredgeCell = (rows: Row[]): string => {
  const years = rows.map((r) => r.dredgeYear).filter((y): y is number => y !== null);
  if (years.length === 0) return "never";
  const count = new Map<number, number>();
  for (const y of years) count.set(y, (count.get(y) ?? 0) + 1);
  const list = [...count].sort((a, b) => a[0] - b[0]).map(([y, n]) => `${y}${n > 1 ? ` (${n})` : ""}`).join(", ");
  return `${years.length} of ${rows.length}: ${list}`;
};
const lines = [
  "# Section 49.4: homes lost per storm, 20 bot seeds, dredging and never dredging",
  "",
  "Median homes lost in each storm (worst seed), then median creek side homes lost [worst]; stars the median total.",
  "",
  "| Strategy | Dredges | 2030 cyclone | 2040 flood | 2050 storm | Stars |",
  "| --- | --- | --- | --- | --- | --- |"
];
for (const [key, name] of runs) {
  const rows = out[key];
  const cell = (i: number): string => `${median(rows.map((r) => r.lost[i]))} (${Math.max(...rows.map((r) => r.lost[i]))}); creek ${median(rows.map((r) => r.side[i]))} [${Math.max(...rows.map((r) => r.side[i]))}]`;
  lines.push(`| ${name} | ${dredgeCell(rows)} | ${cell(0)} | ${cell(1)} | ${cell(2)} | ${median(rows.map((r) => r.stars.reduce((a, b) => a + b, 0)))} |`);
}
const planFile = path.resolve(`${PLAN_DIR}/best_plan.json`);
if (fs.existsSync(planFile)) {
  const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
  const at = plan.goal1.actions.findIndex((a: { action: string }) => a.action === "dredge");
  lines.push(`| Best plan (${PLAN_DIR}) | ${at >= 0 ? plan.goal1.actions[at].year : "never"} | ${plan.goal1.storms.map((s: { lost: number }) => s.lost).join(" | ")} | ${plan.goal1.stars} |`);
}
lines.push("", "Never dredging, the creek takes 4 creek side homes in the 2030 cyclone and the other 4 in the 2040 flood, so all 8 are",
  "lost by 2050; the 2050 storm shows 0 because a ruined home stays ruined (there is none left for it to take).");
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(`${OUT_DIR}/${OUT_NAME}.md`, `${lines.join("\n")}\n`);
fs.writeFileSync(`${OUT_DIR}/${OUT_NAME}.json`, JSON.stringify(out));
console.log(lines.join("\n"));
