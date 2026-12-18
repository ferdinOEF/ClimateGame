/**
 * Section 51.1: the way in, measured. From the main screen: Play Panjim, the name card's Play, How to play's "Let's
 * play", on to the playable board ("Getting Panjim ready" gone), then 10 s on the board; back to the main screen and
 * again, `rounds` times. Records every long task (PerformanceObserver) from the click, when "Getting Panjim ready"
 * first painted after the click, when the top 10 fetch (/api/board) went out, the WebGL contexts made, the quality
 * the game is on, and the frame times on the board.
 *
 *   npx tsx tools/section51/wayIn.ts <url> <WxH> <rounds> <out.json>
 */
import fs from "node:fs";
import { chromium } from "playwright";
import { letsPlay } from "../letsPlay";

const [url = "http://localhost:4173/", size = "1366x768", roundsArg = "3", out = ""] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const rounds = Number(roundsArg);

const INIT = `
(() => {
  window.__way = { long: [], contexts: 0, frames: [], readyPaint: null };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__way.long.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) });
    }).observe({ type: "longtask", buffered: true });
  } catch {}
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    const had = this.__ctx;
    const c = gc.call(this, kind, ...rest);
    if (c && !had && /webgl/.test(kind)) { window.__way.contexts++; this.__ctx = true; }
    return c;
  };
  const tick = (t) => {
    window.__way.frames.push(t);
    if (window.__way.readyPaint === null && document.querySelector(".getting-ready")) window.__way.readyPaint = t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();`;

const exe = fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined;
const browser = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width, height } });
const errors: string[] = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
let boardAt: number | null = null;
page.on("request", (r) => { if (r.url().includes("/api/board") && boardAt === null) boardAt = Date.now(); });
await page.addInitScript(INIT);
const sep = url.includes("?") ? "&" : "?";
await page.goto(`${url}${sep}qa=1&tag=FestTesters&noguide=1`);
const renderer = await page.evaluate(() => {
  const c = document.createElement("canvas").getContext("webgl2");
  const ext = c?.getExtension("WEBGL_debug_renderer_info");
  return ext ? String(c!.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
});
const rows: Record<string, unknown>[] = [];
for (let round = 1; round <= rounds; round++) {
  await page.waitForSelector(".menu-actions button", { timeout: 60000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => { const w = (window as any).__way; w.long = []; w.frames = []; w.readyPaint = null; w.clickAt = performance.now(); });
  boardAt = null;
  const t0 = Date.now();
  await page.locator(".menu-actions button").first().click();
  await page.waitForSelector(".name-card-skip", { timeout: 120000 });
  const nameCardMs = Date.now() - t0;
  await page.locator(".name-card-skip").click();
  await letsPlay(page);
  await page.waitForFunction(() => !!(window as any).__panjimForTest && !document.querySelector(".getting-ready:not(.is-done)"), null, { timeout: 180000 });
  const playableMs = Date.now() - t0;
  await page.evaluate(() => { (window as any).__way.boardFrom = performance.now(); });
  await page.waitForTimeout(10000);
  const r = (await page.evaluate(`(() => {
    const w = window.__way;
    const from = w.boardFrom;
    const f = w.frames.filter((t) => t >= from);
    const gaps = f.slice(1).map((v, i) => v - f[i]).sort((a, b) => a - b);
    const p = (q) => (gaps.length ? Math.round(gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * q))]) : 0);
    const longAfterClick = (w.long).filter((l) => l.at >= w.clickAt);
    const pj = window.__panjimForTest;
    return {
      longest: Math.max(0, ...longAfterClick.map((l) => l.ms)),
      longTasks: longAfterClick.map((l) => ({ at: Math.round(l.at - w.clickAt), ms: l.ms })),
      readyPaintMs: w.readyPaint === null ? null : Math.round(w.readyPaint - w.clickAt),
      contexts: w.contexts,
      liveCanvases: document.querySelectorAll("canvas").length,
      quality: pj?.quality ?? null,
      boardMeanMs: gaps.length ? +(gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(1) : 0,
      boardP50Ms: p(0.5),
      boardP95Ms: p(0.95),
      boardWorstMs: p(1)
    };
  })()`)) as Record<string, unknown>;
  rows.push({ round, nameCardMs, playableMs, boardFetchMs: boardAt === null ? null : boardAt - t0, ...r });
  console.log(JSON.stringify(rows[rows.length - 1]));
  await page.goBack();
  await page.waitForTimeout(1000);
}
console.log("renderer", renderer, "errors", errors.length, errors.slice(0, 3));
if (out) fs.writeFileSync(out, JSON.stringify({ url, size, renderer, rows, errors }, null, 1));
await browser.close();
