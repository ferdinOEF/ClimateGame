/**
 * Section 46 QA: the game view (only the playable tiles outlined, the five khazans) and a build card, real clicks.
 *   BASE=http://localhost:5199 W=1920 H=1080 node tools/festa/qa/view46.mjs
 */
import { open, startDay, lookAt, tileOnScreen, settle } from "./lib.mjs";

const W = Number(process.env.W ?? 1366);
const H = Number(process.env.H ?? 768);
const OUT = process.env.OUT ?? "docs/qa/section46";
const { browser, page, errors } = await open({ width: W, height: H }, process.env.Q ?? "", { clock: false });
await startDay(page);
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/game_view_${W}x${H}.png` });
// a build card on a bare bank (no preview lines), and on a bank with standing mangroves (the wall's warning)
for (const [tile, name] of [[745, "bank"], [956, "standing"], [1387, "khazan"]]) {
  await lookAt(page, tile, 380);
  const p = await tileOnScreen(page, tile);
  await page.mouse.click(p.x, p.y);
  await page.waitForSelector(".fs-build", { timeout: 40000 });
  await settle(page, 600);
  await page.screenshot({ path: `${OUT}/card_${name}_${W}x${H}.png` });
  await page.keyboard.press("Escape");
  await settle(page, 300);
}
console.log("console errors:", errors.length, errors.slice(0, 5));
await browser.close();
