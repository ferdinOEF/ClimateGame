/**
 * Section 45.9/45.10 development check: builds through the app's QA hook up to a flood, then steps the page's clock
 * through the flood and shoots frames (the creek front, khazans filling, streets and homes). Not the QA's real clicks.
 *   W=1366 H=768 BUILDS=... FRAMES=0,800,1600,2400,3400 TAG=tide OUT=... node tools/festa/qa/flood45.mjs
 */
import { open, startDay, settle, freeze, step, thaw } from "./lib.mjs";
const OUT = process.env.OUT ?? "/tmp";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const builds = (process.env.BUILDS ?? "").split(",").filter(Boolean).map(Number);
const frames = (process.env.FRAMES ?? "0,800,1600,2400,3400,5000").split(",").map(Number);
const { browser, page, errors } = await open(size, process.env.Q ?? "");
await startDay(page, "QA Flood");
// FLOOD=1: the plan set at once (each build drawn), then the second flood
if (process.env.FLOOD) {
  await page.evaluate((bs) => {
    const a = window.__festa;
    a.plan = bs;
    for (const b of bs) a.scene.addBuild(b >= 65536 ? b - 65536 : b, b >= 65536 ? "wall" : a.day.board.tiles[b].action, false);
  }, builds);
  if (process.env.LOOKXZ) await page.evaluate((v) => { const [x, z, d] = v.split(",").map(Number); window.__festa.scene.lookAt(x, z, d); }, process.env.LOOKXZ);
  await settle(page, 1500);
  await freeze(page);
  await page.evaluate((f) => { void window.__festa.runFlood(f); }, Number(process.env.FLOOD));
  // HOLD=1: the camera stays where LOOKXZ put it (the flood's own glide stopped)
  if (process.env.HOLD && process.env.LOOKXZ) await page.evaluate((v) => { const [x, z, d] = v.split(",").map(Number); window.__festa.scene.lookAt(x, z, d); }, process.env.LOOKXZ);
} else {
  for (let i = 0; i < builds.length - 1; i++) {
    await page.evaluate((b) => window.__festa.build(b), builds[i]);
    await settle(page, 400);
  }
  await freeze(page);
  await page.evaluate((b) => window.__festa.build(b), builds[builds.length - 1]);
}
let prev = 0;
for (const ms of frames) {
  await step(page, ms - prev);
  prev = ms;
  await page.screenshot({ path: `${OUT}/flood_${process.env.TAG ?? "f"}_${ms}ms_${size.width}x${size.height}.png` });
  if (process.env.DEBUG) console.log(ms, JSON.stringify(await page.evaluate(() => [...window.__festa.scene.khazanFill.values()].map((k) => [+k.fill.toFixed(2), +k.pond.position.y.toFixed(2), k.pours[0].visible]))));
}
await thaw(page);
// HOMES=k,distance: after the frames, a close look at the k-th home the flood reached (its damage), then the last card
if (process.env.HOMES) {
  const [k, d] = process.env.HOMES.split(",").map(Number);
  await page.waitForSelector(".fs-result", { timeout: 60000 });
  await page.evaluate(([k, d]) => {
    const a = window.__festa;
    const h = [...a.scene.damaged][k];
    const b = a.scene.data.buildings[h];
    a.scene.lookAt(b[0], b[1], d);
  }, [k, d]);
  await settle(page, 1500);
  await page.screenshot({ path: `${OUT}/flood_${process.env.TAG ?? "f"}_home_${size.width}x${size.height}.png` });
}
console.log(JSON.stringify({ errors }));
await browser.close();
