/**
 * Section 44.4 QA: a planted bank beside a natural one. Plants mangroves with real clicks on a bare bank next to a bank
 * with standing mangroves, then looks at both close up.
 *   W=1366 H=768 PLANT=587 NATURAL=543 node tools/festa/qa/planted44.mjs
 */
import { open, startDay, settle, build } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const PLANT = Number(process.env.PLANT ?? 587);
const NATURAL = Number(process.env.NATURAL ?? 543);
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
await build(page, PLANT);
await settle(page, 1500);
await page.evaluate(
  ([a, b]) => {
    const f = window.__festa;
    const ta = f.day.board.tiles[a];
    const tb = f.day.board.tiles[b];
    f.scene.lookAt((ta.x + tb.x) / 2, (ta.z + tb.z) / 2, 110);
  },
  [PLANT, NATURAL]
);
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/planted_beside_natural_${tag}.png` });
console.log(JSON.stringify({ tag, errors }));
await browser.close();
