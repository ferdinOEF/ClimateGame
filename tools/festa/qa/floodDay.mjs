/** Section 43.3: a day where the Festa floods (15 khazans far from the Festa): the water in the venue, the crowd leaving, the last card. */
import { open, startDay, build, settle, waitResult, freeze, step, thaw } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section43";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const { browser, page, errors } = await open(size, process.env.Q ?? "lite=1");
await startDay(page);
const plan = await page.evaluate(() => window.__festa.day.board.tiles.map((t, i) => (t.action === "khazan" ? i : -1)).filter((i) => i >= 0).slice(0, 15));
for (let i = 0; i < 15; i++) {
  if (i === 5) {
    await waitResult(page);
    await page.click(".fs-go");
    await settle(page, 800);
  }
  if (i === 14) await freeze(page);
  await build(page, plan[i]);
}
// The second flood rises over 3 s; the crowd leaves from 1.3 s, over 2 s.
let t = 0;
for (const at of [900, 1700, 2300, 2900, 3500]) {
  await step(page, at - t);
  t = at;
  await page.screenshot({ path: `${OUT}/flood_festa_t${at}_${tag}.jpg`, quality: 85 });
}
await thaw(page);
await waitResult(page);
await page.screenshot({ path: `${OUT}/flood_festa_result_${tag}.jpg`, quality: 85 });
await page.click(".fs-go");
await page.waitForSelector(".fs-last");
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/flood_festa_last_${tag}.jpg`, quality: 85 });
console.log(JSON.stringify({ errors, title: await page.textContent("#fs-last-title") }));
await browser.close();
