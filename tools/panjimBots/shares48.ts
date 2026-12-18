/**
 * Section 48.5: each bot's median run under the game's point values (`POINT_VALUES`), and each source's share of it.
 * Reads the facts points35.ts wrote. Usage: npx tsx tools/panjimBots/shares48.ts [docs/qa/section48/points.json]
 */
import fs from "node:fs";
import { POINT_VALUES, type PointValues } from "../../src/core/resiliencePoints";

/** What points35.ts records of a run (the fields counted here). */
interface Facts { who: string; homes: number; places: number; objectives: number; coastStanding: number; coastProtecting: number; bioRise: number; veterans: number }

/** The six sources' points, as points35.ts counts them (importing it would run it). */
function sources(f: Facts, v: Readonly<PointValues>): Record<string, number> {
  return {
    Homes: f.homes * v.home,
    Places: f.places * v.place,
    Objective: f.objectives * v.objective,
    "Living coast": f.coastStanding * v.coastStanding + f.coastProtecting * v.coastProtecting,
    Biodiversity: f.bioRise * v.biodiversity,
    Veterans: f.veterans * v.veteran
  };
}

const file = process.argv[2] ?? "docs/qa/section48/points.json";
const data = JSON.parse(fs.readFileSync(file, "utf8")) as { facts: Facts[]; bestPlan: Facts };
const who = [...new Set(data.facts.map((f) => f.who))];
const rows: string[] = ["| Player | Median run | Homes | Places | Objective | Living coast | Biodiversity | Veterans | Biggest |", "|---|---|---|---|---|---|---|---|---|"];
const line = (name: string, f: Facts): string => {
  const s = sources(f, POINT_VALUES);
  const total = Object.values(s).reduce((a, b) => a + b, 0);
  const pct = (n: number): string => (total ? `${Math.round((n / total) * 100)}%` : "0%");
  const top = Object.entries(s).sort((a, b) => b[1] - a[1])[0][0];
  return `| ${name} | ${total} | ${pct(s.Homes)} | ${pct(s.Places)} | ${pct(s.Objective)} | ${pct(s["Living coast"])} | ${pct(s.Biodiversity)} | ${pct(s.Veterans)} | ${total ? top : "none"} |`;
};
for (const w of who) {
  const runs = data.facts.filter((f) => f.who === w).map((f) => ({ f, t: Object.values(sources(f, POINT_VALUES)).reduce((a, b) => a + b, 0) }));
  runs.sort((a, b) => a.t - b.t);
  rows.push(line(w, runs[Math.floor((runs.length - 1) / 2)].f));
}
rows.push(line("bestPlan", data.bestPlan));
console.log(rows.join("\n"));
