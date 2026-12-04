/**
 * Section 43.6 QA: a desilt during its 5 s (the excavator and the silt heap), then the clear water with fish after.
 * Real clicks; the clock is frozen and stepped so SwiftShader's slow frames still show each moment.
 *
 *   BASE=http://localhost:5199 W=1366 H=768 node tools/festa/qa/desilt.mjs
 */
import { open, startDay, lookAt, tileOnScreen, freeze, step, settle } from "./lib.mjs";

const W = Number(process.env.W ?? 1366);
const H = Number(process.env.H ?? 768);
const TILE = Number(process.env.TILE ?? 1057);
const out = (n) => `docs/qa/section43/${n}_${W}.png`;
const { browser, page, errors } = await open({ width: W, height: H }, process.env.Q ?? "");
await startDay(page);
await lookAt(page, TILE, 130);
const p = await tileOnScreen(page, TILE);
await page.mouse.move(p.x, p.y);
await settle(page, 200);
await page.mouse.click(p.x, p.y);
await page.waitForSelector('.fs-build .fs-do[data-kind="desilt"]');
await freeze(page);
await page.click('.fs-build .fs-do[data-kind="desilt"]');
await step(page, 1300);
await page.screenshot({ path: out("desilt_t1300") });
await step(page, 1500);
await page.screenshot({ path: out("desilt_t2800") });
await step(page, 1800);
await page.screenshot({ path: out("desilt_t4600") });
await step(page, 3000);
await page.screenshot({ path: out("desilt_after") });
for (let i = 0; i < 8; i++) await step(page, 900);
await page.screenshot({ path: out("desilt_after_fish") });
console.log(JSON.stringify({ errors }));
await browser.close();
