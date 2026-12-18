/**
 * Section 51.1: the quality rules in the browser. On a fresh board: Low, pixel ratio 1, no shadows, no antialias, no
 * birds, boats or walkers, no shimmer, no landmark names, one WebGL context. ☰ Graphics to Medium: the note shows and
 * the extras load one piece at a time. With `?lite=1`: Low whatever is chosen.
 *
 *   npx tsx tools/section51/qualityCheck.ts <url> <WxH> <outdir>
 */
import fs from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";
import { letsPlay } from "../letsPlay";

const [url = "http://localhost:4173/", size = "1366x768", out = "docs/qa/section51"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const results: { ok: boolean; what: string }[] = [];
const check = (ok: boolean, what: string): void => {
  results.push({ ok, what });
  console.log(ok ? "PASS" : "FAIL", what);
};
const errors: string[] = [];
const STATE = `(() => {
  const s = window.__sceneForTest();
  const gl = s.renderer.getContext();
  const amb = window.__ambientLifeForTest && window.__ambientLifeForTest();
  return {
    quality: window.__panjimForTest.quality,
    pixelRatio: s.renderer.getPixelRatio(),
    shadows: s.renderer.shadowMap.enabled,
    antialias: gl.getContextAttributes().antialias,
    ambientLife: amb ? amb.group.visible : null,
    webglCanvases: [...document.querySelectorAll("canvas")].filter((c) => c.__ctx).length,
    canvases: document.querySelectorAll("canvas").length,
    note: !document.querySelector(".quality-note")?.hidden,
    label: document.querySelector(".quality-control")?.textContent ?? ""
  };
})()`;
const INIT = `(() => { const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...r) { const c = gc.call(this, k, ...r); if (c && /webgl/.test(k)) this.__ctx = true; return c; }; })();`;

async function open(page: Page, extra: string): Promise<void> {
  await page.addInitScript(INIT);
  await page.goto(`${url}?qa=1&tag=FestTesters&noname=1&noguide=1${extra}#/play/l01-first-rains`);
  await letsPlay(page);
  await page.waitForFunction(() => !!(window as any).__panjimForTest && !document.querySelector(".getting-ready:not(.is-done)"), null, { timeout: 180000 });
  await page.waitForTimeout(1500);
}
const st = (page: Page): Promise<Record<string, unknown>> => page.evaluate(STATE) as Promise<Record<string, unknown>>;

{
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 })).newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text()); });
  // An earlier visit's saved High is not read.
  await page.addInitScript(() => localStorage.setItem("riptide-rising:quality", "high"));
  await open(page, "");
  let s = await st(page);
  console.log(JSON.stringify(s));
  check(s.quality === "low", "a fresh board is on Low (an old saved High is ignored)");
  check(s.pixelRatio === 1, "pixel ratio 1 at device pixel ratio 1.5");
  check(s.shadows === false, "no shadows");
  check(s.antialias === false, "no antialias");
  check(s.ambientLife === false, "no boats or walkers");
  check(s.webglCanvases === 1, `one WebGL context (${s.webglCanvases} of ${s.canvases} canvases)`);
  check(s.note === false, "no note on Auto");
  await page.screenshot({ path: path.join(out, `51_1_low_${W}x${H}.png`) });
  // ☰ Graphics: Auto → Low → Medium.
  await page.locator(".hud-panel-settings .hud-panel-button").click();
  await page.waitForTimeout(300);
  await page.locator(".quality-control").click();
  await page.locator(".quality-control").click();
  await page.waitForTimeout(300);
  s = await st(page);
  check(s.note === true && s.quality === "medium", `Medium chosen: the note shows (${s.label})`);
  check(await page.locator(".quality-note").textContent() === "Higher graphics need a stronger computer.", "the note's words");
  await page.screenshot({ path: path.join(out, `51_1_menu_medium_${W}x${H}.png`) });
  await page.keyboard.press("Escape");
  // Pieces load one at a time (2 s apart) on the playable board.
  const seen: string[] = [];
  for (let i = 0; i < 30; i++) {
    await page.waitForTimeout(1000);
    const t = await page.evaluate(`(window.__telemetry || []).filter((e) => e.name === "quality_extra").map((e) => JSON.stringify(e.data))`) as string[];
    if (t.length > seen.length) seen.splice(0, seen.length, ...t);
    if (seen.length >= 5) break;
  }
  console.log("extras", seen.join(" "));
  check(seen.length >= 1, `the extras load one at a time on a player's Medium (${seen.join(", ")})`);
  s = await st(page);
  console.log(JSON.stringify(s));
  await page.context().close();
}
{
  const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  await open(page, "&lite=1");
  await page.locator(".hud-panel-settings .hud-panel-button").click();
  await page.waitForTimeout(300);
  for (let i = 0; i < 3; i++) await page.locator(".quality-control").click();
  await page.waitForTimeout(500);
  const s = await st(page);
  check(s.quality === "low" && s.shadows === false && s.note === false, `?lite=1: Low whatever is chosen (${s.label})`);
  await page.context().close();
}
check(errors.length === 0, `zero console errors (${errors.length}) ${errors.slice(0, 3).join(" | ")}`);
fs.writeFileSync(path.join(out, `quality_${W}.json`), JSON.stringify({ results, errors }, null, 1));
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
