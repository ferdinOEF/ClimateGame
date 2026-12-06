/**
 * Section 46.5 QA: plays one day with real clicks (PLAN=dry|partly|flooded from plans46.ts), then freezes the page's
 * clock as the tenth build is clicked and steps it through the surge, a screenshot in each of its five parts (and the
 * walker floating away), then See result and the last card.
 *
 *   BASE=http://localhost:5199 W=1366 H=768 PLAN=flooded Q=lite=1 node tools/festa/qa/surge46.mjs
 */
import { execFileSync } from "node:child_process";
import { open, startDay, build, settle, lookAt, tileOnScreen, freeze, step, thaw, WALL } from "./lib.mjs";

const W = Number(process.env.W ?? 1366);
const H = Number(process.env.H ?? 768);
const which = process.env.PLAN ?? "dry";
const OUT = process.env.OUT ?? "docs/qa/section46";
const Q = process.env.Q ?? "lite=1";
const plans = JSON.parse(execFileSync("npx", ["tsx", "tools/festa/qa/plans46.ts"], { encoding: "utf8" }));
const { plan, cm, state } = plans[which];
console.log(which, state, cm, plan.join(","));
const { browser, page, errors } = await open({ width: W, height: H }, Q, { clock: true });
await startDay(page);
for (const b of plan.slice(0, -1)) await build(page, b);
// the tenth build: its card opens as usual, then the clock stops before its button is clicked
const lastCode = plan[plan.length - 1];
const tile = lastCode >= WALL ? lastCode - WALL : lastCode;
const kind = await page.evaluate(([c, t]) => (c >= 65536 ? "wall" : window.__festa.day.board.tiles[t].action), [lastCode, tile]);
await lookAt(page, tile);
const p = await tileOnScreen(page, tile);
await page.mouse.click(p.x, p.y);
await page.waitForSelector(`.fs-build .fs-do[data-kind="${kind}"]`, { timeout: 40000 });
await settle(page, 500);
await freeze(page);
await page.click(`.fs-build .fs-do[data-kind="${kind}"]`, { noWaitAfter: true });
await page.waitForTimeout(800);
const tag = `${which}_${W}${Q.includes("lite") ? "_lite" : ""}`;
const shots = [[1500, "1_calm"], [6000, "2_front"], [12000, "3_sway"], [18000, "4_fill"], [22400, "5_ending_start"], [23800, "5a_ending"], [26900, "5b_ending"]];
let now = 0;
const seen = [];
for (const [t, name] of shots) {
  // half a second a frame, as a slow computer plays it (one frame per step)
  while (now < t) {
    const d = Math.min(500, t - now);
    await page.clock.fastForward(d);
    await page.waitForTimeout(120);
    now += d;
  }
  await page.waitForTimeout(600);
  const st = await page.evaluate(() => ({ t: window.__festa.scene.surgeT, marks: [...document.querySelectorAll(".fs-mark:not([hidden])")].map((m) => m.textContent) }));
  seen.push(`${name}: t=${Math.round(st.t)} marks=${JSON.stringify(st.marks)}`);
  await page.screenshot({ path: `${OUT}/surge_${tag}_${name}.png` });
}
while (now < 28000) {
  await page.clock.fastForward(500);
  await page.waitForTimeout(120);
  now += 500;
}
await step(page, 500);
await page.waitForSelector(".fs-see-result", { timeout: 30000 });
await page.screenshot({ path: `${OUT}/see_result_${tag}.png` });
await thaw(page);
await page.click(".fs-see-result", { noWaitAfter: true });
await page.waitForSelector(".fs-last", { timeout: 60000 });
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/last_${tag}.png` });
const text = await page.evaluate(() => document.querySelector(".fs-last")?.innerText ?? "");
console.log(seen.join("\n"));
console.log(text.split("\n").slice(0, 12).join(" | "));
console.log("console errors:", errors.length, errors.slice(0, 5));
await browser.close();
