/**
 * Section 45.11: each bridge close up (the camera pointed at its deck's middle), the game view with the place names, and
 * the main screen with its labels.
 *   W=1366 H=768 OUT=... node tools/festa/qa/bridges45.mjs
 */
import { open, startDay, settle } from "./lib.mjs";
const OUT = process.env.OUT ?? "/tmp";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/bridges_main_${size.width}x${size.height}.png` });
await startDay(page, "QA Bridges");
await settle(page, 2000);
await page.screenshot({ path: `${OUT}/bridges_game_${size.width}x${size.height}.png` });
const bridges = await page.evaluate(() => window.__festa.day.board.scene.bridges);
const dist = Number(process.env.DIST ?? 110);
for (const [i, br] of bridges.entries()) {
  await page.evaluate(([x, z, d]) => window.__festa.scene.lookAt(x, z, d), [(br.a[0] + br.b[0]) / 2, (br.a[1] + br.b[1]) / 2, dist]);
  await settle(page, 1800);
  const tag = (br.name ?? `${br.kind}_${i}`).replace(/\s+/g, "_");
  await page.screenshot({ path: `${OUT}/bridge_${tag}_${size.width}x${size.height}.png` });
}
console.log(JSON.stringify({ bridges: bridges.map((b) => [b.name, b.kind, Math.round(Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]))]), errors }));
await browser.close();
