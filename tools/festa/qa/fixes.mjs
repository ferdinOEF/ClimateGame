/**
 * Section 43.9: the main screen at a size (every label on screen, one smooth sky), the load bar on first load, an
 * empty name playing, and the HUD during the first flood (that flood's numbers) and after the last (no boxes).
 */
import { chromium } from "playwright";
import { BASE, open, build, settle, waitResult, freeze, step, thaw } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section43";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${size.width}x${size.height}`;
const out = {};

// the load bar: a fresh page, screenshots while it loads
{
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: size });
  await page.route("**/api/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"offline":true}' }));
  await page.goto(`${BASE}/#/festa?lite=1`);
  await page.waitForSelector(".fs-load-bar");
  const seen = [];
  for (let i = 0; i < 40; i++) {
    const v = await page.evaluate(() => document.querySelector(".fs-load-bar")?.getAttribute("aria-valuenow") ?? "gone");
    seen.push(v);
    if (v !== "gone" && Number(v) > 30 && !out.shot) {
      await page.screenshot({ path: `${OUT}/loading_${tag}.png` });
      out.shot = v;
    }
    if (v === "gone") break;
    await page.waitForTimeout(250);
  }
  out.loadBar = [...new Set(seen)].join(",");
  await browser.close();
}

const { browser, page, errors, loadMs } = await open(size, "lite=1", { clock: false });
out.loadMs = loadMs;
await settle(page, 1500);
await page.screenshot({ path: `${OUT}/main_${tag}.png` });
out.labels = await page.evaluate(() => {
  const r = document.querySelector(".festa").getBoundingClientRect();
  return [...document.querySelectorAll(".fs-label")].filter((l) => !l.hidden).map((l) => {
    const b = l.getBoundingClientRect();
    return { t: l.textContent, inside: b.left >= r.left && b.right <= r.right && b.top >= r.top && b.bottom <= r.bottom };
  });
});
// an empty name plays
await page.mouse.click(size.width / 2, size.height / 2);
await page.waitForSelector(".fs-start");
await page.click(".fs-play");
await page.waitForSelector(".fs-skip", { timeout: 30000 });
out.emptyNamePlays = true;
await page.click(".fs-skip");
await page.waitForSelector(".fs-hud:not([hidden])");
await settle(page, 800);
// Section 43.11: the place names during play
await page.screenshot({ path: `${OUT}/places_${tag}.png` });
out.places = await page.evaluate(() => [...document.querySelectorAll(".fs-places .fs-label")].map((l) => `${l.textContent}${l.hidden ? " (hidden)" : ""}`));
await page.clock.install();
const plan = await page.evaluate(() => window.__festa.day.board.tiles.map((t, i) => (t.action === "khazan" ? i : -1)).filter((i) => i >= 0).slice(0, 15));
for (let i = 0; i < 15; i++) {
  if (i === 4) await freeze(page);
  try {
    await build(page, plan[i]);
  } catch (e) {
    await page.screenshot({ path: `${OUT}/../fail_${tag}.png` });
    console.log(JSON.stringify(out), await page.evaluate(() => ({ s: window.__festa.screen, sel: window.__festa.selected })));
    throw e;
  }
  if (i === 4) {
    await step(page, 2500);
    await page.screenshot({ path: `${OUT}/hud_flood1_${tag}.png` });
    out.hudFlood1 = await page.textContent(".fs-hud");
    await thaw(page);
    await waitResult(page);
    // Section 43.10: after Next the first flood drains over about 1.5 s
    await freeze(page);
    await page.click(".fs-go");
    await step(page, 700);
    await page.screenshot({ path: `${OUT}/drain_mid_${tag}.png` });
    out.drainScreen = await page.evaluate(() => !document.querySelector(".fs-hud").hidden);
    await step(page, 1200);
    out.afterDrainHud = await page.evaluate(() => !document.querySelector(".fs-hud").hidden);
    await thaw(page);
    await settle(page, 800);
    out.afterDrain = await page.evaluate(() => ({ s: window.__festa.screen, mesh: !!window.__festa.scene.floodMesh }));
  }
}
await waitResult(page);
out.hudAfterLast = await page.evaluate(() => ({ boxes: !!document.querySelector(".fs-hud .fs-hud-boxes"), text: document.querySelector(".fs-hud").textContent.replace(/\s+/g, " ") }));
await page.screenshot({ path: `${OUT}/hud_after_last_${tag}.png` });
out.errors = errors;
out.hudFlood1 = out.hudFlood1.replace(/\s+/g, " ");
console.log(JSON.stringify(out));
await browser.close();
