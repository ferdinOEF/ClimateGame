/**
 * Section 44.5 QA: the cards on a bank with standing mangroves and on a bare bank, with real clicks; then the wall that
 * cuts the mangroves down, and the bank after.
 *   W=1366 H=768 STANDING=545 BARE=587 node tools/festa/qa/card44.mjs
 */
import { open, startDay, settle, lookAt, tileOnScreen } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const STANDING = Number(process.env.STANDING ?? 545);
const BARE = Number(process.env.BARE ?? 587);
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
const openCard = async (tile, d = 300) => {
  await lookAt(page, tile, d);
  const p = await tileOnScreen(page, tile);
  await page.mouse.move(p.x, p.y);
  await settle(page, 200);
  await page.mouse.click(p.x, p.y);
  await page.waitForSelector(".fs-build .fs-do");
  await settle(page, 500);
};
await openCard(BARE);
await page.screenshot({ path: `${OUT}/card_bare_${tag}.png` });
const bare = await page.$$eval(".fs-build .fs-do", (b) => b.map((x) => x.dataset.kind));
await page.keyboard.press("Escape");
await openCard(STANDING);
await page.screenshot({ path: `${OUT}/card_standing_${tag}.png` });
const standing = {
  kinds: await page.$$eval(".fs-build .fs-do", (b) => b.map((x) => x.dataset.kind)),
  already: await page.textContent(".fs-already"),
  verb: await page.textContent(".fs-option-wall strong"),
  warn: await page.textContent(".fs-warn")
};
await page.click('.fs-build .fs-do[data-kind="wall"]');
await settle(page, 2500);
await lookAt(page, STANDING, 120);
await settle(page, 1200);
await page.screenshot({ path: `${OUT}/cut_after_${tag}.png` });
console.log(JSON.stringify({ tag, bare, standing, errors }, null, 1));
await browser.close();
