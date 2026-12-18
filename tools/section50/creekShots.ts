/**
 * Section 50.1: St Inez creek as one element. Screenshots of the creek choked, hovered (the pointer over the channel),
 * its card (opened by a real mouse click on the channel), dredging and clean, and the checks behind them: the
 * outline's state, the cursor, and that a click on the clean creek opens nothing.
 *
 *   npx tsx tools/section50/creekShots.ts <base url> <WxH> <outdir>
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { qaUrl } from "../qaUrl";
import { letsPlay } from "../letsPlay";
import { axialToWorld } from "../../src/core/hex";

const [base = "http://localhost:5193/", size = "1366x768", out = "docs/qa/section50"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.addInitScript(() => localStorage.setItem("riptide-rising:quality", "medium"));
await page.goto(qaUrl(`${base}#/play/l01-first-rains`), { waitUntil: "domcontentloaded" });
await letsPlay(page);
await page.waitForFunction(() => !!(window as any).__panjimForTest && !document.querySelector(".getting-ready"), null, { timeout: 180000 });
await page.waitForTimeout(2500);
// Say what Maya says first, then tuck her line away so the creek is clear.
await page.evaluate(() => (window as any).__focusTileForTest(4, 13));
await page.waitForTimeout(2500);
const tag = `${W}x${H}`;
const shot = async (name: string): Promise<void> => {
  await page.screenshot({ path: path.join(out, `50_1_creek_${name}_${tag}.png`) });
  console.log("shot", name);
};
/** The screen point of a board point on the creek's water (between two bed tiles). */
const onCreek = async (a: { q: number; r: number }, b: { q: number; r: number }): Promise<{ x: number; y: number }> => {
  const pa = axialToWorld(a, 1);
  const pb = axialToWorld(b, 1);
  return page.evaluate(({ x, z }) => {
    const cam = (window as any).__cameraForTest;
    const v = cam.position.clone().set(x, 0.562, z).project(cam);
    return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  }, { x: (pa.x + pb.x) / 2, z: (pa.z + pb.z) / 2 });
};
const state = (): Promise<unknown> => page.evaluate(() => {
  const creek = (window as any).__creekForTest;
  return creek ? { ...creek.outlineState, cursor: (document.querySelector("canvas") as HTMLCanvasElement).style.cursor } : null;
});
await page.mouse.move(5, H / 2);
await page.waitForTimeout(600);
await shot("choked");
console.log("choked", JSON.stringify(await state()));
const point = await onCreek({ q: 5, r: 12 }, { q: 4, r: 13 });
await page.mouse.move(point.x, point.y);
await page.waitForTimeout(900);
await shot("hovered");
console.log("hovered", JSON.stringify(await state()));
await page.mouse.click(point.x, point.y);
await page.waitForTimeout(900);
const cardOpen = await page.locator(".dredge-card .dredge-act").isVisible();
console.log("card open on a channel click", cardOpen);
await shot("card");
await page.waitForTimeout(400);
await page.locator(".dredge-card .dredge-act").click();
await page.waitForTimeout(1700);
await shot("dredging_a");
await page.waitForTimeout(1200);
await shot("dredging_b");
console.log("dredging", JSON.stringify(await state()));
await page.waitForFunction(() => !(window as any).__panjimForTest.isBusy, null, { timeout: 60000 });
await page.waitForTimeout(2500);
await page.mouse.move(5, H / 2);
await page.waitForTimeout(400);
await shot("clean");
console.log("clean", JSON.stringify(await state()));
await page.mouse.move(point.x, point.y);
await page.waitForTimeout(600);
console.log("clean hovered", JSON.stringify(await state()));
await page.mouse.click(point.x, point.y);
await page.waitForTimeout(700);
console.log("card on clean click", await page.locator(".build-popover:visible").count());
console.log("errors", errors.length, errors.slice(0, 5));
await browser.close();
