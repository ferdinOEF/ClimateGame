/** Section 49.1: a CPU profile of the click on "Let's Play!" to four seconds on the board; prints the heaviest functions (self time). */
import fs from "node:fs";
import { chromium } from "playwright";
import { letsPlay } from "../letsPlay";

const url = process.argv[2] ?? "http://localhost:4173/?qa=1&tag=FestTesters&noguide=1";
const browser = await chromium.launch({ executablePath: fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await page.goto(url);
await page.waitForSelector(".menu-actions button");
const cdp = await page.context().newCDPSession(page);
await cdp.send("Profiler.enable");
await cdp.send("Profiler.setSamplingInterval", { interval: 500 });
await cdp.send("Profiler.start");
await page.locator(".menu-actions button").first().click();
await page.waitForSelector(".name-card-skip");
await page.locator(".name-card-skip").click();
await letsPlay(page);
await page.waitForTimeout(3000);
const { profile } = (await cdp.send("Profiler.stop")) as { profile: { nodes: { id: number; callFrame: { functionName: string; url: string; lineNumber: number }; children?: number[] }[]; samples: number[]; timeDeltas: number[] } };
const self = new Map<number, number>();
profile.samples.forEach((id, i) => self.set(id, (self.get(id) ?? 0) + (profile.timeDeltas[i] ?? 0) / 1000));
const byFn = new Map<string, number>();
for (const n of profile.nodes) {
  const ms = self.get(n.id) ?? 0;
  const key = `${n.callFrame.functionName || "(anon)"} ${n.callFrame.url.split("/").pop()}:${n.callFrame.lineNumber}`;
  byFn.set(key, (byFn.get(key) ?? 0) + ms);
}
for (const [k, v] of [...byFn].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(v.toFixed(0).padStart(6), k);
await browser.close();
