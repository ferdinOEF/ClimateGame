/**
 * Section 46.4: the three walls in front of the Festa (798, 851, 903) and their neighbours, built with real clicks, then
 * seen close up.
 *   BASE=http://localhost:5199 W=1920 H=1080 node tools/festa/qa/walls46.mjs
 */
import { open, startDay, build, lookAt, settle, WALL } from "./lib.mjs";

const W = Number(process.env.W ?? 1366);
const H = Number(process.env.H ?? 768);
const OUT = process.env.OUT ?? "docs/qa/section46";
const { browser, page, errors } = await open({ width: W, height: H }, process.env.Q ?? "", { clock: false });
await startDay(page);
for (const t of [745, 798, 851, 903]) await build(page, WALL + t);
for (const [name, tile, d] of [["front", 851, 170], ["close", 851, 90], ["join", 798, 90]]) {
  await lookAt(page, tile, d);
  await settle(page, 1500);
  await page.screenshot({ path: `${OUT}/walls_${name}_${W}x${H}.png` });
}
console.log("console errors:", errors.length, errors.slice(0, 5));
await browser.close();
