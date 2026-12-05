/**
 * Section 44.8 QA, real clicks: the build card's two lines on a bare bank, "What you can do" with its pictures, then a
 * day with costs (early desilting, a cut, walls that push) to the result cards' "What it cost" and the last card's tip.
 *   W=1366 H=768 PLAN=... node tools/festa/qa/costs44.mjs
 */
import { open, startDay, settle, lookAt, tileOnScreen, build, waitResult } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const plan = (process.env.PLAN ?? "").split(",").filter(Boolean).map(Number);
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
const out = {};
await lookAt(page, 745, 300);
const p = await tileOnScreen(page, 745);
await page.mouse.move(p.x, p.y);
await settle(page, 200);
await page.mouse.click(p.x, p.y);
await page.waitForSelector(".fs-build .fs-pros", { timeout: 40000 });
await settle(page, 500);
await page.screenshot({ path: `${OUT}/pros_card_${tag}.png` });
out.card = await page.$$eval(".fs-build .fs-pros li", (l) => l.map((x) => x.textContent));
await page.keyboard.press("Escape");
await page.click(".fs-hud .fs-help");
await page.waitForSelector(".fs-actions .fs-pros", { timeout: 40000 });
await settle(page, 800);
await page.screenshot({ path: `${OUT}/pros_actions_${tag}.png` });
await page.keyboard.press("Escape");
await settle(page, 300);
for (const b of plan.slice(0, 5)) await build(page, b);
await waitResult(page);
await page.screenshot({ path: `${OUT}/cost_tide_${tag}.png` });
out.tideCost = await page.$$eval(".fs-cost-box p", (l) => l.map((x) => x.textContent));
await page.click(".fs-go");
await page.waitForSelector(".fs-hud:not([hidden]) .fs-hud-action", { timeout: 60000 });
await settle(page, 800);
for (const b of plan.slice(5, 15)) await build(page, b);
await waitResult(page);
await page.screenshot({ path: `${OUT}/cost_flood_${tag}.png` });
out.floodCost = await page.$$eval(".fs-cost-box p", (l) => l.map((x) => x.textContent));
await page.click(".fs-go");
await page.waitForSelector(".fs-last", { timeout: 60000 });
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/cost_last_${tag}.png` });
out.tip = await page.$$eval(".fs-last .fs-advice p", (l) => l.map((x) => x.textContent));
console.log(JSON.stringify({ tag, ...out, errors }, null, 1));
await browser.close();
