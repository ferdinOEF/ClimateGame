/**
 * Section 44.6 QA: the build card on a bank whose wall pushes water onto homes across the creek (real clicks), then
 * the high tide with that wall and four more (real clicks), looked at across the creek.
 *   W=1366 H=768 TILE=1113 node tools/festa/qa/push44.mjs
 */
import { open, startDay, settle, lookAt, tileOnScreen, build, waitResult, WALL } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const TILE = Number(process.env.TILE ?? 1113);
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
await lookAt(page, TILE, 300);
const p = await tileOnScreen(page, TILE);
await page.mouse.move(p.x, p.y);
await settle(page, 200);
await page.mouse.click(p.x, p.y);
await page.waitForSelector(".fs-build .fs-do");
await settle(page, 500);
const previews = await page.$$eval(".fs-build .fs-preview", (b) => b.map((x) => x.textContent));
await page.screenshot({ path: `${OUT}/push_card_${tag}.png` });
await page.keyboard.press("Escape");
for (const t of [TILE, 1111, 1058, 1056, 1004]) await build(page, t + WALL);
await waitResult(page);
await page.screenshot({ path: `${OUT}/push_result_${tag}.png` });
const rows = await page.$$eval(".fs-cost-box li, .fs-cost-box p", (b) => b.map((x) => x.textContent));
console.log(JSON.stringify({ tag, previews, rows, errors }, null, 1));
await browser.close();
