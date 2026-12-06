/**
 * Section 45 development check (not the QA's real clicks): opens the game, starts a day, sets the plan through the
 * app's QA hook (window.__festa) and opens one screen at once: SCREEN=last | result0 | result1 | build:<tile>.
 *   W=1366 H=768 PLAN=... SCREEN=last OUT=... node tools/festa/qa/jump45.mjs
 */
import { open, startDay, settle, lookAt } from "./lib.mjs";
const OUT = process.env.OUT ?? "/tmp";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const plan = (process.env.PLAN ?? "").split(",").filter(Boolean).map(Number);
const screen = process.env.SCREEN ?? "last";
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
await startDay(page, process.env.NAME ?? "QA Tester");
const info = await page.evaluate(
  ({ plan, screen }) => {
    const app = window.__festa;
    app.plan = plan;
    if (screen === "last") app.showLast();
    else if (screen.startsWith("result")) app.showResult(Number(screen.slice(6)));
    else if (screen.startsWith("build:")) app.openBuildCard(Number(screen.slice(6)));
    else if (screen === "play") {}
    return { screen: app.screen };
  },
  { plan, screen }
);
// BUILDS=a,b,c: real builds through the app (each as a click on its card's button would make it)
for (const b of (process.env.BUILDS ?? "").split(",").filter(Boolean).map(Number)) {
  await page.evaluate((b) => window.__festa.build(b), b);
  await settle(page, 1500);
  await page.evaluate(() => window.__festa.closeCard?.());
}
// LOOK=tile,distance: the camera on a tile, at once (lib's lookAt)
if (process.env.LOOK) {
  const [t, d] = process.env.LOOK.split(",").map(Number);
  await lookAt(page, t, d);
}
await settle(page, Number(process.env.WAIT ?? 2500));
if (process.env.CLICK) for (const sel of process.env.CLICK.split("|")) { await page.click(sel); await settle(page, 400); }
const name = `${OUT}/${process.env.TAG ?? screen.replace(":", "_")}_${size.width}x${size.height}.png`;
await page.screenshot({ path: name });
console.log(JSON.stringify({ name, info, errors }));
await browser.close();
