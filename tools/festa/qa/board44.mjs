/**
 * Section 44.1 QA: the game view (outlines only on the playable tiles) at a size, and a top view of the board with the
 * playable tiles. Also hovers and clicks a tile that is not playable and checks that no card or toast appears.
 *   W=1366 H=768 node tools/festa/qa/board44.mjs
 */
import { open, startDay, settle } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/game_${tag}.png` });
// every playable tile on screen, inside the view, below the HUD
const fit = await page.evaluate(() => {
  const a = window.__festa;
  const vw = innerWidth;
  const vh = innerHeight;
  let out = 0;
  a.day.board.tiles.forEach((t, i) => {
    if (!t.playable) return;
    const p = a.scene.screenOf(i);
    if (p.x < 0 || p.y < 0 || p.x > vw || p.y > vh) out++;
  });
  return { out, playable: a.day.board.tiles.filter((t) => t.playable).length };
});
// a tile that is not playable: hover and click it, nothing appears
const off = await page.evaluate(() => {
  const a = window.__festa;
  const vw = innerWidth;
  const vh = innerHeight;
  const i = a.day.board.tiles.findIndex((t, i) => {
    if (t.playable || t.type !== "bank") return false;
    const p = a.scene.screenOf(i);
    return p.x > 300 && p.y > 150 && p.x < vw - 300 && p.y < vh - 150;
  });
  return i < 0 ? null : { i, ...a.scene.screenOf(i) };
});
let offResult = null;
if (off) {
  await page.mouse.move(off.x, off.y);
  await settle(page, 300);
  await page.mouse.click(off.x, off.y);
  await settle(page, 600);
  offResult = { tile: off.i, card: !!(await page.$(".fs-build:not([hidden])")), toast: !!(await page.$(".fs-toast:not([hidden])")) };
}
if (process.env.TOP) {
  await page.evaluate(() => {
    const s = window.__festa.scene;
    const c = s.controls;
    c.minPolarAngle = 0;
    c.maxPolarAngle = 0.02;
    c.maxDistance = 4000;
    s.camera.position.set(c.target.x, 1500, c.target.z + 1);
    c.update();
  });
  await settle(page, 1500);
  await page.screenshot({ path: `${OUT}/top_${tag}.png` });
}
console.log(JSON.stringify({ tag, fit, offResult, errors }, null, 1));
await browser.close();
