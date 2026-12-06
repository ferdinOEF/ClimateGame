/**
 * Section 45 QA round 1, real clicks (on the branch preview: BASE=<preview> LIVE=1 is not needed; the API is answered
 * offline): build cards (a bank, a creek tile with its Hint open, the open field), three khazans on the open field, a
 * high tide's result card with its points row, joined walls close up, and the Festa's stage, dancers, lights and stilt
 * walker.
 *   BASE=https://... W=1366 H=768 OUT=docs/qa/section45 node tools/festa/qa/qa45a.mjs
 */
import { open, startDay, settle, build, waitResult, tileOnScreen, lookAt, WALL } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section45";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const { browser, page, errors, loadMs } = await open(size, process.env.Q ?? "", { clock: false });
const out = { loadMs };
await startDay(page, "QA Round");
const card = async (tile, name, click) => {
  const p = await tileOnScreen(page, tile);
  await page.mouse.move(p.x, p.y);
  await settle(page, 200);
  await page.mouse.click(p.x, p.y);
  await page.waitForSelector(".fs-build .fs-do");
  if (click) {
    await page.click(click, { noWaitAfter: true });
    await settle(page, 400);
  }
  const r = await page.evaluate(() => {
    const c = document.querySelector(".fs-build").getBoundingClientRect();
    const h = document.querySelector(".fs-hint");
    return { head: document.querySelector(".fs-build-head")?.textContent, kinds: [...document.querySelectorAll(".fs-build .fs-do")].map((b) => b.dataset.kind), onScreen: c.top >= 0 && c.left >= 0 && c.bottom <= innerHeight && c.right <= innerWidth, hint: h ? h.getAttribute("aria-expanded") : null, badges: document.querySelectorAll(".fs-build .fs-pros").length };
  });
  await page.screenshot({ path: `${OUT}/qa1_build_${name}_${tag}.png` });
  // close it: Escape, or a click on empty ground
  await page.keyboard.press("Escape");
  await settle(page, 300);
  if (await page.$(".fs-build")) {
    await page.mouse.click(size.width * 0.55, size.height * 0.92);
    await settle(page, 300);
  }
  return r;
};
out.bank = await card(745, "bank");
out.creekHint = await card(744, "creek_hint", ".fs-hint");
out.openField = await card(1388, "open_field");
// three khazans on the open field
for (const t of [1387, 1441, 1496]) await build(page, t, { look: false });
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/qa1_open_field_three_${tag}.png` });
// two joined walls; the second is action 5: the high tide
await build(page, 743 + WALL, { look: false });
await build(page, 688 + WALL, { look: false });
await waitResult(page);
await settle(page, 1500);
out.result = await page.evaluate(() => document.querySelector(".fs-points-row")?.textContent);
await page.screenshot({ path: `${OUT}/qa1_result_points_${tag}.png` });
await page.click(".fs-go", { noWaitAfter: true });
await page.waitForSelector(".fs-hud:not([hidden])", { timeout: 60000 });
await settle(page, 2500);
await lookAt(page, 743, 90);
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/qa1_walls_joined_${tag}.png` });
// the Festa: stage, dancers, lights, stilt walker
await page.evaluate(() => { const sc = window.__festa.scene; const F = sc.data.fest; sc.lookAt(F.centre[0] + 5, F.centre[1] + 5, 110); });
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/qa1_festa_show_${tag}.png` });
console.log(JSON.stringify({ out, errors }, null, 1));
await browser.close();
