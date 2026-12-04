/**
 * Section 43.7 QA: frame times on the game view, full and ?lite=1. Draws every frame for 10 s (scene.spin) and reports
 * the mean frame interval and the mean renderer.render call. Software GL here, so only the before/after change means
 * anything. Also the first load time (page open to the title card).
 *
 *   BASE=http://localhost:5199 W=1920 H=1080 node tools/festa/qa/perf.mjs
 */
import { open, startDay } from "./lib.mjs";

const W = Number(process.env.W ?? 1920);
const H = Number(process.env.H ?? 1080);
const res = {};
for (const q of ["", "lite=1"]) {
  const { browser, page, errors, loadMs } = await open({ width: W, height: H }, q, { clock: false });
  await startDay(page);
  const r = await page.evaluate(
    () =>
      new Promise((done) => {
        const s = window.__festa.scene;
        const render = [];
        const at = [];
        s.onFrame = (ms) => {
          render.push(ms);
          at.push(performance.now());
        };
        s.spin(10000);
        setTimeout(() => {
          s.onFrame = null;
          const gaps = at.slice(1).map((t, i) => t - at[i]);
          const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
          done({ frames: render.length, interval: mean(gaps), render: mean(render), calls: s.renderer.info.render.calls, triangles: s.renderer.info.render.triangles });
        }, 10500);
      })
  );
  res[q || "full"] = { ...r, loadMs, errors: errors.length };
  await browser.close();
}
console.log(JSON.stringify(res, null, 1));
