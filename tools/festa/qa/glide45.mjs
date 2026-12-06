/**
 * Section 45.7: the camera glides. Real clicks: a tutorial step's glide, the end of the tutorial, the pan after a build,
 * a tile click during a glide (the glide ends at once and the card opens for the tile under the pointer), and the
 * glide's length in real time.
 *   W=1366 H=768 Q=lite=1 OUT=docs/qa/section45 node tools/festa/qa/glide45.mjs
 */
import { open, settle, tileOnScreen, freeze, step, thaw } from "./lib.mjs";
const OUT = process.env.OUT ?? "/tmp";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const { browser, page, errors } = await open(size, process.env.Q ?? "lite=1");
const out = {};
const cam = () => page.evaluate(() => { const s = window.__festa.scene; const p = s.camera.position; const t = s.controls.target; return { p: [p.x, p.y, p.z].map((v) => +v.toFixed(2)), t: [t.x, t.z].map((v) => +v.toFixed(2)), gliding: s.gliding }; });
const frames = async (name, action, at = [0, 350, 700, 1050, 1500]) => {
  await freeze(page);
  await action();
  let prev = 0;
  const seen = [];
  for (const ms of at) {
    await step(page, ms - prev);
    prev = ms;
    await page.screenshot({ path: `${OUT}/glide_${name}_${ms}ms_${tag}.png` });
    seen.push({ ms, ...(await cam()) });
  }
  await thaw(page);
  return seen;
};
// the start card, with a name, into the tutorial
await page.mouse.click(size.width / 2, size.height / 2);
await page.waitForSelector(".fs-start");
await page.fill("#fs-name", "QA Glide");
await page.click(".fs-play");
await page.waitForSelector(".fs-skip");
await settle(page, 2500);
// tutorial step 1: plant on the glowing bank, then the camera glides to step 2's tile
const tiles = await page.evaluate(() => window.__festa.tutorial.tiles);
let p = await tileOnScreen(page, tiles[0]);
await page.mouse.click(p.x, p.y);
await page.waitForSelector(".fs-build .fs-do");
out.tutorial = await frames("tutorial", () => page.click(".fs-build .fs-do"));
await settle(page, 600);
// the end of the tutorial: skip, the camera glides into the game view
out.endTutorial = await frames("start_day", () => page.click(".fs-skip"));
await page.waitForSelector(".fs-hud:not([hidden])");
await settle(page, 800);
// a build in play: the camera pans to it, keeping the zoom
const bank = 745;
p = await tileOnScreen(page, bank);
await page.mouse.click(p.x, p.y);
await page.waitForSelector('.fs-build .fs-do[data-kind="mangrove"]');
const before = await cam();
out.pan = await frames("pan", () => page.click('.fs-build .fs-do[data-kind="mangrove"]'));
const after = await cam();
const dist = (c) => Math.hypot(c.p[0] - c.t[0], c.p[1], c.p[2] - c.t[1]);
out.zoomKept = { before: +dist(before).toFixed(1), after: +dist(after).toFixed(1) };
await settle(page, 500);
// the glide's length, in real time
p = await tileOnScreen(page, 1387);
await page.mouse.click(p.x, p.y);
await page.waitForSelector('.fs-build .fs-do[data-kind="khazan"]');
out.realTime = await page.evaluate(async () => {
  document.querySelector('.fs-build .fs-do[data-kind="khazan"]').click();
  const s = window.__festa.scene;
  const t0 = performance.now();
  while (!s.gliding && performance.now() - t0 < 500) await new Promise((r) => requestAnimationFrame(r));
  const t1 = performance.now();
  while (s.gliding && performance.now() - t1 < 5000) await new Promise((r) => requestAnimationFrame(r));
  return { glideMs: Math.round(performance.now() - t1) };
});
await settle(page, 500);
// a tile click during a glide: build, then click a creek tile at once, where it is on screen at that moment
p = await tileOnScreen(page, 1441);
await page.mouse.click(p.x, p.y);
await page.waitForSelector('.fs-build .fs-do[data-kind="khazan"]');
await freeze(page);
await page.click('.fs-build .fs-do[data-kind="khazan"]');
await step(page, 400);
const mid = await cam();
const target = 744;
const q = await tileOnScreen(page, target);
await page.mouse.click(q.x, q.y);
await step(page, 100);
const afterClick = await cam();
await step(page, 600);
const later = await cam();
const card = await page.evaluate(() => ({ open: !!document.querySelector(".fs-build"), place: document.querySelector(".fs-build-head")?.textContent, kinds: [...document.querySelectorAll(".fs-build .fs-do")].map((b) => b.dataset.kind), selected: window.__festa.selected }));
await page.screenshot({ path: `${OUT}/glide_click_during_${tag}.png` });
await thaw(page);
out.clickDuringGlide = { midGlide: mid.gliding, glidingAfterClick: afterClick.gliding, cameraStill: JSON.stringify(afterClick.p) === JSON.stringify(later.p), clicked: target, card };
console.log(JSON.stringify({ out, errors }, null, 1));
await browser.close();
