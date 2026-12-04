/**
 * Section 43.8 and 43.9 QA: the opening play view with the glowing tiles (at 1366x768, 1920x1080 and 2560x1440), the
 * hover, the bank card with both choices and its water line, and the main screen's labels. Real clicks.
 *
 *   BASE=http://localhost:5199 W=1920 H=1080 node tools/festa/qa/opening.mjs
 */
import { open, startDay, tileOnScreen, settle } from "./lib.mjs";

const W = Number(process.env.W ?? 1366);
const H = Number(process.env.H ?? 768);
const out = (n) => `docs/qa/section43/${n}_${W}.png`;
const { browser, page, errors, loadMs } = await open({ width: W, height: H }, process.env.Q ?? "", { clock: false });
await settle(page, 1500);
await page.screenshot({ path: out("main") });
await startDay(page);
await settle(page, 1200);
await page.screenshot({ path: out("opening") });
// the bank tile nearest the screen's middle
const bank = await page.evaluate(([w, h]) => {
  const a = window.__festa;
  let best = -1;
  let bd = 1e9;
  a.day.board.tiles.forEach((t, i) => {
    if (t.type !== "bank") return;
    const p = a.scene.screenOf(i);
    const d = Math.hypot(p.x - w * 0.45, p.y - h * 0.55);
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
}, [W, H]);
const p = await tileOnScreen(page, bank);
await page.mouse.move(p.x, p.y);
await settle(page, 800);
await page.screenshot({ path: out("hover") });
await page.mouse.click(p.x, p.y);
await page.waitForSelector(".fs-build .fs-do[data-kind=wall]");
await settle(page, 800);
await page.screenshot({ path: out("bank_card_choices") });
console.log(JSON.stringify({ bank, loadMs, errors }));
await browser.close();
