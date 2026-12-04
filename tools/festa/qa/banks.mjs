/**
 * Section 43.7 QA: a wall and a mangrove bank built side by side (real clicks), then standing mangroves close up, and
 * the bank card with both choices.
 *
 *   BASE=http://localhost:5199 W=1366 H=768 node tools/festa/qa/banks.mjs
 */
import { open, startDay, lookAt, tileOnScreen, build, settle, WALL } from "./lib.mjs";

const W = Number(process.env.W ?? 1366);
const H = Number(process.env.H ?? 768);
const out = (n) => `docs/qa/section43/${n}_${W}.png`;
const { browser, page, errors } = await open({ width: W, height: H }, process.env.Q ?? "", { clock: false });
await startDay(page);
// two neighbouring bank tiles on one side of the creek, near the Festa ground
const [a, b, marsh] = await page.evaluate(() => {
  const d = window.__festa.day.board;
  const [fx, fz] = window.__festa.scene.data?.fest?.centre ?? [0, 0];
  const banks = d.tiles.map((t, i) => ({ t, i })).filter((o) => o.t.type === "bank");
  banks.sort((p, q) => Math.hypot(p.t.x - fx, p.t.z - fz) - Math.hypot(q.t.x - fx, q.t.z - fz));
  for (const p of banks.slice(0, 40)) {
    // the same bank: a neighbour on the same side of the creek tile nearest p
    const c = d.tiles.filter((u) => u.type === "creek").sort((u, v) => Math.hypot(u.x - p.t.x, u.z - p.t.z) - Math.hypot(v.x - p.t.x, v.z - p.t.z))[0];
    const q = banks.find((o) => o.i !== p.i && Math.hypot(o.t.x - p.t.x, o.t.z - p.t.z) < 30 && (o.t.x - c.x) * (p.t.x - c.x) + (o.t.z - c.z) * (p.t.z - c.z) > 0);
    if (q) {
      const m = d.tiles.map((t, i) => ({ t, i })).filter((o) => o.t.type === "mangrove").sort((u, v) => Math.hypot(u.t.x - fx, u.t.z - fz) - Math.hypot(v.t.x - fx, v.t.z - fz))[0];
      return [p.i, q.i, m.i];
    }
  }
  return [-1, -1, -1];
});
// the bank card with both choices
await lookAt(page, a, 200);
let p = await tileOnScreen(page, a);
await page.mouse.move(p.x, p.y);
await settle(page, 200);
await page.mouse.click(p.x, p.y);
await page.waitForSelector(".fs-build .fs-do[data-kind=wall]");
await settle(page, 400);
await page.screenshot({ path: out("bank_card") });
await page.click(".fs-build .fs-do[data-kind=mangrove]");
await settle(page, 1200);
await build(page, b + WALL);
await settle(page, 1500);
await lookAt(page, a, 110);
await settle(page, 600);
await page.screenshot({ path: out("wall_and_mangroves") });
await lookAt(page, marsh, 70);
await settle(page, 600);
await page.screenshot({ path: out("standing_mangroves") });
console.log(JSON.stringify({ a, b, marsh, errors }));
await browser.close();
