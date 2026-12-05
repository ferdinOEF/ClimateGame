/**
 * Section 44.9 QA, real clicks: a losing day (the Festa floods): the high tide with its flooded homes marked, Maya
 * after the tide, a desilted stretch, the big flood's card, and the last card (no crowd on the flooded plaza, Maya's
 * bubble inside the window). Also the place names in ?kiosk=1&lite=1.
 *   W=1366 H=768 PLAN=... node tools/festa/qa/fixes44.mjs
 */
import { open, startDay, settle, build, waitResult, lookAt } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section44";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const plan = (process.env.PLAN ?? "").split(",").filter(Boolean).map(Number);
const out = {};
if (process.env.KIOSK !== "0") {
  const k = await open(size, "kiosk=1&lite=1", { clock: false });
  await k.page.waitForSelector(".fs-start, .fs-play, button", { timeout: 60000 });
  await settle(k.page, 2500);
  await k.page.screenshot({ path: `${OUT}/kiosk_lite_start_${tag}.png` });
  await startDay(k.page);
  await settle(k.page, 1500);
  await k.page.screenshot({ path: `${OUT}/kiosk_lite_game_${tag}.png` });
  out.kioskPlaces = await k.page.$$eval(".fs-places > *, .fs-label", (l) => l.filter((x) => x.offsetParent).map((x) => { const r = x.getBoundingClientRect(); return `${x.textContent} @${Math.round(r.x)},${Math.round(r.y)}`; }));
  out.kioskErrors = k.errors;
  await k.browser.close();
}
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page);
for (const b of plan.slice(0, 5)) await build(page, b);
await waitResult(page);
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/lost_tide_${tag}.png` });
await page.click(".fs-go");
await page.waitForSelector(".fs-hud:not([hidden]) .fs-hud-action", { timeout: 60000 });
await settle(page, 1000);
out.mayaAfterTide = await page.textContent(".fm-maya-bubble");
await lookAt(page, plan[0], 220);
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/desilt_look_${tag}.png` });
for (const b of plan.slice(5, 15)) await build(page, b);
await waitResult(page);
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/lost_flood_${tag}.png` });
out.floodTitle = await page.textContent("#fs-result-title");
out.mayaFlood = await page.textContent(".fm-maya-bubble");
await page.click(".fs-go");
await page.waitForSelector(".fs-last", { timeout: 60000 });
await settle(page, 3000);
await page.screenshot({ path: `${OUT}/lost_last_${tag}.png` });
out.lastTitle = await page.textContent("#fs-last-title");
out.mayaLast = await page.textContent(".fm-maya-bubble");
out.bubble = await page.$eval(".fm-maya-bubble", (e) => { const r = e.getBoundingClientRect(); return { right: Math.round(window.innerWidth - r.right), bottom: Math.round(window.innerHeight - r.bottom) }; });
out.crowdOnFesta = await page.evaluate(() => window.__festa?.scene?.crowd ? window.__festa.scene.crowd.children.reduce((n, m) => Math.max(n, m.count ?? 0), 0) : -1);
console.log(JSON.stringify({ tag, ...out, errors }, null, 1));
await browser.close();
