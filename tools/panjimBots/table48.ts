/**
 * Section 48.8: homes lost per storm over the 20 bot seeds, one row a strategy: nothing built, the random, nature only,
 * seawalls only and smart bots, the smart bot never dredging, and the committed best plan. Writes
 * docs/qa/section48/bots48.md and .json.
 *
 *   npx tsx tools/panjimBots/table48.ts
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const child = process.argv[2];
if (child) {
  // A child: one strategy, its 20 seeds, printed as JSON.
  if (child.endsWith("-nodredge")) process.env.BOTS_NO_DREDGE = "1";
  const bots = await import("./bots");
  const style = child.replace(/-nodredge$/, "");
  const rows: { lost: number[]; stars: number[] }[] = [];
  for (const seed of bots.SEEDS) {
    if (style === "nothing") {
      const run = bots.newRun(seed, bots.BOT_LEVEL);
      // Every year passes with no build (skipYear refuses while a build is possible): the run's own year end.
      const passYear = (run as unknown as { endYear: () => unknown }).endYear.bind(run);
      while (!run.finished) passYear();
      rows.push({ lost: run.schedule.map((c) => { const o = run.outcomes.get(c.id)!; return o.housesTotal - o.housesSaved; }), stars: run.schedule.map((c) => run.outcomes.get(c.id)!.stars) });
    } else {
      const r = bots.runBot(style as Parameters<typeof bots.runBot>[0], seed);
      rows.push({ lost: r.houses.map((h) => h.total - h.saved), stars: r.stars });
    }
  }
  process.stdout.write(JSON.stringify(rows));
  process.exit(0);
}

const STRATEGIES: [string, string][] = [
  ["nothing", "Nothing built"],
  ["smart-nodredge", "Smart, never dredging"],
  ["smart", "Smart (dredges when its card saves a home)"],
  ["random", "Random"],
  ["nature", "Nature only"],
  ["seawalls", "Seawalls only"]
];
const median = (v: number[]): number => { const s = [...v].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const out: Record<string, { lost: number[]; stars: number[] }[]> = {};
for (const [id] of STRATEGIES) {
  const text = execFileSync(process.execPath, [...process.execArgv, process.argv[1], id], { encoding: "utf8", maxBuffer: 1 << 26 });
  out[id] = JSON.parse(text);
  console.log(id, "done");
}
// The committed best plan (deterministic: the storms are fixed).
const planFile = path.resolve("docs/qa/section48/bestplan/best_plan.json");
let bestRow: number[] | null = null;
if (fs.existsSync(planFile)) {
  const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
  bestRow = plan.goal1.storms.map((s: { saved: number; total: number }) => s.total - s.saved);
}
const lines = [
  "# Section 48.8: homes lost per storm, 20 bot seeds",
  "",
  "Median homes lost (and the worst seed) in each storm; stars are the median total over the three storms.",
  "",
  "| Strategy | 2030 cyclone | 2040 flood | 2050 storm | Stars (median) |",
  "| --- | --- | --- | --- | --- |"
];
for (const [id, name] of STRATEGIES) {
  const rows = out[id];
  const cell = (i: number): string => `${median(rows.map((r) => r.lost[i]))} (worst ${Math.max(...rows.map((r) => r.lost[i]))})`;
  lines.push(`| ${name} | ${cell(0)} | ${cell(1)} | ${cell(2)} | ${median(rows.map((r) => r.stars.reduce((a, b) => a + b, 0)))} |`);
}
if (bestRow) lines.push(`| Best plan (docs/qa/section48/bestplan) | ${bestRow[0]} | ${bestRow[1]} | ${bestRow[2]} | ${JSON.parse(fs.readFileSync(planFile, "utf8")).goal1.stars} |`);
fs.mkdirSync("docs/qa/section48", { recursive: true });
fs.writeFileSync("docs/qa/section48/bots48.md", `${lines.join("\n")}\n`);
fs.writeFileSync("docs/qa/section48/bots48.json", JSON.stringify(out));
console.log(lines.join("\n"));
