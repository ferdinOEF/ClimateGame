/**
 * Section 49.1: the way into the game, timed. Opens the main screen, presses Play Panjim, the name card's Play,
 * How to play's "Let's Play!", waits on the board, goes back to the main screen, and does it again `rounds` times.
 * Records every long task (PerformanceObserver), every shader compile and program link (a wrapped WebGL context) and
 * the frame times on the board. Usage: tsx tools/section49/freezeTrace.ts [url] [width] [height] [rounds] [gpu]
 * gpu=1 launches Chromium with its GPU flags (a real GPU only where the machine has one).
 */
import fs from "node:fs";
import { chromium } from "playwright";
import { letsPlay } from "../letsPlay";

const url = process.argv[2] ?? "http://localhost:4173/";
const width = Number(process.argv[3] ?? 1366);
const height = Number(process.argv[4] ?? 768);
const rounds = Number(process.argv[5] ?? 5);
const gpu = process.argv[6] === "1";

const INIT = `
(() => {
  window.__trace = { long: [], shaders: 0, links: 0, linkMs: 0, compileMs: 0, frames: [] };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__trace.long.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) });
    }).observe({ type: "longtask", buffered: true });
  } catch {}
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue;
    const p = C.prototype;
    const cs = p.compileShader, lp = p.linkProgram, gpp = p.getProgramParameter;
    p.compileShader = function (s) { const t = performance.now(); cs.call(this, s); window.__trace.shaders++; window.__trace.compileMs += performance.now() - t; };
    p.linkProgram = function (pr) { const t = performance.now(); lp.call(this, pr); window.__trace.links++; window.__trace.linkMs += performance.now() - t; };
    p.getProgramParameter = function (pr, n) { const t = performance.now(); const v = gpp.call(this, pr, n); window.__trace.linkMs += performance.now() - t; return v; };
  }
  window.__trace.stats = [];
  let prev = null;
  const tick = (t) => {
    window.__trace.frames.push(t);
    const fs = window.__frameStatsForTest;
    if (fs) {
      if (prev && fs.frames !== prev.frames && window.__trace.stats.length < 6) window.__trace.stats.push({ at: Math.round(t), update: Math.round(fs.updateMs - prev.updateMs), render: Math.round(fs.renderMs - prev.renderMs), calls: fs.calls });
      prev = { frames: fs.frames, updateMs: fs.updateMs, renderMs: fs.renderMs };
    } else prev = null;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();`;

function addQa(u: string): string {
  const at = u.indexOf("#");
  const base = at < 0 ? u : u.slice(0, at);
  return `${base}${base.includes("?") ? "&" : "?"}qa=1&tag=FestTesters&noguide=1`;
}

async function main(): Promise<void> {
  const args = gpu ? ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=default"] : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
  const exe = process.env.CHROME_PATH ?? (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
  const browser = await chromium.launch({ executablePath: exe, args });
  const page = await browser.newPage({ viewport: { width, height } });
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(INIT);
  await page.goto(addQa(url));
  const renderer = await page.evaluate(() => {
    const c = document.createElement("canvas").getContext("webgl2");
    const ext = c?.getExtension("WEBGL_debug_renderer_info");
    return ext ? String(c!.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
  });
  console.log(`renderer: ${renderer}  ${width}x${height}`);
  const rows: string[] = [];
  for (let round = 1; round <= rounds; round++) {
    await page.waitForSelector(".menu-actions button", { timeout: 60000 });
    await page.evaluate(() => { const t = (window as any).__trace; t.long = []; t.stats = []; t.shaders = 0; t.links = 0; t.linkMs = 0; t.compileMs = 0; t.frames = []; });
    const t0 = Date.now();
    await page.evaluate(() => { (window as any).__clickAt = performance.now(); });
    await page.locator(".menu-actions button").first().click();
    // The name card: type a name if asked, then its Play.
    await page.waitForSelector(".name-card-skip", { timeout: 60000 });
    await page.locator(".name-card-skip").click();
    await letsPlay(page);
    // On the board: four seconds.
    await page.waitForTimeout(4000);
    const enterMs = Date.now() - t0;
    const t = await page.evaluate(() => {
      const tr = (window as any).__trace;
      const f: number[] = tr.frames;
      const gaps = f.slice(1).map((v, i) => v - f[i]);
      const last = gaps.slice(-120).sort((a, b) => a - b);
      return {
        long: tr.long as { at: number; ms: number }[],
        shaders: tr.shaders, links: tr.links, linkMs: Math.round(tr.linkMs), compileMs: Math.round(tr.compileMs),
        worstGap: Math.round(Math.max(0, ...gaps)),
        mean: last.length ? +(last.reduce((a, b) => a + b, 0) / last.length).toFixed(1) : 0,
        p95: last.length ? Math.round(last[Math.floor(last.length * 0.95)]) : 0,
        programs: ((window as any).__programsForTest?.() ?? -1) as number,
        ready: (((window as any).__telemetry ?? []) as { name: string; data: { ms?: number } }[]).filter((e) => e.name === "board_ready").map((e) => e.data.ms),
        quality: (((window as any).__telemetry ?? []) as { name: string; data: unknown }[]).filter((e) => e.name === "quality_auto").map((e) => e.data),
        clickAt: (window as any).__clickAt as number,
        stats: tr.stats
      };
    });
    const longest = Math.max(0, ...t.long.map((l) => l.ms));
    rows.push(`| ${round} | ${longest} | ${t.long.length} | ${t.worstGap} | ${t.shaders} | ${t.links} | ${t.compileMs + t.linkMs} | ${t.programs} | ${t.mean} | ${t.p95} | ${enterMs} |`);
    console.log(rows[rows.length - 1], "ready", t.ready, "quality", JSON.stringify(t.quality), "first frames", JSON.stringify(t.stats), "long after click", JSON.stringify(t.long.map((l) => ({ at: l.at - Math.round(t.clickAt), ms: l.ms })).slice(0, 8)));
    // Back to the main screen.
    await page.goBack();
    await page.waitForTimeout(800);
  }
  console.log("| Round | Longest task ms | Long tasks | Worst frame gap ms | Shaders compiled | Programs linked | Compile+link ms | Live programs | Board mean ms | Board p95 ms | Click to 4 s on board ms |");
  console.log("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of rows) console.log(r);
  console.log(`console errors: ${errors.length}`, errors.slice(0, 5));
  await browser.close();
}
void main();
