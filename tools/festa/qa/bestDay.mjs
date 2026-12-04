/**
 * Section 43 QA: the best plan played with real clicks, its last card with the board place, and the four questions
 * answered. On the branch preview (LIVE=1 BASE=https://...) the rows it writes carry the preview's test tag.
 *   LIVE=1 BASE=https://<preview> NAME="QA 43" node tools/festa/qa/bestDay.mjs
 */
import fs from "node:fs";
import { open, startDay, build, settle, waitResult } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section43";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const PLAN = JSON.parse(fs.readFileSync("docs/qa/section42/best_plan.json", "utf8")).plan;
const { browser, page, errors, loadMs } = await open(size, process.env.Q ?? "lite=1", { clock: false });
const posts = [];
page.on("response", async (r) => {
  if (r.url().includes("/api/") && r.request().method() === "POST") {
    const path = new URL(r.url()).pathname;
    posts.push({ path, status: r.status(), body: (await r.text().catch(() => "")).slice(0, 300) });
  }
});
await startDay(page, process.env.NAME ?? null);
for (let i = 0; i < 15; i++) {
  await build(page, PLAN[i]);
  if (i === 4 || i === 14) {
    await waitResult(page);
    await page.click(".fs-go");
    await settle(page, 2500);
  }
}
await page.waitForSelector(".fs-last");
await page.waitForFunction(() => !(document.querySelector(".fs-place-cell")?.textContent ?? "").includes("…"), null, { timeout: 30000 }).catch(() => undefined);
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/best_last_${tag}.png` });
const place = await page.textContent(".fs-place-cell");
// the four questions: one answer each, through the game's own buttons
for (let q = 0; q < 4; q++) {
  const b = await page.$$(".fs-questions .fs-scale button");
  if (!b.length) break;
  await b[3].click();
  await settle(page, 900);
}
await settle(page, 2000);
console.log(JSON.stringify({ loadMs, place, title: await page.textContent("#fs-last-title"), thanks: await page.textContent(".fs-questions"), posts, errors }, null, 1));
await browser.close();
