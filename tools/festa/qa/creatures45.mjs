/**
 * Section 45.12: the creatures. Points the camera at each and steps the page's clock to catch them moving: the
 * crocodiles at the bend (basking, sliding in, swimming), the birds on the standing mangroves, a bird flying in to a
 * newly planted bank, fish leaping over a desilted stretch, crabs and mudskippers; and counts how many move at once.
 *   W=1366 H=768 OUT=... [Q=lite=1] node tools/festa/qa/creatures45.mjs
 */
import { open, startDay, settle, freeze, step, thaw } from "./lib.mjs";
const OUT = process.env.OUT ?? "/tmp";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = process.env.TAG ?? "c";
const { browser, page, errors } = await open(size, process.env.Q ?? "");
await startDay(page, "QA Creatures");
const shot = (n) => page.screenshot({ path: `${OUT}/creatures_${tag}_${n}_${size.width}x${size.height}.png` });
const look = (x, z, d) => page.evaluate(([x, z, d]) => window.__festa.scene.lookAt(x, z, d), [x, z, d]);
const moving = () => page.evaluate(() => window.__festa.scene.creatures.movingNow(performance.now()));
const info = await page.evaluate(() => {
  const c = window.__festa.scene.creatures;
  return { crocs: c.crocs.map((k) => [Math.round(k.bask[0]), Math.round(k.bask[1])]), birds: c.birds.map((b) => [b.kind, b.tile]) };
});
const log = { info, moving: [] };
await settle(page, 800);
await freeze(page);
// the crocodiles: frames over a minute of their day
const [cx, cz] = info.crocs[1] ?? info.crocs[0];
await look(cx, cz, 70);
for (const [i, ms] of [0, 9000, 14000, 26000, 40000].entries()) {
  await step(page, i === 0 ? 100 : ms - [0, 9000, 14000, 26000, 40000][i - 1]);
  await shot(`croc_${ms}`);
  log.moving.push(await moving());
}
// the birds on a standing mangrove bank
const bird = info.birds[0];
if (bird) {
  await page.evaluate((t) => { const tt = window.__festa.day.board.tiles[t]; window.__festa.scene.lookAt(tt.x, tt.z, 60); }, bird[1]);
  await step(page, 500);
  await shot("birds");
}
// planting brings a bird: plant a bank and catch it flying in
await page.evaluate(() => { const a = window.__festa; a.scene.addBuild(587, "mangrove", true); a.scene.addBuild(744, "desilt", true); });
await page.evaluate(() => { const tt = window.__festa.day.board.tiles[587]; window.__festa.scene.lookAt(tt.x, tt.z, 80); });
for (const ms of [900, 1800, 3600]) {
  await step(page, ms === 900 ? 900 : 900);
  await shot(`plant_${ms}`);
}
// fish leaping over the desilted stretch
await page.evaluate(() => { const tt = window.__festa.day.board.tiles[744]; window.__festa.scene.lookAt(tt.x, tt.z, 70); });
for (let k = 0; k < 6; k++) {
  await step(page, 450);
  await shot(`fish_${k}`);
  log.moving.push(await moving());
}
// crabs and mudskippers: the first walker's bank, close
const w = await page.evaluate(() => window.__festa.scene.creatures.walkers.map((w) => [w.kind, Math.round(w.x), Math.round(w.z)]));
log.walkers = w;
if (w[0]) {
  await look(w[0][1], w[0][2], 30);
  await step(page, 700);
  await shot("walker");
}
await thaw(page);
console.log(JSON.stringify({ ...log, errors }));
await browser.close();
