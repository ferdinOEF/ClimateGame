/**
 * Section 44.2 QA: a still camera that stays on the board. With real input: a build leaves the camera where it was and
 * the next click opens a card at once; then the wheel zooms all the way out, a drag pans to the far corners and a right
 * drag turns the view, and after each the four screen corners must meet the ground inside the board.
 *   W=1366 H=768 node tools/festa/qa/camera44.mjs
 */
import { open, startDay, settle, tileOnScreen } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const { browser, page, errors } = await open(size, process.env.Q ?? "lite=1", { clock: false });
await startDay(page);
const cam = () =>
  page.evaluate(() => {
    const s = window.__festa.scene;
    const c = s.camera;
    const W = s.SX;
    const H = s.SZ;
    // where each screen corner's ray meets the ground plane
    const hits = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => {
      const p = c.position.clone();
      const v = p.clone().set(x, y, 0.5).unproject(c).sub(p).normalize();
      if (v.y >= 0) return null;
      const t = -p.y / v.y;
      return [p.x + v.x * t, p.z + v.z * t];
    });
    const inside = hits.every((h) => h && h[0] > 0 && h[0] < W && h[1] > 0 && h[1] < H);
    return { pos: c.position.toArray().map((n) => Math.round(n)), target: s.controls.target.toArray().map((n) => Math.round(n)), distance: Math.round(c.position.distanceTo(s.controls.target)), inside, hits: hits.map((h) => h && h.map((n) => Math.round(n))) };
  });
const out = { tag };
// a build, then a click straight after
const tiles = await page.evaluate(() => window.__festa.day.board.tiles.flatMap((t, i) => (t.type === "bank" && t.playable ? [i] : [])));
const before = await cam();
let p = await tileOnScreen(page, tiles[4]);
await page.mouse.click(p.x, p.y);
await page.waitForSelector(".fs-build .fs-do");
await page.click('.fs-build .fs-do[data-kind="mangrove"]');
// Section 45.7: the camera pans to each build; wait for the glide to end before aiming the next click
await settle(page, 200);
const t0 = Date.now();
p = await tileOnScreen(page, tiles[12]);
await page.mouse.click(p.x, p.y);
await page.waitForSelector(".fs-build .fs-do", { timeout: 10000 });
out.nextCardMs = Date.now() - t0;
await page.keyboard.press("Escape");
await settle(page, 300);
const after = await cam();
// Section 45.7 (owner decision): the camera now pans to each build (it used to stay still); kept for the record
out.pannedAfterBuild = JSON.stringify(before.target) !== JSON.stringify(after.target);
out.game = after;
const cx = size.width / 2;
const cy = size.height / 2;
// zoom all the way out
await page.mouse.move(cx, cy);
for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 400);
await settle(page, 800);
out.zoomedOut = await cam();
await page.screenshot({ path: `${OUT}/camera_out_${tag}.png` });
// pan hard each way, then turn
const drag = async (dx, dy, button = "left") => {
  await page.mouse.move(cx, cy);
  await page.mouse.down({ button });
  for (let k = 1; k <= 10; k++) await page.mouse.move(cx + (dx * k) / 10, cy + (dy * k) / 10);
  await page.mouse.up({ button });
  await settle(page, 400);
};
for (const [name, dx, dy] of [["pan_up_left", 900, 700], ["pan_down_right", -1800, -1400]]) {
  for (let r = 0; r < 3; r++) await drag(dx / 3, dy / 3);
  out[name] = await cam();
  await page.screenshot({ path: `${OUT}/camera_${name}_${tag}.png` });
}
await drag(900, -300, "right");
out.turned = await cam();
await page.screenshot({ path: `${OUT}/camera_turned_${tag}.png` });
await drag(-1800, 600, "right");
out.turnedBack = await cam();
out.errors = errors;
console.log(JSON.stringify(out));
await browser.close();
