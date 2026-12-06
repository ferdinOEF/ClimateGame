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
if (process.env.VIEW) await page.evaluate((v) => window.__festa.scene.view(v), process.env.VIEW);
await settle(page, Number(process.env.WAIT ?? 2500));
// WALKER=1: over a whole walk, does the stilt walker ever cover a playable tile's centre (screen box) in this view?
if (process.env.WALKER) {
  const r = await page.evaluate(() => {
    const a = window.__festa;
    const sc = a.scene;
    const show = sc.show;
    const rect = sc.renderer.domElement.getBoundingClientRect();
    const tiles = a.day.board.tiles.flatMap((t, i) => (t.playable ? [i] : []));
    let worst = 0;
    const hits = new Set();
    let box0 = null;
    for (let t = 0; t < 120; t += 0.5) {
      show.tick(t * 1000);
      sc.show.walker.updateMatrixWorld(true);
      const b = show.walkerBox(sc.camera, rect.width, rect.height);
      if (!box0) box0 = b;
      let n = 0;
      for (const i of tiles) {
        const p = sc.screenOf(i);
        if (p.x - rect.left > b.x0 && p.x - rect.left < b.x1 && p.y - rect.top > b.y0 && p.y - rect.top < b.y1) { n++; hits.add(i); }
      }
      worst = Math.max(worst, n);
    }
    return { worst, hits: [...hits], box0 };
  });
  console.log("walker", JSON.stringify(r));
}
if (process.env.CLICK) for (const sel of process.env.CLICK.split("|")) { await page.click(sel); await settle(page, 400); }
const name = `${OUT}/${process.env.TAG ?? screen.replace(":", "_")}_${size.width}x${size.height}.png`;
await page.screenshot({ path: name });
console.log(JSON.stringify({ name, info, errors }));
await browser.close();
