/** Section 51.3: every canvas on the board's page, its context kind and where it sits. npx tsx tools/section51/canvases.ts <url> */
import { chromium } from "playwright";
import { letsPlay } from "../letsPlay";
const [url = "http://localhost:4173/"] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
await page.addInitScript(`(() => { const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...r) { const c = gc.call(this, k, ...r); if (c) this.dataset.ctx = k; return c; }; })();`);
await page.goto(`${url}?qa=1&tag=FestTesters&noname=1&noguide=1#/play/l01-first-rains`);
await letsPlay(page);
await page.waitForFunction(() => !!(window as any).__panjimForTest && !document.querySelector(".getting-ready:not(.is-done)"), null, { timeout: 180000 });
console.log(await page.evaluate(`JSON.stringify([...document.querySelectorAll("canvas")].map((c) => ({ ctx: c.dataset.ctx ?? "none", w: c.width, h: c.height, cls: c.className, parent: c.parentElement?.className })))`));
await browser.close();
