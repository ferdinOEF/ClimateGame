/**
 * Section 43 QA: a day where the Festa stays dry but most homes flood (found by findDry.ts): the second flood's
 * headline and the last card, played with real clicks.
 */
import { open, startDay, build, settle, waitResult } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section43";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const PLAN = [66334, 2860, 2212, 2024, 1113, 2513, 2563, 72, 2414, 3026, 1747, 3083, 1846, 65546, 65544];
const { browser, page, errors } = await open(size, process.env.Q ?? "lite=1", { clock: false });
await startDay(page);
const titles = [];
for (let i = 0; i < 15; i++) {
  await build(page, PLAN[i]);
  if (i === 4 || i === 14) {
    await waitResult(page);
    titles.push(await page.evaluate(() => document.querySelector(".fs-result h2, .fs-result .fs-h2, .fs-result")?.textContent?.replace(/\s+/g, " ").slice(0, 160)));
    if (i === 14) await page.screenshot({ path: `${OUT}/dry_homes_result_${tag}.png` });
    await page.click(".fs-go");
    await settle(page, 2500);
  }
}
await page.waitForSelector(".fs-last");
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/dry_homes_last_${tag}.png` });
console.log(JSON.stringify({ errors, titles, last: await page.textContent("#fs-last-title") }));
await browser.close();
