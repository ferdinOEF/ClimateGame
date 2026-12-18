/**
 * Section 49.8: three runs played on a deployment from the main screen through Play Panjim, every action through the
 * game's own controller (`__panjimForTest.build` and `.dredge`, as a click on a card does), every result card
 * pressed through, to the last card:
 *
 *   best   the committed best plan (docs/qa/section49/bestplan/best_plan.json), which dredges in 2026;
 *   never  the same plan never dredging: the dredge's year builds the plan's last build (the small dam) instead, and
 *          the last year builds the first legal defense found headless (the game refuses to pass a year while a
 *          build is possible);
 *   late   the same plan dredging only after the 2040 flood: the small dam in 2026, the dredge in 2041, and 2041's
 *          seawall in 2050.
 *
 * Each plan is first played headless (the bots' run), and the browser's storms are checked against it.
 *
 *   npx tsx tools/section49/previewRuns.ts <base url> <WxH> <outdir> [best,never,late]
 */
import fs from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";
import { qaUrl } from "../qaUrl";
import { letsPlay } from "../letsPlay";
import { BOT_LEVEL, newRun } from "../panjimBots/bots";
import { creekSideHomes } from "../../src/core/creek";

type Action = { action: "build" | "dredge"; elementId: string; q: number; r: number };
const [base = "http://localhost:5193/", size = "1366x768", out = "docs/qa/section49/preview", which = "best,never,late"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
fs.mkdirSync(out, { recursive: true });

const plan = (JSON.parse(fs.readFileSync("docs/qa/section49/bestplan/best_plan.json", "utf8")) as { goal1: { actions: Action[] } }).goal1.actions;
const at = (year: number): number => year - 2026;
const dam = plan[plan.length - 1];

function variant(kind: string): Action[] {
  if (kind === "best") return plan;
  const v = [...plan];
  if (kind === "never") {
    v[at(2026)] = dam;
    v[at(2050)] = { action: "build", elementId: "", q: 0, r: 0 };
  } else {
    v[at(2026)] = dam;
    v[at(2050)] = plan[at(2041)];
    v[at(2041)] = { action: "dredge", elementId: "dredge", q: 0, r: 0 };
  }
  return v;
}

/** Plays `actions` headless; fills a blank build with the first legal defense. Returns the storms and the actions as played. */
function headless(actions: Action[]): { actions: Action[]; storms: { lost: number; total: number; stars: number; creek: number }[] } {
  const run = newRun("best-plan", BOT_LEVEL);
  const played: Action[] = [];
  for (const a of actions) {
    if (a.action === "dredge") {
      if (!run.dredge().ok) throw new Error(`headless dredge refused in ${run.year}`);
      played.push(a);
      continue;
    }
    let b = a;
    if (!b.elementId) {
      const keys = [...run.state.placed.keys()].sort();
      search: for (const el of ["mangrove", "khazan", "sandy_vegetation", "dune"]) for (const key of keys) {
        const [q, r] = key.split(",").map(Number);
        if (run.state.canBuild({ q, r }, el)) { b = { action: "build", elementId: el, q, r }; break search; }
      }
    }
    if (!run.build({ q: b.q, r: b.r }, b.elementId).ok) throw new Error(`headless build refused: ${b.elementId} ${b.q},${b.r} in ${run.year}`);
    played.push(b);
  }
  const side = new Set(creekSideHomes(run.state));
  return {
    actions: played,
    storms: run.schedule.map((c) => {
      const o = run.outcomes.get(c.id)!;
      return { lost: o.housesTotal - o.housesSaved, total: o.housesTotal, stars: o.stars, creek: o.damagedHouses.filter((k) => side.has(k)).length };
    })
  };
}

async function idle(page: Page, kind: string, shots: Set<string>): Promise<void> {
  let calm = 0;
  for (let i = 0; i < 2000 && calm < 3; i++) {
    await page.waitForTimeout(200);
    const s = await page.evaluate(() => {
      const w = window as unknown as { __panjimForTest: { busy: boolean; run: { finished: boolean; year: number } }; __stormForTest: { playing: () => boolean; time: () => number | null } };
      const card = [...document.querySelectorAll<HTMLElement>(".result-card")].find((e) => e.offsetParent !== null);
      return { busy: w.__panjimForTest.busy, finished: w.__panjimForTest.run.finished, year: w.__panjimForTest.run.year, card: !!card, playing: w.__stormForTest.playing(), time: w.__stormForTest.time() };
    });
    if (i % 50 === 49) {
      console.log("waiting", JSON.stringify(s));
    }
    if (s.playing && (s.time ?? 0) > 5.5 && !shots.has(`storm${s.year}`)) {
      shots.add(`storm${s.year}`);
      await page.screenshot({ path: path.join(out, `${kind}_${W}_storm_${s.year}.png`) });
    }
    if (s.card) {
      calm = 0;
      if (s.finished) {
        if (!shots.has("last")) {
          shots.add("last");
          await page.waitForTimeout(800);
          await page.screenshot({ path: path.join(out, `${kind}_${W}_last_card.png`) });
        }
        return;
      }
      const name = `card${s.year}_${shots.size}`;
      if (!shots.has(`card${s.year}`)) {
        shots.add(`card${s.year}`);
        await page.waitForTimeout(600);
        await page.screenshot({ path: path.join(out, `${kind}_${W}_result_${s.year}.png`) });
      }
      void name;
      // The way forward, never "Try again from …" or the detail link: the nudge's "anyway", else "Next: …", else
      // the last plain button (a card's only button).
      await page.evaluate(() => {
        const buttons = [...document.querySelectorAll<HTMLButtonElement>(".result-card button")].filter((b) => b.offsetParent !== null);
        const pick = buttons.find((b) => b.classList.contains("result-nudge-anyway"))
          ?? buttons.find((b) => /^Next/.test(b.textContent?.trim() ?? ""))
          ?? buttons.filter((b) => !/Try again|What protected|result-detail-link/.test(`${b.textContent} ${b.className}`)).pop();
        pick?.click();
      });
      continue;
    }
    calm = s.busy || s.playing ? 0 : calm + 1;
  }
}

const results: Record<string, unknown> = {};
for (const kind of which.split(",")) {
  const expected = headless(variant(kind));
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(() => localStorage.setItem("riptide-rising:quality", "low"));
  await page.goto(qaUrl(`${base}#/`), { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Play Panjim" }).first().click({ timeout: 120000 });
  await letsPlay(page);
  await page.waitForFunction(() => !!(window as unknown as { __panjimForTest?: unknown }).__panjimForTest, null, { timeout: 120000 });
  const shots = new Set<string>();
  await idle(page, kind, shots);
  for (const a of expected.actions) {
    const ok = await page.evaluate(async (act) => {
      const p = (window as unknown as { __panjimForTest: { build: (c: { q: number; r: number }, e: string) => boolean; dredge: () => Promise<boolean> } }).__panjimForTest;
      return act.action === "dredge" ? await p.dredge() : p.build({ q: act.q, r: act.r }, act.elementId);
    }, a);
    if (!ok) errors.push(`action refused: ${JSON.stringify(a)}`);
    await idle(page, kind, shots);
  }
  const storms = await page.evaluate(() => {
    const run = (window as unknown as { __panjimForTest: { run: { schedule: { id: string }[]; outcomes: Map<string, { housesTotal: number; housesSaved: number; stars: number }> } } }).__panjimForTest.run;
    return run.schedule.map((c) => { const o = run.outcomes.get(c.id)!; return { lost: o.housesTotal - o.housesSaved, total: o.housesTotal, stars: o.stars }; });
  });
  const same = storms.every((s, i) => s.lost === expected.storms[i].lost && s.total === expected.storms[i].total && s.stars === expected.storms[i].stars);
  results[kind] = { size, storms, expected: expected.storms, same, errors, actions: expected.actions.map((a) => (a.action === "dredge" ? "dredge" : `${a.elementId}@${a.q},${a.r}`)) };
  console.log(kind, size, JSON.stringify(results[kind]));
  await browser.close();
}
fs.writeFileSync(path.join(out, `runs_${W}.json`), JSON.stringify(results, null, 1));
