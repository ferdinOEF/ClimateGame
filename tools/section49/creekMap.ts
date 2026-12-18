/**
 * Section 49.2: a top-down picture of St Inez creek, its 12 bed tiles, the creek side homes (creekSideHomes) and the
 * homes near them that are not creek side homes, with place names. Writes docs/qa/section49/49_2_creek_side_homes.svg
 * and .png. Usage: tsx tools/section49/creekMap.ts
 */
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { newPanjimRun } from "../../src/levels/panjimRun";
import { mapById } from "../../src/levels/levelMap";
import { creekSideHomes, creekBankTiles } from "../../src/core/creek";
import { nearestLocality } from "../../src/core/stretch";

const map = mapById("panaji")!;
const run = newPanjimRun({ objectives: false, points: false });
const state = run.state;
const side = new Set(creekSideHomes(state));
const banks = creekBankTiles(state);
const creek = new Set(state.creek!.order);
const Q0 = -9, Q1 = 12, R0 = 4, R1 = 26;
const S = 22;
const px = (q: number, r: number) => ({ x: S * Math.sqrt(3) * (q + r / 2), y: S * 1.5 * r });
const corners = (cx: number, cy: number) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(cx + S * Math.cos(a)).toFixed(1)},${(cy + S * Math.sin(a)).toFixed(1)}`; }).join(" ");
const fill: Record<string, string> = { coast: "#9fc6e0", sea: "#9fc6e0", river: "#8bb8d8", estuary: "#8bb8d8", beach: "#efe0b0", wetland: "#b8d8b0", mangrove: "#88b888" };
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
const cells: string[] = [];
const marks: string[] = [];
for (const t of state.placed.values()) {
  const { q, r } = t.coord;
  if (q < Q0 || q > Q1 || r < R0 || r > R1) continue;
  const { x, y } = px(q, r);
  minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
  const key = `${q},${r}`;
  const base = creek.has(key) ? "#7a5a3a" : fill[t.terrainId] ?? (banks.has(key) ? "#e8d8c8" : "#d8d4c4");
  cells.push(`<polygon points="${corners(x, y)}" fill="${base}" stroke="#ffffff" stroke-width="1"/>`);
  const el = state.elements.get(key)?.elementId;
  const home = el !== undefined && side.has(key);
  if (home) marks.push(`<circle cx="${x}" cy="${y}" r="8" fill="#d0342c" stroke="#000" stroke-width="1.5"/><text x="${x}" y="${y + 20}" font-size="9" text-anchor="middle">${key} ${t.elevationM?.toFixed(1)} m</text>`);
  else if (state.elements.has(key) && !creek.has(key)) marks.push(`<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="#555"/>`);
}
for (const l of map.localities) {
  const { x, y } = px(l.q, l.r);
  if (x < minX || x > maxX || y < minY || y > maxY) continue;
  marks.push(`<text x="${x}" y="${y - 12}" font-size="13" font-weight="bold" text-anchor="middle" fill="#222" stroke="#fff" stroke-width="3" paint-order="stroke">${l.name}</text>`);
}
const mouth = state.creek!.order[0].split(",").map(Number);
const m = px(mouth[0], mouth[1]);
marks.push(`<text x="${m.x + 14}" y="${m.y + 4}" font-size="12" fill="#5a3a1a" stroke="#fff" stroke-width="3" paint-order="stroke">mouth ${state.creek!.order[0]}</text>`);
const pad = 40, W = maxX - minX + 2 * pad, H = maxY - minY + 2 * pad + 60;
const legend = `<g transform="translate(${minX - pad + 10},${maxY + pad + 10})" font-size="12"><rect width="14" height="14" fill="#7a5a3a"/><text x="20" y="12">St Inez creek bed (12 tiles)</text><circle cx="230" cy="7" r="7" fill="#d0342c" stroke="#000"/><text x="242" y="12">creek side home (${side.size}): within 2 tiles, ground at most 4 m, no beach or sea next to it</text><rect x="0" y="24" width="8" height="8" fill="#555"/><text x="20" y="32">other home or building</text><rect x="230" y="20" width="14" height="14" fill="#e8d8c8"/><text x="250" y="32">creek bank ground</text></g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX - pad} ${minY - pad} ${W} ${H}" width="${W * 2}" height="${H * 2}" font-family="sans-serif"><rect x="${minX - pad}" y="${minY - pad}" width="${W}" height="${H}" fill="#fff"/>${cells.join("")}${marks.join("")}${legend}</svg>`;
writeFileSync("docs/qa/section49/49_2_creek_side_homes.svg", svg);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const page = await browser.newPage({ viewport: { width: Math.ceil(W * 2), height: Math.ceil(H * 2) } });
await page.setContent(`<body style="margin:0">${svg}</body>`);
await page.screenshot({ path: "docs/qa/section49/49_2_creek_side_homes.png" });
await browser.close();
console.log("written", side.size, "homes");
