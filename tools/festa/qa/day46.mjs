/**
 * Section 46 QA: plays one day with real clicks (the plan from plans46.ts, PLAN=dry|partly|flooded|walls), watches the
 * surge and screenshots the result.
 *
 *   BASE=http://localhost:5199 W=1366 H=768 PLAN=dry Q=lite=1 node tools/festa/qa/day46.mjs
 */
import { execFileSync } from "node:child_process";
import { open, startDay, build, settle } from "./lib.mjs";

const W = Number(process.env.W ?? 1366);
const H = Number(process.env.H ?? 768);
const which = process.env.PLAN ?? "dry";
const OUT = process.env.OUT ?? "docs/qa/section46";
const plans = JSON.parse(execFileSync("npx", ["tsx", "tools/festa/qa/plans46.ts"], { encoding: "utf8" }));
const { plan, cm, state } = plans[which];
console.log(which, state, cm, plan.join(","));
const { browser, page, errors } = await open({ width: W, height: H }, process.env.Q ?? "lite=1", { clock: false });
await startDay(page);
for (const b of plan) await build(page, b);
const tag = `${which}_${W}`;
// the surge, then the result (Section 46.3: after See result)
await page.waitForSelector(".fs-see-result, .fs-last", { timeout: 180000 });
if (await page.$(".fs-see-result")) {
  await page.screenshot({ path: `${OUT}/see_result_${tag}.png` });
  await page.click(".fs-see-result", { noWaitAfter: true });
  await page.waitForSelector(".fs-last", { timeout: 60000 });
}
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/last_${tag}.png` });
const text = await page.evaluate(() => document.querySelector(".fs-last")?.innerText ?? "");
console.log(text.split("\n").slice(0, 12).join(" | "));
console.log("console errors:", errors.length, errors.slice(0, 5));
await browser.close();
