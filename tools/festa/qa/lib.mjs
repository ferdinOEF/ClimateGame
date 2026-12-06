/**
 * Section 43: a small Playwright helper for the Festa's QA screenshots. The game is played with real mouse clicks; the
 * page is read (where a tile is on screen, what the HUD says) but never driven through the app's own functions, except
 * the camera, which a test may point at a tile before clicking it (as a player would pan there).
 *
 *   BASE=http://localhost:5199 node tools/festa/qa/<script>.mjs
 */
import { chromium } from "playwright";

export const BASE = process.env.BASE ?? "http://localhost:5199";
export const WALL = 1 << 16;

export async function open(size, query = "lite=1", { clock = true } = {}) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  // No API under the dev server: the board answers offline, as the game expects. On a deployment (LIVE=1) the real
  // API answers.
  if (!process.env.LIVE) await page.route("**/api/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ offline: true }) }));
  if (clock) await page.clock.install();
  const t0 = Date.now();
  await page.goto(`${BASE}/#/festa?${query}`);
  await page.waitForSelector(".fs-title-card", { timeout: 180000 });
  const loadMs = Date.now() - t0;
  return { browser, page, errors, loadMs };
}

/** Waits `ms`, then (Section 45.7) until the camera has stopped gliding, so a click lands where it was aimed. */
export const settle = async (page, ms = 600) => {
  await page.waitForTimeout(ms);
  await page.waitForFunction(() => !window.__festa?.scene?.gliding, null, { timeout: 15000 }).catch(() => {});
};

/** Main screen, start card (no name), skip the tutorial: the game view. */
export async function startDay(page, name = null) {
  await page.mouse.click(page.viewportSize().width / 2, page.viewportSize().height / 2);
  await page.waitForSelector(".fs-start");
  if (name) {
    await page.fill("#fs-name", name);
    await page.click(".fs-play");
  } else await page.click(".fs-noname");
  await page.waitForSelector(".fs-skip");
  await page.click(".fs-skip");
  await page.waitForSelector(".fs-hud:not([hidden])");
  await settle(page, 800);
}

/** Where a tile is on screen (client px). */
export function tileOnScreen(page, tile) {
  return page.evaluate((t) => window.__festa.scene.screenOf(t), tile);
}

/** Points the camera at a tile (a player pans there), at `distance` metres. */
export async function lookAt(page, tile, distance = 420) {
  await page.evaluate(
    ([t, d]) => {
      const a = window.__festa;
      const tt = a.day.board.tiles[t];
      a.scene.lookAt(tt.x, tt.z, d);
    },
    [tile, distance]
  );
  await settle(page, 300);
}

/** Builds one build (a tile, or tile + WALL) by clicking its tile and then the card's button for that action. */
export async function build(page, code, { look = true } = {}) {
  const tile = code >= WALL ? code - WALL : code;
  const kind = await page.evaluate(([c, t]) => (c >= 65536 ? "wall" : window.__festa.day.board.tiles[t].action), [code, tile]);
  let p = await tileOnScreen(page, tile);
  const vp = page.viewportSize();
  const offscreen = p.x < 60 || p.y < 90 || p.x > vp.width - 60 || p.y > vp.height - 60;
  if (look || offscreen) {
    await lookAt(page, tile);
    p = await tileOnScreen(page, tile);
  }
  await page.mouse.move(p.x, p.y);
  await settle(page, 150);
  await page.mouse.click(p.x, p.y);
  await page.waitForSelector(`.fs-build .fs-do[data-kind="${kind}"]`, { timeout: 40000 });
  await page.click(`.fs-build .fs-do[data-kind="${kind}"]`, { noWaitAfter: true }); // software GL at 1920 can starve the page: the click lands, the navigation wait hangs
  await settle(page, 700);
}

/** After a flood starts: waits for its result card. */
export async function waitResult(page) {
  await page.waitForSelector(".fs-result", { timeout: 60000 });
  await settle(page, 500);
}

/**
 * SwiftShader draws a frame in about a second, so an animation finishes between two screenshots. Freeze the page's
 * clock (Playwright's clock: Date, timers, performance.now and requestAnimationFrame), then step it: each step fires the
 * due timers and one frame, so a screenshot shows the animation at that moment.
 */
export async function installClock(page) {
  await page.clock.install();
}
export async function freeze(page) {
  // the page's clock may move on while we ask it the time: pause a little ahead, and try again if it got there first
  for (let ahead = 50; ; ahead *= 4) {
    const now = await page.evaluate(() => Date.now());
    try {
      await page.clock.pauseAt(now + ahead);
      return;
    } catch (e) {
      if (ahead > 5000) throw e;
    }
  }
}
export async function step(page, ms) {
  await page.clock.fastForward(ms);
  await page.waitForTimeout(400);
}
export async function thaw(page) {
  await page.clock.resume();
}
