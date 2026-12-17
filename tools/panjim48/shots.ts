/**
 * Section 48: screenshots of the reworked Panjim board for the QA report.
 *
 *   npx tsx tools/panjim48/shots.ts <outdir> <steps.json> [WxH] [baseUrl]
 *
 * Opens Play Panjim with the test hooks (`?qa=1`, no name card, no guided start), presses through How to play, waits
 * for the board, then runs the steps: { do: "wait", ms }, { do: "js", code }, { do: "click", sel },
 * { do: "shot", name }, { do: "frames", name, ms } (frame times over ms). Console errors are printed and counted.
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { qaUrl } from "../qaUrl";
import { letsPlay } from "../letsPlay";

type Step = { do: string; ms?: number; code?: string; sel?: string; name?: string; quality?: string };

const [out, stepsFile, size = "1920x1080", base = "http://localhost:5193/", extra = ""] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
fs.mkdirSync(out, { recursive: true });
const steps = JSON.parse(fs.readFileSync(stepsFile, "utf8")) as Step[];
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
let errors = 0;
page.on("pageerror", (e) => {
  errors++;
  console.log("pageerror", String(e).slice(0, 300));
});
page.on("console", (m) => {
  if (m.type() === "error") {
    errors++;
    console.log("console.error", m.text().slice(0, 300));
  }
});
// QUALITY=low|medium|high pins the graphics quality (Auto drops to Low in a software renderer).
if (process.env.QUALITY) await page.addInitScript((q) => localStorage.setItem("riptide-rising:quality", q), process.env.QUALITY);
const url = qaUrl(`${base}${extra ? (base.includes("?") ? "&" : "?") + extra : ""}#/play/l01-first-rains`);
await page.goto(url, { waitUntil: "domcontentloaded" });
// NOPLAY=1 stays on How to play (its shots), else "Let's play" is pressed.
if (process.env.NOPLAY) await page.waitForSelector(".brief-cta", { state: "visible", timeout: 120000 });
else await letsPlay(page);
await page.waitForTimeout(3000);
for (const s of steps) {
  if (s.do === "wait") await page.waitForTimeout(s.ms ?? 1000);
  else if (s.do === "js") console.log("js:", String(JSON.stringify(await page.evaluate(s.code!))).slice(0, 600));
  else if (s.do === "click") await page.locator(s.sel!).first().click();
  else if (s.do === "shot") {
    await page.screenshot({ path: path.join(out, `${s.name}.png`) });
    console.log("shot", s.name);
  } else if (s.do === "frames") {
    const result = await page.evaluate(async (ms) => {
      const times: number[] = [];
      let last = performance.now();
      const end = last + ms;
      await new Promise<void>((resolve) => {
        const tick = (now: number): void => {
          times.push(now - last);
          last = now;
          if (now < end) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
      times.sort((a, b) => a - b);
      const mean = times.reduce((a, b) => a + b, 0) / times.length;
      return { frames: times.length, meanMs: +mean.toFixed(1), p50: +times[Math.floor(times.length / 2)].toFixed(1), p95: +times[Math.floor(times.length * 0.95)].toFixed(1) };
    }, s.ms ?? 5000);
    console.log("frames", s.name, JSON.stringify(result));
  }
}
console.log("errors", errors);
await browser.close();
