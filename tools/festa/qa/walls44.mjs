/**
 * Section 44.3 QA: walls on the bank top. Builds walls with real clicks on two neighbouring banks on each side, then
 * looks at each pair close up.
 *   W=1366 H=768 node tools/festa/qa/walls44.mjs
 */
import { open, startDay, settle, build, lookAt, WALL } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const WEST = (process.env.WEST ?? "743,796").split(",").map(Number);
const EAST = (process.env.EAST ?? "798,851").split(",").map(Number);
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
for (const t of [...WEST, ...EAST]) await build(page, t + WALL);
await settle(page, 1200);
const close = async (tiles, name, d) => {
  await page.evaluate(
    ([ts, dist]) => {
      const a = window.__festa;
      const x = ts.reduce((s, t) => s + a.day.board.tiles[t].x, 0) / ts.length;
      const z = ts.reduce((s, t) => s + a.day.board.tiles[t].z, 0) / ts.length;
      a.scene.lookAt(x, z, dist);
    },
    [tiles, d]
  );
  await settle(page, 1500);
  await page.screenshot({ path: `${OUT}/walls_${name}_${tag}.png` });
};
await close(WEST, "west", 130);
await close(EAST, "east", 130);
await close([...WEST, ...EAST], "both", 260);
console.log(JSON.stringify({ tag, errors }));
await browser.close();
