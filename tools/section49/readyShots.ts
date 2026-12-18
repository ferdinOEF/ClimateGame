/**
 * Section 49.1: pictures of "Getting Panjim ready" (the board reached before its shaders are compiled: the compile is
 * slowed down for the picture) and of ☰ after Auto went to Low by itself. Usage: tsx tools/section49/readyShots.ts [url]
 */
import fs from "node:fs";
import { chromium } from "playwright";
import { letsPlay } from "../letsPlay";

const base = process.argv[2] ?? "http://localhost:4173/";
const out = "docs/qa/section49";
const browser = await chromium.launch({ executablePath: fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [w, h] of [[1366, 768], [1920, 1080]] as const) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && errors.push(m.text()));
  // Each program link held 60 ms, so the compile is still running when the board is reached.
  await page.addInitScript(() => {
    for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
      const lp = C.prototype.linkProgram;
      C.prototype.linkProgram = function (p: WebGLProgram) {
        const until = performance.now() + 60;
        while (performance.now() < until) { /* held */ }
        lp.call(this, p);
      };
    }
  });
  await page.goto(`${base}?qa=1&tag=FestTesters&noname=1&noguide=1`);
  await page.locator(".menu-actions button").first().click();
  await letsPlay(page);
  await page.waitForSelector(".getting-ready", { timeout: 20000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/49_1_getting_ready_${w}x${h}.png` });
  await page.waitForSelector(".getting-ready", { state: "detached", timeout: 120000 });
  // Auto's first look runs on the board (software GL here is slow, so it goes to Low); open ☰.
  await page.waitForFunction(() => ((window as any).__telemetry ?? []).some((e: { name: string }) => e.name === "quality_auto"), null, { timeout: 60000 });
  await page.locator(".hud-panel-settings .hud-panel-button").first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/49_1_menu_quality_note_${w}x${h}.png` });
  console.log(w, h, "errors", errors);
  await page.close();
}
await browser.close();
