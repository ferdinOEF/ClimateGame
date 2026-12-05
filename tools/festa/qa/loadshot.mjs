import { chromium } from "playwright";
// Section 43 QA: the first load on the branch preview, throttled to 600 kB/s, so the progress bar shows
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader"] });
for (const [w, h] of [[1366, 768], [1920, 1080]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 80, downloadThroughput: 600000, uploadThroughput: 200000 });
  const t0 = Date.now();
  await p.goto("https://climate-game-git-section-42-festa-ferdin-5189s-projects.vercel.app/#/festa?lite=1");
  await p.waitForSelector(".fs-load-bar");
  const seen = [];
  let shot = false;
  for (let i = 0; i < 200; i++) {
    const v = await p.evaluate(() => document.querySelector(".fs-load-bar")?.getAttribute("aria-valuenow") ?? "gone");
    seen.push(v);
    if (!shot && Number(v) >= 40) { await p.screenshot({ path: `docs/qa/section43/loading_preview_${w}x${h}.png` }); shot = true; }
    if (v === "gone") break;
    await p.waitForTimeout(200);
  }
  await p.waitForSelector(".fs-title-card", { timeout: 180000 });
  console.log(w, "load ms (throttled 600 kB/s)", Date.now() - t0, "bar", [...new Set(seen)].join(","));
  await p.close();
}
await b.close();
