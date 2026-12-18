// Usage: node .mock/shot.mjs <outdir> <script.json>
// script.json: [{ "do": "js", "code": "..." } | { "do": "wait", "ms": 1000 } | { "do": "shot", "name": "x" } | { "do": "click", "sel": "..." } | {"do":"scen","name":"look-miramar"}]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const [out, scriptFile, size = "1440x900"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
fs.mkdirSync(out, { recursive: true });
const steps = JSON.parse(fs.readFileSync(scriptFile, "utf8"));
const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium",
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
});
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
page.on("pageerror", (e) => console.log("pageerror", String(e).slice(0, 200)));
await page.goto(`http://localhost:5193/?qa=1&noname=1&noguide=1#/play/l01-first-rains`, { waitUntil: "domcontentloaded" });
// click through how-to cards
for (let i = 0; i < 40; i++) {
  const cta = page.locator(".brief-cta:visible");
  if (await cta.count()) { await cta.first().click(); break; }
  const next = page.locator("button:visible", { hasText: /^(Next|Play without a name)$/ });
  if (await next.count()) await next.first().click().catch(() => {});
  await page.waitForTimeout(1500);
}
await page.waitForTimeout(3500);
for (const s of steps) {
  if (s.do === "wait") await page.waitForTimeout(s.ms);
  else if (s.do === "js") console.log("js:", JSON.stringify(await page.evaluate(s.code)).slice(0, 300));
  else if (s.do === "scen") console.log("scen", s.name, await page.evaluate(`(async()=>window.__panjimScenarioForTest(${JSON.stringify(s.name)}))()`));
  else if (s.do === "projsave") { const j = await page.evaluate(s.code); fs.writeFileSync(path.join(out, s.name + ".json"), j); console.log("proj", s.name, j.slice(0, 40)); }
  else if (s.do === "click") await page.locator(s.sel).first().click();
  else if (s.do === "css") await page.addStyleTag({ content: s.css });
  else if (s.do === "shot") { await page.screenshot({ path: path.join(out, s.name + ".jpg"), type: "jpeg", quality: 88 }); console.log("shot", s.name); }
}
await browser.close();
