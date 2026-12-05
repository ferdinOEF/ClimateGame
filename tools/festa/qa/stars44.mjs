/**
 * Section 44.7 QA, real clicks: the HUD's nature bar after a planting and after a wall that cuts mangroves (its drop);
 * the high tide's result card with the five star lines; then a full day to the big flood's card and the last card.
 *   W=1366 H=768 node tools/festa/qa/stars44.mjs
 */
import { open, startDay, settle, build, waitResult, WALL } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const plan = (process.env.PLAN ?? "").split(",").filter(Boolean).map(Number);
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
const hud = async (name) => {
  const pc = await page.textContent(".fs-hud .fs-nature-pc");
  const box = await page.$eval(".fs-hud", (e) => {
    const r = e.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await page.screenshot({ path: `${OUT}/${name}_${tag}.png`, clip: box });
  return pc;
};
const out = {};
await build(page, plan[0]);
await settle(page, 1200);
out.afterPlant = await hud("nature_plant");
await build(page, plan[1]);
await settle(page, 500);
out.dropClass = await page.$eval(".fs-hud .fs-nature", (e) => e.className);
out.afterCut = await hud("nature_drop");
for (const b of plan.slice(2, 5)) await build(page, b);
await waitResult(page);
await page.screenshot({ path: `${OUT}/stars_tide_${tag}.png` });
out.tideStars = await page.$$eval(".fs-star-lines li", (l) => l.map((x) => `${x.classList.contains("fs-star-won") ? "★" : "☆"} ${x.textContent}`));
await page.click(".fs-go");
await page.waitForSelector(".fs-hud:not([hidden]) .fs-hud-action", { timeout: 60000 });
await settle(page, 800);
for (const b of plan.slice(5, 15)) await build(page, b);
await waitResult(page);
await page.screenshot({ path: `${OUT}/stars_flood_${tag}.png` });
out.floodStars = await page.$$eval(".fs-star-lines li", (l) => l.map((x) => `${x.classList.contains("fs-star-won") ? "★" : "☆"} ${x.textContent}`));
await page.click(".fs-go");
await page.waitForSelector(".fs-last", { timeout: 60000 });
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/stars_last_${tag}.png` });
out.last = await page.$$eval(".fs-last .fs-tiles b, .fs-last .fs-nature-pc", (l) => l.map((x) => x.textContent));
console.log(JSON.stringify({ tag, ...out, errors }, null, 1));
await browser.close();
