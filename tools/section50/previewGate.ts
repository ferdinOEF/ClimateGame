/**
 * Section 50.4: the gate on a deployment, by real clicks from the main screen. Play Panjim, the name card's Play, How to
 * play's "Let's play", the guided start by its own clicks (the glowing tile, its card, twice), two builds by a click on
 * the tile and on the card (the best plan's mangrove at 16,17 and khazan at 8,18), then the dredge in 2030 by a click on
 * the creek and on the card's "Dredge and clean", and the 2030 cyclone with its result cards pressed through. Then three times: ☰,
 * Leave Panjim, Leave, the main screen, and back in by Play Panjim to a fresh board. Every console error is counted.
 *
 *   npx tsx tools/section50/previewGate.ts <base url> <WxH> <outdir>
 */
import fs from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";
import { letsPlay } from "../letsPlay";
import { axialToWorld } from "../../src/core/hex";

const [base = "http://localhost:5193/", size = "1366x768", out = "docs/qa/section50/preview"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
fs.mkdirSync(out, { recursive: true });
const checks: { ok: boolean; what: string }[] = [];
const check = (ok: boolean, what: string): void => {
  checks.push({ ok, what });
  console.log(ok ? "PASS" : "FAIL", what);
};
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
const shot = (name: string): Promise<Buffer> => page.screenshot({ path: path.join(out, `${W}_${name}.png`) });
const js = <T>(fn: string): Promise<T> => page.evaluate(fn) as Promise<T>;

/** Main screen → Play Panjim → the name card's Play → How to play's "Let's play" → a fresh board, ready. */
async function enter(round: number): Promise<void> {
  await page.waitForSelector(".menu-actions button", { timeout: 120000 });
  const label = (await page.locator(".menu-actions button:visible").allTextContents()).map((t) => t.trim());
  check(label.length === 1 && label[0] === "Play Panjim", `round ${round}: the main screen shows only Play Panjim (${JSON.stringify(label)})`);
  await page.locator(".menu-actions button", { hasText: "Play Panjim" }).first().click();
  await page.waitForSelector(".name-card-skip", { timeout: 60000 });
  await page.locator(".name-card-skip").click();
  await letsPlay(page);
  await page.waitForFunction(() => {
    const p = (window as any).__panjimForTest;
    return !!p && !document.querySelector(".getting-ready:not([hidden])") && p.run.buildLog.length === 0 && p.run.year === 2026;
  }, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  check(true, `round ${round}: on a fresh board in 2026`);
}

/** Leaves by ☰ → Leave Panjim → Leave, to the main screen. */
async function leave(round: number): Promise<void> {
  await page.locator(".hud-panel-settings .hud-panel-button").click();
  await page.waitForTimeout(400);
  await page.locator(".hud-menu-leave").click();
  await page.waitForSelector(".leave-confirm-leave", { state: "visible", timeout: 10000 });
  await page.locator(".leave-confirm-leave").click();
  await page.waitForSelector(".menu-actions button", { timeout: 60000 });
  check(true, `round ${round}: ☰, Leave Panjim, Leave: back on the main screen`);
}

/** A board point's place on screen. */
async function screenOf(x: number, z: number, y = 0.6): Promise<{ x: number; y: number }> {
  return page.evaluate(({ x, y, z }) => {
    const cam = (window as any).__cameraForTest;
    const v = cam.position.clone().set(x, y, z).project(cam);
    return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  }, { x, y, z });
}

async function idle(): Promise<void> {
  await page.waitForFunction(() => !(window as any).__panjimForTest.isBusy, null, { timeout: 120000 });
  await page.waitForTimeout(800);
}

/** Result cards: presses the way forward until none is open and no storm plays. */
async function throughStorm(): Promise<number> {
  let cards = 0;
  for (let i = 0; i < 900; i++) {
    await page.waitForTimeout(200);
    const s = await js<{ busy: boolean; card: boolean; playing: boolean }>(`(() => ({ busy: !!window.__panjimForTest?.isBusy, playing: !!window.__stormForTest?.playing(), card: [...document.querySelectorAll(".result-card")].some((e) => e.offsetParent !== null) }))()`);
    if (s.card) {
      if (cards === 0) { await page.waitForTimeout(600); await shot("result_card"); }
      cards++;
      await page.evaluate(() => {
        const buttons = [...document.querySelectorAll<HTMLButtonElement>(".result-card button")].filter((b) => b.offsetParent !== null);
        const pick = buttons.find((b) => b.classList.contains("result-nudge-anyway"))
          ?? buttons.find((b) => /^Next/.test(b.textContent?.trim() ?? ""))
          ?? buttons.filter((b) => !/Try again|What protected|result-detail-link/.test(`${b.textContent} ${b.className}`)).pop();
        pick?.click();
      });
      await page.waitForTimeout(700);
      continue;
    }
    if (cards > 0 && !s.busy && !s.playing) return cards;
  }
  return cards;
}

/** A build by a click on the tile and a click on its card. */
async function buildByClick(q: number, r: number, el: string): Promise<boolean> {
  await page.evaluate(([q, r]) => (window as any).__focusTileForTest(q, r), [q, r]);
  await page.waitForTimeout(1800);
  const w = axialToWorld({ q, r }, 1);
  const p = await screenOf(w.x, w.z);
  await page.mouse.click(p.x, p.y);
  await page.waitForSelector(`.build-popover .build-card[data-element="${el}"]`, { state: "visible", timeout: 10000 });
  await page.locator(`.build-popover .build-card[data-element="${el}"]`).click();
  await idle();
  return js<boolean>(`window.__panjimForTest.run.state.elements.get("${q},${r}")?.elementId === "${el}"`);
}

const url = `${base}${base.includes("?") ? "&" : "?"}qa=1&tag=FestTesters#/`;
await page.goto(url, { waitUntil: "domcontentloaded" });
await enter(1);

// The guided start by its own clicks.
await page.waitForFunction(`window.__guideForTest && window.__guideForTest.step() === "1"`, null, { timeout: 60000 });
await page.waitForTimeout(2500);
await shot("guide_step1");
const ringAt = (): Promise<{ x: number; y: number }> => js(`(() => { const r = document.querySelector(".guide-ring").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
for (const [step, card, next] of [["1", "dune", "2"], ["2", "sandy_vegetation", "3"]] as const) {
  if (step === "2") await page.waitForTimeout(5000);
  const ring = await ringAt();
  await page.mouse.click(ring.x, ring.y);
  await page.waitForFunction(`window.__guideForTest.step() === "${step}b"`, null, { timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.click(`.build-popover .build-card[data-element="${card}"]`);
  await page.waitForFunction(`window.__guideForTest.step() === "${next}"`, null, { timeout: 60000 });
}
await page.waitForTimeout(3000);
await page.locator(".maya-dismiss:visible").click().catch(() => {});
await page.waitForFunction(`window.__guideForTest.step() === "none"`, null, { timeout: 30000 }).catch(() => {});
const guided = await js<string[]>(`window.__panjimForTest.run.buildLog.map((b) => b.element + "@" + b.tile.q + "," + b.tile.r)`);
check(guided.length === 2, `the guided start by its own clicks built two things (${guided.join(" ")})`);
await shot("guide_done");

// Two builds by clicks.
check(await buildByClick(16, 17, "mangrove"), "a mangrove at 16,17 by a click on the tile and on its card");
check(await buildByClick(8, 18, "khazan"), "a khazan at 8,18 by a click on the tile and on its card");
await shot("two_builds");

// The dredge by a click on the creek.
await page.evaluate(() => (window as any).__focusTileForTest(4, 13));
await page.waitForTimeout(2500);
const a = axialToWorld({ q: 5, r: 12 }, 1);
const b = axialToWorld({ q: 4, r: 13 }, 1);
const creekAt = await screenOf((a.x + b.x) / 2, (a.z + b.z) / 2, 0.562);
await page.mouse.move(creekAt.x, creekAt.y);
await page.waitForTimeout(800);
const hovered = await js<{ hovered: boolean } | null>(`window.__creekForTest && window.__creekForTest.outlineState`);
check(!!hovered?.hovered, "the pointer over the creek brightens its outline");
await page.mouse.click(creekAt.x, creekAt.y);
await page.waitForSelector(".dredge-card .dredge-act", { state: "visible", timeout: 10000 });
await shot("dredge_card");
await page.locator(".dredge-card .dredge-act").click();
await page.waitForTimeout(2500);
await shot("dredging");
await page.waitForFunction(() => (window as any).__panjimForTest.run.state.creek.clean === true, null, { timeout: 60000 });
check(true, "the creek is dredged by a click on it and on the card");
// The dredge was 2030's action: the cyclone plays, and its result cards are pressed through.
const cards = await throughStorm();
check(cards > 0, `the 2030 cyclone played and its ${cards} result card(s) were pressed through`);
await page.waitForTimeout(2500);
await page.evaluate(() => (window as any).__focusTileForTest(4, 13));
await page.waitForTimeout(2500);
await shot("clean");
const clean = await js<{ visible: boolean } | null>(`window.__creekForTest && window.__creekForTest.outlineState`);
check(clean?.visible === false, "after the dredge the creek's outline is gone");

for (let round = 2; round <= 4; round++) {
  await leave(round - 1);
  if (round === 2) await shot("main_screen");
  await enter(round);
  // The guided start comes again on a new run: its own "Skip the help".
  const step = await js<string>(`window.__guideForTest ? window.__guideForTest.step() : "none"`);
  if (step !== "none") {
    await page.locator(".maya-skip:visible").first().click().catch(() => {});
    await page.waitForTimeout(800);
    await page.locator(".maya-dismiss:visible").first().click().catch(() => {});
  }
}
await shot("back_in_third_time");
check(errors.length === 0, `zero console errors (${errors.length})`);
fs.writeFileSync(path.join(out, `gate_${W}.json`), JSON.stringify({ base, size, checks, errors }, null, 1));
console.log("errors", errors);
await browser.close();
process.exit(checks.every((c) => c.ok) ? 0 : 1);
