/**
 * Section 45.2 QA, real clicks: the last card (Panjim's look) on a winning day and on a losing day, with the board box
 * filled from a stand in reply (rows from 1st place down to the player, the player's row in gold) and the feedback
 * answered. The board screen after it. On the dev server, the API answered by this script.
 *   W=1366 H=768 PLAN=... TAG=won node tools/festa/qa/last45.mjs
 */
import { open, startDay, settle, build, waitResult } from "./lib.mjs";
const OUT = process.env.OUT ?? "docs/qa/section45";
const size = { width: Number(process.env.W ?? 1366), height: Number(process.env.H ?? 768) };
const tag = `${process.env.TAG ?? "day"}_${size.width}x${size.height}`;
const plan = (process.env.PLAN ?? "").split(",").filter(Boolean).map(Number);
const { browser, page, errors } = await open(size, process.env.Q ?? "", { clock: false });
const names = ["Ana", "Rui", "Leela", "Tomas", "Priya", "Joao", "Mira", "Kiran", "Sofia", "Dev", "Nina", "Omar", "Zoe"];
const rows = names.map((name, i) => ({ rank: i + 1, name, points: 1400 - i * 60, stars: 0 }));
const sent = [];
await page.unroute("**/api/**");
await page.route("**/api/**", async (r) => {
  const url = new URL(r.request().url());
  if (r.request().method() === "POST" && url.pathname === "/api/festa-board") {
    const body = JSON.parse(r.request().postData() ?? "{}");
    const points = Number(process.env.POINTS ?? 700);
    const rank = rows.filter((x) => x.points > points).length + 1;
    // the rows below the player move down one place
    rows.forEach((x) => { if (x.points < points) x.rank += 1; });
    const around = rows.filter((x) => x.rank >= rank - 2 && x.rank <= rank + 2 && x.rank !== rank);
    return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ rank, points, top: rows.slice(0, 10), around: [...around.slice(0, 2), { rank, name: body.name ?? "QA", points, stars: 0 }, ...around.slice(2)], name: body.name, tag: "FestaDoPovo26" }) });
  }
  if (r.request().method() === "POST" && url.pathname === "/api/feedback") {
    sent.push(JSON.parse(r.request().postData() ?? "{}"));
    return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  }
  if (url.pathname === "/api/festa-board") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ rows: rows.slice(0, 10), rank: 12, points: 700, top: rows.slice(0, 10), around: rows.slice(9, 13) }) });
  return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ offline: true }) });
});
await startDay(page, "QA Tester");
for (let i = 0; i < plan.length; i++) {
  await build(page, plan[i]);
  if (i === 4 || i === 14) {
    await waitResult(page);
    if (i === 4 && process.env.RESULT) await page.screenshot({ path: `${OUT}/result_tide_${tag}.png` });
    if (i === 14 && process.env.RESULT) await page.screenshot({ path: `${OUT}/result_flood_${tag}.png` });
    await page.click(".fs-go");
    await settle(page, 2500);
  }
}
await page.waitForSelector(".fs-last");
await page.waitForFunction(() => !(document.querySelector(".fs-rank-box")?.textContent ?? "").includes("Checking"), null, { timeout: 30000 }).catch(() => undefined);
await settle(page, 2000);
await page.screenshot({ path: `${OUT}/last_${tag}.png` });
const fit = await page.$eval(".fs-last", (e) => ({ scroll: e.scrollHeight - e.clientHeight, top: Math.round(e.getBoundingClientRect().top), bottom: Math.round(window.innerHeight - e.getBoundingClientRect().bottom) }));
const rankRows = await page.$$eval(".fs-rank-rows li", (l) => l.map((x) => x.textContent));
const listScroll = await page.$eval(".fs-rank-rows", (e) => ({ top: e.scrollTop, max: e.scrollHeight - e.clientHeight })).catch(() => null);
for (let q = 1; q <= 4; q++) await page.click(`.fs-fb-star[data-key="q${q}"][data-value="${q + 1 > 5 ? 5 : q + 1}"]`);
await page.fill(".fs-fb-remember-field", "The khazan soaks it up");
await page.click(".fs-fb-age-box:nth-child(2)");
await page.click(".fs-fb-age-box:nth-child(3)");
await page.screenshot({ path: `${OUT}/last_answered_${tag}.png` });
await page.click(".fs-fb-submit");
await settle(page, 1500);
const thanks = await page.textContent(".fs-fb");
await page.click(".fs-see-board");
await settle(page, 2500);
await page.screenshot({ path: `${OUT}/board_${tag}.png` });
console.log(JSON.stringify({ tag, fit, rankRows, listScroll, thanks, sent, errors }, null, 1));
await browser.close();
