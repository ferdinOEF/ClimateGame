/**
 * Section 51.2: the top of the map (the north bank of the Mandovi), framed the same way each time, for a before and
 * after look.
 *
 *   npx tsx tools/section51/northBankShot.ts <url> <WxH> <out.png>
 */
import { chromium } from "playwright";
import { letsPlay } from "../letsPlay";

const [url = "http://localhost:4173/", size = "1920x1080", out = "docs/qa/section51/north_bank.png"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text()); });
await page.goto(`${url}?qa=1&tag=FestTesters&noname=1&noguide=1#/play/l01-first-rains`);
await letsPlay(page);
await page.waitForFunction(() => !!(window as any).__panjimForTest && !document.querySelector(".getting-ready:not(.is-done)"), null, { timeout: 180000 });
await page.waitForTimeout(1500);
// The top of the map: Reis Magos and Betim across the Mandovi from Campal.
await page.evaluate(`window.__focusTileForTest(10, 4); window.__zoomForTest.zoomBy && window.__zoomForTest.zoomBy(1.6)`);
await page.waitForTimeout(3000);
await page.screenshot({ path: out });
// A click on a north bank tile (Reis Magos, 2,5) opens nothing; one on Campal's shore (7,8) opens the build menu.
const opened = async (q: number, r: number): Promise<boolean> => {
  await page.evaluate(`window.__openTileForTest(${q}, ${r})`);
  await page.waitForTimeout(600);
  const shown = await page.evaluate(`!!document.querySelector(".build-popover") && getComputedStyle(document.querySelector(".build-popover")).display !== "none" && document.querySelector(".build-popover").offsetParent !== null`) as boolean;
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  return shown;
};
const bank = await opened(2, 5);
const campal = await opened(7, 8);
console.log(out, JSON.stringify({ northBankClickOpens: bank, campalClickOpens: campal }), "errors", errors.length, errors.slice(0, 2).join(" | "));
await browser.close();
