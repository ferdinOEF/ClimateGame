import "@fontsource/baloo-2/latin-400.css";
import { buildSound, toggleSound, waterSound } from "./sound";
import "@fontsource/baloo-2/latin-500.css";
import "@fontsource/baloo-2/latin-600.css";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "./festa.css";
import * as THREE from "three";
import { IdleReset, watchIdle } from "@app/idleReset";
import { ACTION_KINDS, buildKind, buildOf, buildTile, prepareBoard, type ActionKind, type FestaSceneData } from "@core/festa/board";
import { floodDepth } from "@core/festa/flood";
import { PRAISE_MIX, costTip, dayCosts, placeName, tryNext } from "@core/festa/advice";
import { ACTIONS, FLOOD_AFTER, cannotBuild, dropField, nextFlood, prepareDay, previewBuild, resolveDay, resolveFlood, riskNow, SILT_BACK_AFTER, cutCost, natureOf, pushedHomes, type FestaDay, type FloodIndex } from "@core/festa/rules";
import * as T from "./copy";
import { FestaMaya } from "./maya";
import { FestaScene, GLIDE_MS } from "./scene";
import { feedbackTag, festaPlace, festaTop, newRunId, postFestaDay, postFestaFeedback, testTagOf, type FestaPlace, type FestaRow } from "./net";
import { pickPictureBank, pickTutorialTiles, TUTORIAL_TIDE } from "./tutorial";

/**
 * Section 42.4: the Festa do Povo edition, reached only at #/festa (src/main.ts). The screens, in play order:
 * (1) the main screen, (2) the start card, (3) the tutorial, (4) the game, (5) the three actions card, (6) and (7) the
 * result cards, (8) and (9) the last cards, (10) the Festa board. Every number comes from src/core/festa; this file only
 * draws and listens.
 */

type Screen = "loading" | "main" | "start" | "tutorial" | "play" | "flood" | "drain" | "result" | "last" | "board";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const fmt = (n: number) => n.toLocaleString("en-US");
const ICON: Record<ActionKind, string> = {
  mangrove: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11M12 11c0-4-3-6-6-6 0 4 3 6 6 6zm0 0c0-4 3-6 6-6 0 4-3 6-6 6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  wall: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19h18M4 19v-8h16v8M4 15h16M9 11v4M15 11v4M12 15v4M7 15v4M17 15v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  khazan: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16h18M5 16l2-6h10l2 6M9 10V7h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  desilt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18c3-2 6 2 9 0s6 2 9 0M6 13l8-8 3 3-8 8H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};

/** Section 44.7: the nature bar's leaf, and the percentage at its right end (100% sits at 100/130 of the bar). */
const LEAF = `<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const NATURE_BAR_MAX = 130;

function params(): URLSearchParams {
  const inHash = location.hash.includes("?") ? location.hash.slice(location.hash.indexOf("?")) : "";
  const p = new URLSearchParams(location.search);
  new URLSearchParams(inHash).forEach((v, k) => p.set(k, v));
  return p;
}

/**
 * Section 43.9: a file, with its progress (0 to 1) as it downloads. The sizes are the files' own, as a fallback when
 * the server sends no length (or a compressed one).
 */
const SIZES: Record<string, number> = { "/festa/scene.json": 1.65e6, "/festa/height.bin": 1.85e6, "/festa/ground.jpg": 0.65e6 };
async function fetchWithProgress(url: string, onProgress: (k: number) => void): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  const said = Number(r.headers.get("content-length") ?? 0);
  const total = said > 0 && !r.headers.get("content-encoding") ? said : SIZES[url] ?? 1e6;
  if (!r.body) {
    const b = await r.arrayBuffer();
    onProgress(1);
    return b;
  }
  const reader = r.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    onProgress(Math.min(0.99, got / total));
  }
  onProgress(1);
  const out = new Uint8Array(got);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out.buffer;
}

async function loadAll(onProgress: (k: number) => void = () => undefined): Promise<{ scene: FestaSceneData; heights: Float32Array; ground: THREE.Texture }> {
  const files = ["/festa/scene.json", "/festa/height.bin", "/festa/ground.jpg"];
  const k = files.map(() => 0);
  const report = () => onProgress(files.reduce((s, f, i) => s + k[i] * (SIZES[f] ?? 1), 0) / files.reduce((s, f) => s + (SIZES[f] ?? 1), 0));
  const [sceneBuf, heightBuf, groundBuf] = await Promise.all(files.map((f, i) => fetchWithProgress(f, (v) => ((k[i] = v), report()))));
  const scene = JSON.parse(new TextDecoder().decode(sceneBuf)) as FestaSceneData;
  const heights = new Float32Array(heightBuf);
  const url = URL.createObjectURL(new Blob([groundBuf], { type: "image/jpeg" }));
  try {
    const ground = await new THREE.TextureLoader().loadAsync(url);
    return { scene, heights, ground };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function startFesta(root: HTMLElement): Promise<FestaApp | null> {
  const el = document.createElement("div");
  el.className = "festa";
  el.innerHTML = `<div class="fs-stage"></div><div class="fs-loading" role="status"><div class="fs-load-box"><p>${esc(T.LOADING)}<span class="fs-dots"></span></p><div class="fs-load-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div></div>`;
  root.replaceChildren(el);
  document.title = `${T.GAME}: ${T.TITLE}`;
  document.documentElement.classList.add("festa-page");
  // Section 43.9: a progress bar in the sunset style: the downloads fill most of it, setting up the board the rest
  const bar = el.querySelector(".fs-load-bar") as HTMLElement;
  const fill = bar.querySelector("i") as HTMLElement;
  const show = (v: number) => {
    fill.style.width = `${(v * 100).toFixed(1)}%`;
    bar.setAttribute("aria-valuenow", String(Math.round(v * 100)));
  };
  try {
    const data = await loadAll((v) => show(v * 0.8));
    show(0.85);
    // let the bar paint before the board is set up (that work holds the page for a few seconds)
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
    const app = new FestaApp(el, data);
    (window as unknown as { __festa?: FestaApp }).__festa = app;
    return app;
  } catch (e) {
    console.warn("Festa: load failed", e);
    el.querySelector(".fs-loading")!.textContent = T.LOAD_FAILED;
    return null;
  }
}

export class FestaApp {
  readonly scene: FestaScene;
  readonly day: FestaDay;
  private readonly ui: HTMLElement;
  private readonly layer: HTMLElement;
  private readonly hud: HTMLElement;
  private readonly bunting: HTMLElement;
  private readonly maya: FestaMaya;
  private screenNow: Screen = "loading";
  private get screen(): Screen {
    return this.screenNow;
  }
  /** Section 45.12: the creek's creatures move (and the board draws every frame) only while the game is played. */
  private set screen(v: Screen) {
    this.screenNow = v;
    this.scene?.setLife(v === "play" || v === "tutorial" || v === "flood" || v === "drain" || v === "result");
  }
  private plan: number[] = [];
  private name: string | null = null;
  private runId = newRunId();
  private playedTutorial = false;
  private card: HTMLElement | null = null;
  /** Section 43.11: the place names shown during play (Fontainhas, Patto, the Festa, the Ourem creek, the khazan fields). */
  private places: HTMLElement;
  private placeSpots: { text: string; tone: string; pts: { x: number; z: number }[] }[] = [];
  private selected = -1;
  private hover = -1;
  private actionPictures: Partial<Record<ActionKind, string>> = {};
  private top: FestaRow[] | null | undefined = undefined;
  private place: FestaPlace | null | "pending" = null;
  /** Section 45.2: the feedback the last card holds (Panjim's: q1 to q4, remember, age); an item left alone is absent. */
  private answers: { q1?: number; q2?: number; q3?: number; q4?: number; remember?: string; age?: string } = {};
  private feedbackSent = false;
  /** The day's post to the board, by the day's id: one post a day, and a late reply never lands on a later day. */
  private dayPost: { runId: string; reply: Promise<FestaPlace | null> } | null = null;
  private closeHelp: (() => void) | null = null;
  private tutorial: { tiles: number[]; step: number } | null = null;
  private readonly kiosk: boolean;
  private readonly lite: boolean;
  private readonly test: string | null;
  private idleWarn: HTMLElement | null = null;
  private down: { x: number; y: number; t: number } | null = null;

  constructor(private readonly root: HTMLElement, data: { scene: FestaSceneData; heights: Float32Array; ground: THREE.Texture }) {
    const p = params();
    this.lite = p.get("lite") === "1";
    this.kiosk = p.get("kiosk") === "1";
    this.test = testTagOf(location.search) ?? testTagOf(location.hash.includes("?") ? location.hash.slice(location.hash.indexOf("?")) : "");
    const stage = root.querySelector(".fs-stage") as HTMLElement;
    this.scene = new FestaScene(stage, { scene: data.scene, heights: data.heights, groundUrl: "/festa/ground.jpg", lite: this.lite }, data.ground);
    this.day = prepareDay(prepareBoard(data.scene, data.heights));
    root.querySelector(".fs-loading")?.remove();
    root.insertAdjacentHTML("beforeend", `<div class="fs-bunting" aria-hidden="true"></div><div class="fs-ui"><div class="fs-places" aria-hidden="true"></div><div class="fs-layer"></div><div class="fs-hud" hidden></div></div>`);
    this.ui = root.querySelector(".fs-ui") as HTMLElement;
    this.layer = root.querySelector(".fs-layer") as HTMLElement;
    this.places = root.querySelector(".fs-places") as HTMLElement;
    this.hud = root.querySelector(".fs-hud") as HTMLElement;
    this.bunting = root.querySelector(".fs-bunting") as HTMLElement;
    this.bunting.innerHTML = this.buntingSvg();
    this.maya = new FestaMaya(this.ui);
    this.maya.show(false);
    this.makePictures();
    this.listen();
    if (this.kiosk) this.startKiosk();
    void this.refreshTop();
    this.showMain();
  }

  // ---------------------------------------------------------------- pictures made once at load

  /** The three actions card's pictures (screen 5). Section 45.3: no "With nothing built" pictures any more. */
  private makePictures(): void {
    const s = this.scene;
    const tiles = pickTutorialTiles(this.day.board);
    const bank = pickPictureBank(this.day.board);
    const tileFor: Record<ActionKind, number> = { mangrove: bank, wall: bank, khazan: tiles[1], desilt: tiles[2] };
    ACTION_KINDS.forEach((kind) => {
      const tile = tileFor[kind];
      const t = this.day.board.tiles[tile];
      s.addBuild(tile, kind, false);
      s.lookAt(t.x, t.z, 150);
      this.actionPictures[kind] = s.snapshot(640);
      s.removeBuild(tile);
    });
    s.view("game");
  }

  // ---------------------------------------------------------------- input

  /**
   * Section 43.8: the UI (cards, HUD, Maya, the start card) scales with the window: 1 at 1366x768, about 1.4 at
   * 1920x1080 and 1.9 at 2560x1440, as CSS zoom on the UI layer (--fs-zoom); positions set from the 3D view are divided
   * by it.
   */
  zoom = 1;
  private fitZoom(): void {
    const r = this.root.getBoundingClientRect();
    this.zoom = Math.min(2, Math.max(1, Math.min(r.width / 1366, r.height / 768)));
    this.root.style.setProperty("--fs-zoom", this.zoom.toFixed(3));
    // the compact card rules (festa.css, fs-short) go by the height the zoomed UI has: below 800 UI pixels
    this.root.classList.toggle("fs-short", r.height / this.zoom < 800);
  }

  private listen(): void {
    this.fitZoom();
    window.addEventListener("resize", () => {
      this.fitZoom();
      this.placeCard();
    });
    const canvas = this.scene.renderer.domElement;
    canvas.addEventListener("pointerdown", (e) => {
      this.down = { x: e.clientX, y: e.clientY, t: performance.now() };
    });
    canvas.addEventListener("pointerup", (e) => {
      const d = this.down;
      this.down = null;
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || e.button !== 0) return;
      this.tap(this.scene.pickTile(e.clientX, e.clientY));
    });
    let pending = false;
    canvas.addEventListener("pointermove", (e) => {
      if (pending || e.buttons) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        this.setHover(this.scene.pickTile(e.clientX, e.clientY));
      });
    });
    canvas.addEventListener("pointerleave", () => this.setHover(-1));
    this.scene.controls.addEventListener("change", () => this.placeCard());
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.card && (this.screen === "play" || this.screen === "tutorial")) this.closeCard();
      // Part C: S turns sound on or off, as in Panjim (not while typing a name)
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if ((e.key === "s" || e.key === "S") && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) toggleSound();
    });
  }

  private buildable(tile: number): boolean {
    if (tile < 0) return false;
    if (this.screen === "tutorial") return !!this.tutorial && this.tutorial.step < 3 && tile === this.tutorial.tiles[this.tutorial.step];
    return this.screen === "play" && this.cannotHere(tile) === null;
  }

  /** Why the tile takes no build now, by its first action (Section 44.5: a bank with mangroves takes only a wall). */
  private cannotHere(tile: number): ReturnType<typeof cannotBuild> {
    const first = this.day.board.tiles[tile]?.actions[0];
    return cannotBuild(this.day.board, this.plan, first ? buildOf(tile, first) : tile);
  }

  /** The actions a tile offers now: every action it takes (a bank: mangroves or a wall); in the tutorial, its step's. */
  private choicesFor(tile: number): ActionKind[] {
    if (this.screen === "tutorial") return [(["mangrove", "khazan", "desilt"] as ActionKind[])[this.tutorial?.step ?? 0]];
    return this.day.board.tiles[tile]?.actions ?? [];
  }

  private setHover(tile: number): void {
    const t = this.buildable(tile) ? tile : -1;
    if (t === this.hover) return;
    this.hover = t;
    this.scene.setHover(t);
    this.scene.renderer.domElement.style.cursor = t >= 0 ? "pointer" : "";
  }

  private tap(tile: number): void {
    if (this.screen === "main") return this.showStart();
    if (this.screen !== "play" && this.screen !== "tutorial") return;
    if (tile < 0) return this.closeCard();
    if (this.screen === "tutorial") {
      if (this.buildable(tile)) this.openBuildCard(tile);
      return;
    }
    const why = this.cannotHere(tile);
    // Section 44.1 (owner decision): a tile where nothing can be built does nothing at all, no card and no toast
    if (why === "notBuildable") return this.closeCard();
    if (why === "taken") {
      this.closeCard();
      this.toast(T.TAKEN);
      return;
    }
    if (why) return;
    this.openBuildCard(tile);
  }

  private toast(line: string): void {
    this.ui.querySelector(".fs-toast")?.remove();
    const t = document.createElement("div");
    t.className = "fs-toast";
    t.setAttribute("role", "status");
    t.textContent = line;
    this.ui.appendChild(t);
    window.setTimeout(() => t.remove(), 2600);
  }

  // ---------------------------------------------------------------- screen (1) and (2)

  private clearLayer(): void {
    this.closeCard();
    this.closeHelp?.();
    this.layer.replaceChildren();
    this.layer.className = "fs-layer";
    this.syncPlaces();
    // Review: off the play screen no tile glows (an idle reset to the start card clears the last player's outlines)
    if (this.screen !== "play") this.scene.setBuildable(null);
  }

  showMain(): void {
    this.screen = "main";
    this.clearLayer();
    this.hud.hidden = true;
    this.bunting.hidden = true;
    this.maya.show(false);
    this.scene.view("game");
    this.scene.setFlood(null);
    this.scene.setCrowd(null);
    this.scene.clearBuilds();
    this.layer.classList.add("fs-main");
    const labels = this.mapLabels()
      .map((l) => `<span class="fs-label fs-label-${l.tone}" data-x="${l.x}" data-z="${l.z}">${esc(l.text)}</span>`)
      .join("");
    this.layer.innerHTML = `${labels}<button type="button" class="fs-title-card">
      <span class="fs-kicker">${esc(T.GAME)}</span><span class="fs-h1">${esc(T.TITLE)}</span><span class="fs-body">${esc(T.MAIN_LINE)}</span><span class="fs-tap">${esc(T.MAIN_TAP)}</span></button>`;
    this.layer.querySelector(".fs-title-card")!.addEventListener("click", () => this.showStart());
    this.placeLabels();
  }

  /** The main screen's map labels, placed on the board's own features. */
  private mapLabels(): { text: string; x: number; z: number; tone: string }[] {
    const b = this.day.board;
    const sc = b.scene;
    const mean = (pts: { x: number; z: number }[]) => ({ x: pts.reduce((s, p) => s + p.x, 0) / pts.length, z: pts.reduce((s, p) => s + p.z, 0) / pts.length });
    // A field or marsh label sits on the tile of that type nearest the middle of the part of it on screen.
    const r = this.root.getBoundingClientRect();
    const ofType = (type: string) => {
      const seen = b.tiles.filter((t) => {
        if (t.type !== type) return false;
        const p = this.scene.screenOfPoint(t.x, t.z);
        return p.x > 120 && p.x < r.width - 120 && p.y > 120 && p.y < r.height * 0.7;
      });
      if (!seen.length) return { x: NaN, z: NaN };
      const m = mean(seen);
      return seen.reduce((best, t) => (Math.hypot(t.x - m.x, t.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? t : best));
    };
    const creekMid = sc.creek[Math.floor(sc.creek.length * 0.55)];
    const [cx, cz] = sc.fest.centre;
    const homes = this.day.homes.map((h) => ({ x: sc.buildings[h][0], z: sc.buildings[h][1] }));
    const side = (p: { x: number; z: number }) => Math.sign((p.x - creekMid[0]) * 1 + (p.z - creekMid[1]) * 0.2);
    const festSide = side({ x: cx, z: cz });
    const patto = mean(homes.filter((p) => side(p) === festSide && p.z < cz));
    const fontainhas = mean(homes.filter((p) => side(p) !== festSide));
    const L = T.MAP_LABELS;
    return [
      { text: L.setu, x: 1322, z: 215, tone: "blue" },
      { text: L.mandovi, x: 700, z: 120, tone: "blue" },
      { text: L.patto, ...patto, tone: "blue" },
      { text: L.khazan, x: ofType("khazan").x, z: ofType("khazan").z, tone: "olive" },
      { text: L.marsh, x: ofType("mangrove").x, z: ofType("mangrove").z, tone: "jade" },
      { text: L.fontainhas, ...fontainhas, tone: "rust" },
      { text: L.festa, x: cx, z: cz - 30, tone: "pink" },
      // Section 45.11: the creek's name a little up the creek, clear of Gyan Setu's
      { text: L.creek, x: sc.creek[Math.floor(sc.creek.length * 0.4)][0], z: sc.creek[Math.floor(sc.creek.length * 0.4)][1], tone: "blue" },
      ...this.bridgeLabels().map((l) => ({ ...l, tone: "grey" }))
    ].filter((l) => Number.isFinite(l.x) && Number.isFinite(l.z));
  }

  /** Section 45.11: the named bridges' labels, each at its deck's middle. */
  private bridgeLabels(): { text: string; x: number; z: number }[] {
    const L = T.MAP_LABELS;
    const names: Record<string, string> = { "New Patto Bridge": L.newPatto, "Gyan Setu": L.gyanSetu };
    const bridges = (this.day.board.scene as unknown as { bridges?: { name: string | null; a: number[]; b: number[] }[] }).bridges ?? [];
    return bridges.filter((br) => br.name && names[br.name]).map((br) => ({ text: names[br.name!], x: (br.a[0] + br.b[0]) / 2, z: (br.a[1] + br.b[1]) / 2 }));
  }

  private placeLabels(): void {
    for (const l of this.layer.querySelectorAll<HTMLElement>(".fs-label")) {
      const p = this.scene.screenOfPoint(Number(l.dataset.x), Number(l.dataset.z));
      const r = this.root.getBoundingClientRect();
      const visible = p.x > 0 && p.x < r.width && p.y > 0 && p.y < r.height;
      l.hidden = !visible;
      // Section 43.9: a label near the edge is moved in, so it is never cut off
      const half = (l.offsetWidth * this.zoom) / 2 + 10;
      const hh = (l.offsetHeight * this.zoom) / 2 + 10;
      p.x = Math.min(r.width - half, Math.max(half, p.x));
      p.y = Math.min(r.height - hh, Math.max(hh, p.y));
      l.style.transform = `translate(${Math.round(p.x / this.zoom)}px, ${Math.round(p.y / this.zoom)}px) translate(-50%, -50%)`;
    }
  }

  showStart(): void {
    if (this.kiosk) this.enterFullscreen();
    this.screen = "start";
    this.clearLayer();
    this.hud.hidden = true;
    this.bunting.hidden = true;
    this.maya.show(false);
    this.plan = [];
    this.name = null;
    this.runId = newRunId();
    this.playedTutorial = false;
    this.tutorial = null;
    this.scene.setGlow(-1);
    this.scene.clearBuilds();
    this.scene.setFlood(null);
    this.scene.setCrowd(null);
    this.scene.view("fest");
    this.layer.classList.add("fs-dim");
    this.layer.innerHTML = `<form class="fs-card fs-start" autocomplete="off">
      <div class="fs-start-main">
        <p class="fs-kicker">${esc(T.GAME)}</p>
        <h1 class="fs-h1">${esc(T.TITLE)}</h1>
        <p class="fs-goal">${esc(T.START_GOAL)}</p>
        <p class="fs-body">${esc(T.START_LINE)}</p>
        <label class="fs-field-label" for="fs-name">${esc(T.NAME_LABEL)}</label>
        <input id="fs-name" class="fs-field" name="name" maxlength="24" placeholder="${esc(T.NAME_PLACEHOLDER)}" autocapitalize="off" spellcheck="false">
        <p class="fs-small">${esc(T.NAME_NOTE)}</p>
        <div class="fs-row fs-start-buttons"><button type="submit" class="fs-btn fs-btn-coral fs-play">${esc(T.PLAY)}</button><button type="button" class="fs-link fs-noname">${esc(T.PLAY_NO_NAME)}</button></div>
      </div>
      <aside class="fs-start-board"><h2 class="fs-h2">${esc(T.BOARD_TITLE)}</h2><p class="fs-small">${esc(T.TOP5)}</p><ol class="fs-top5"></ol></aside>
    </form>`;
    this.renderTop5();
    const form = this.layer.querySelector("form") as HTMLFormElement;
    const input = form.querySelector("input") as HTMLInputElement;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim().replace(/\s+/g, " ").slice(0, 24);
      // Section 43.9: Play with an empty name plays without a name
      this.name = v || null;
      this.begin();
    });
    form.querySelector(".fs-noname")!.addEventListener("click", () => {
      this.name = null;
      this.begin();
    });
    if (!this.kiosk) input.focus();
  }

  private async refreshTop(): Promise<void> {
    this.top = await festaTop();
    if (this.screen === "start") this.renderTop5();
  }

  private renderTop5(): void {
    const ol = this.layer.querySelector(".fs-top5");
    if (!ol) return;
    if (this.top === undefined) {
      ol.innerHTML = "";
      return;
    }
    if (this.top === null) {
      ol.outerHTML = `<p class="fs-board-note">${esc(T.BOARD_OFFLINE)}</p>`;
      return;
    }
    if (!this.top.length) {
      ol.outerHTML = `<p class="fs-board-note">${esc(T.BOARD_EMPTY)}</p>`;
      return;
    }
    ol.innerHTML = this.top
      .slice(0, 5)
      .map((r) => `<li class="fs-top-row"><span class="fs-rank">${r.rank}</span><span class="fs-name">${esc(r.name)}</span><span class="fs-pts">${fmt(r.points)}</span></li>`)
      .join("");
  }

  private begin(): void {
    if (!this.playedTutorial) {
      this.playedTutorial = true;
      this.startTutorial();
    } else this.startDay();
  }

  // ---------------------------------------------------------------- screen (3): the tutorial (Section 42.5)

  private startTutorial(): void {
    this.screen = "tutorial";
    this.clearLayer();
    this.hud.hidden = true;
    this.bunting.hidden = false;
    this.plan = [];
    this.scene.clearBuilds();
    this.scene.setFlood(null);
    this.scene.setCrowd(null);
    const tiles = pickTutorialTiles(this.day.board);
    this.tutorial = { tiles, step: 0 };
    this.layer.innerHTML = `<div class="fs-pill fs-tut-bar"><strong>${esc(T.TRY_FIRST)}</strong><span>${esc(T.TRY_FIRST_LINE)}</span><button type="button" class="fs-link fs-skip">${esc(T.SKIP)}</button></div>
      <aside class="fs-card fs-tut-actions"><h2 class="fs-h2">${esc(T.THREE_ACTIONS)}</h2>${(["mangrove", "khazan", "desilt"] as ActionKind[])
        .map((k, i) => `<div class="fs-tut-step" data-step="${i}"><span class="fs-num">${i + 1}</span><span><strong>${esc(T.ACTION_COPY[k].verb)}</strong><small>${esc(T.ACTION_COPY[k].short)}</small></span></div>`)
        .join("")}<p class="fs-small">${esc(T.ACTION_COPY.mangrove.rule)}</p></aside>`;
    this.layer.querySelector(".fs-skip")!.addEventListener("click", () => this.endTutorial());
    this.maya.show(true);
    this.maya.place("left");
    this.tutorialStep();
  }

  private tutorialStep(): void {
    const tut = this.tutorial;
    if (!tut) return;
    this.layer.querySelectorAll(".fs-tut-step").forEach((s, i) => {
      s.classList.toggle("fs-now", i === tut.step);
      s.classList.toggle("fs-done", i < tut.step);
    });
    if (tut.step < 3) {
      const t = this.day.board.tiles[tut.tiles[tut.step]];
      // The glowing tile in the middle of the view, a little left of it (the actions card is on the right).
      // Section 45.7: glides from step to step
      void this.scene.glideTo({ x: t.x + 40, z: t.z }, 330);
      this.scene.setGlow(tut.tiles[tut.step]);
      this.maya.say(tut.step === 0 ? "greet" : "happy", T.TUTORIAL_STEPS[tut.step]);
      return;
    }
    this.scene.setGlow(-1);
    this.maya.say("warn", T.TUTORIAL_STEPS[3]);
    const depth = floodDepth(this.day.board, TUTORIAL_TIDE, dropField(this.day.board, this.plan, 0));
    this.scene.setFlood(depth, 0);
    void this.scene.riseFlood(2500).then(() => {
      if (this.screen !== "tutorial") return;
      this.maya.say("happy", T.TUTORIAL_STEPS[4]);
      const bar = this.layer.querySelector(".fs-tut-actions");
      bar?.insertAdjacentHTML("beforeend", `<button type="button" class="fs-btn fs-btn-coral fs-wide fs-tut-go">${esc(T.TUTORIAL_PLAY)}</button>`);
      bar?.querySelector(".fs-tut-go")?.addEventListener("click", () => this.endTutorial());
    });
  }

  private endTutorial(): void {
    this.tutorial = null;
    this.scene.setGlow(-1);
    this.startDay();
  }

  // ---------------------------------------------------------------- screen (4): the game

  startDay(): void {
    this.screen = "play";
    this.clearLayer();
    this.plan = [];
    this.natureShown = 100;
    this.runId = newRunId();
    this.answers = {};
    this.feedbackSent = false;
    this.place = null;
    this.scene.clearBuilds();
    this.scene.setFlood(null);
    this.scene.setCrowd(null);
    // Section 45.7: the camera glides into the game view (from the tutorial, the start card or the last card)
    this.scene.view("game", GLIDE_MS);
    this.bunting.hidden = false;
    this.hud.hidden = false;
    this.maya.show(true);
    this.maya.place("left");
    this.maya.say("greet", T.MAYA.greet);
    this.renderHud();
  }

  /** Section 43.8: during play, a soft pulsing outline on every free buildable tile, in its action's colour. */
  private syncOutlines(): void {
    if (this.screen !== "play") return this.scene.setBuildable(null);
    const taken = new Set(this.plan.map(buildTile));
    const items: { tile: number; kind: "creek" | "bank" | "khazan" }[] = [];
    this.day.board.tiles.forEach((t, i) => {
      if (taken.has(i) || !t.actions.length) return;
      if (t.type === "creek" || t.type === "bank" || t.type === "khazan") items.push({ tile: i, kind: t.type });
    });
    this.scene.setBuildable(items);
  }

  /** The flood under way (its numbers show in the HUD while it rises), or null. */
  private floodNow: FloodIndex | null = null;

  /**
   * Section 43.11: during play and the floods, small place names on the board: the five the player needs to find their
   * way. Each sits on a point of its own place (its homes, the creek's line, its tiles): the one nearest the middle of
   * the part of that place on screen and clear of the HUD, Maya and the build card. A place with no such point has no
   * name, so a name always sits on its place.
   */
  private syncPlaces(): void {
    const on = this.screen === "play" || this.screen === "flood" || this.screen === "drain";
    this.places.hidden = !on;
    if (!on) return;
    if (!this.placeSpots.length) {
      // each name with the points of its place: it sits on the one of them nearest the middle of the part on screen
      const b = this.day.board;
      const sc = b.scene;
      const creekMid = sc.creek[Math.floor(sc.creek.length * 0.55)];
      const [cx, cz] = sc.fest.centre;
      const homes = this.day.homes.map((h) => ({ x: sc.buildings[h][0], z: sc.buildings[h][1] }));
      const side = (p: { x: number; z: number }) => Math.sign((p.x - creekMid[0]) * 1 + (p.z - creekMid[1]) * 0.2);
      const festSide = side({ x: cx, z: cz });
      const L = T.MAP_LABELS;
      this.placeSpots = [
        // the core names first (they win a clash), then the bridges, the creek and the khazans
        { text: L.patto, tone: "blue", pts: homes.filter((p) => side(p) === festSide && p.z < cz) },
        { text: L.fontainhas, tone: "rust", pts: homes.filter((p) => side(p) !== festSide) },
        { text: L.festa, tone: "pink", pts: [{ x: cx, z: cz - 30 }] },
        ...this.bridgeLabels().map((l) => ({ text: l.text, tone: "grey", pts: [{ x: l.x, z: l.z }] })),
        { text: L.creek, tone: "blue", pts: sc.creek.map(([x, z]) => ({ x, z })) },
        { text: L.khazan, tone: "olive", pts: b.tiles.filter((t) => t.type === "khazan" && t.playable).map((t) => ({ x: t.x, z: t.z })) }
      ];
      this.places.innerHTML = this.placeSpots.map((l) => `<span class="fs-label fs-label-${l.tone}">${esc(l.text)}</span>`).join("");
    }
    this.placePlaces();
  }

  private placePlaces(): void {
    if (!this.places || this.places.hidden) return;
    const r = this.root.getBoundingClientRect();
    const blocks = [this.hud.hidden ? null : this.hud, this.root.querySelector<HTMLElement>(".fm-maya"), this.card]
      .filter((e): e is HTMLElement => !!e && e.offsetParent !== null)
      .map((e) => e.getBoundingClientRect());
    const els = this.places.querySelectorAll<HTMLElement>(".fs-label");
    this.placeSpots.forEach((spot, i) => {
      const l = els[i];
      if (!l) return;
      const hw = (l.offsetWidth * this.zoom) / 2;
      const hh = (l.offsetHeight * this.zoom) / 2;
      const fits = (p: { x: number; y: number }) => {
        const box = { left: r.left + p.x - hw, right: r.left + p.x + hw, top: r.top + p.y - hh, bottom: r.top + p.y + hh };
        if (box.left < r.left + 8 || box.right > r.right - 8 || box.top < r.top + 40 || box.bottom > r.bottom - 8) return false;
        return !blocks.some((b) => box.left < b.right && box.right > b.left && box.top < b.bottom && box.bottom > b.top);
      };
      const seen = spot.pts.map((p) => this.scene.screenOfPoint(p.x, p.z)).filter(fits);
      l.hidden = !seen.length;
      if (!seen.length) return;
      const mx = seen.reduce((s, p) => s + p.x, 0) / seen.length;
      const my = seen.reduce((s, p) => s + p.y, 0) / seen.length;
      const p = seen.reduce((best, q) => (Math.hypot(q.x - mx, q.y - my) < Math.hypot(best.x - mx, best.y - my) ? q : best));
      l.style.transform = `translate(${Math.round(p.x / this.zoom)}px, ${Math.round(p.y / this.zoom)}px) translate(-50%, -50%)`;
      // Section 45.11: the next names keep clear of this one
      blocks.push(new DOMRect(r.left + p.x - hw - 6, r.top + p.y - hh - 4, hw * 2 + 12, hh * 2 + 8));
    });
  }

  private renderHud(): void {
    this.syncOutlines();
    this.syncPlaces();
    const done = this.plan.length;
    const next = nextFlood(done);
    // Section 43.9: during a flood the HUD shows that flood's numbers; after the last flood the two boxes go
    const flood = this.screen === "flood" && this.floodNow !== null ? this.floodNow : next;
    const risk = flood === null ? null : riskNow(this.day, this.plan, flood);
    const now = Math.min(ACTIONS, done + 1);
    const steps = Array.from({ length: ACTIONS }, (_, i) => {
      const n = i + 1;
      const cls = n <= done ? "fs-step-done" : n === now ? "fs-step-now" : "";
      const fl = (FLOOD_AFTER as readonly number[]).includes(n) ? " fs-step-flood" : "";
      return `<i class="fs-step ${cls}${fl}"></i>`;
    }).join("");
    this.hud.innerHTML = `<div class="fs-hud-head"><span><b class="fs-hud-action">Action ${now}</b> <small>${esc(T.actionOf(ACTIONS))}</small></span><span class="fs-hud-pts">${fmt(this.pointsSoFar)} ${esc(T.PTS)}</span><button type="button" class="fs-help" aria-label="${esc(T.HELP_LABEL)}">${esc(T.HELP)}</button></div>
      <div class="fs-hud-body"><div class="fs-steps" aria-hidden="true">${steps}</div>
      ${next === null || this.floodNow !== null ? "" : `<p class="fs-next">${esc(next === 1 ? T.NEXT_FLOOD : T.NEXT_TIDE)}</p>`}
      ${flood === null ? "" : `<div class="fs-hud-boxes"><div class="fs-box"><span>${esc(T.HOMES_AT_RISK)}</span><b>${risk ? risk.homesAtRisk : 0}</b></div>
      <div class="fs-box ${risk?.festWet ? "" : "fs-box-safe"}"><span>${esc(T.FESTA_GROUND)}</span><b>${esc(risk?.festWet ? (this.floodNow !== null ? T.HUD_FLOODED : T.AT_RISK) : this.floodNow !== null ? T.HUD_DRY : T.SAFE)}</b></div></div>`}
      ${this.natureBar(natureOf(this.day.board, this.plan).percent, this.natureShown)}</div>`;
    this.hud.querySelector(".fs-help")!.addEventListener("click", () => this.showActionsCard());
    this.animateNature(this.hud, natureOf(this.day.board, this.plan).percent);
  }

  private pointsSoFar = 0;

  /** Section 44.8: what a defence does well, and its catch. */
  private prosCons(kind: ActionKind): string {
    const c = T.ACTION_COPY[kind];
    return `<ul class="fs-pros"><li class="fs-pro"><b>${esc(T.GOOD)}</b> ${esc(c.good)}</li><li class="fs-con"><b>${esc(T.CATCH)}</b> ${esc(c.catch)}</li></ul>`;
  }

  /** Section 44.7: the nature bar's value as last drawn, so a change animates from it. */
  private natureShown = 100;

  /** Section 44.7: the leaf bar, "Nature on the creek", drawn at `from` (it then moves to its value: animateNature). */
  private natureBar(percent: number, from = percent): string {
    const w = (p: number) => `${(Math.min(1, p / NATURE_BAR_MAX) * 100).toFixed(1)}%`;
    return `<div class="fs-nature" role="meter" aria-label="${esc(T.NATURE)}" aria-valuemin="0" aria-valuenow="${Math.round(percent)}"><span class="fs-nature-leaf" aria-hidden="true">${LEAF}</span><span class="fs-nature-name">${esc(T.NATURE)}</span><b class="fs-nature-pc">${esc(T.naturePercent(percent))}</b>
      <span class="fs-nature-track" aria-hidden="true"><i class="fs-nature-fill" style="width:${w(from)}" data-to="${w(percent)}"></i><i class="fs-nature-mark" style="left:${w(100)}"></i></span></div>`;
  }

  /** Moves the bar to its value; a drop flashes. */
  private animateNature(root: HTMLElement, percent: number): void {
    const fill = root.querySelector<HTMLElement>(".fs-nature-fill");
    if (!fill) return;
    const dropped = percent < this.natureShown - 1e-6;
    this.natureShown = percent;
    requestAnimationFrame(() => {
      fill.style.width = fill.dataset.to!;
      if (dropped) root.querySelector(".fs-nature")?.classList.add("fs-nature-drop");
    });
  }

  private openBuildCard(tile: number): void {
    this.closeCard();
    this.selected = tile;
    this.scene.setSelected(tile);
    const kinds = this.choicesFor(tile);
    // Section 44.5: on a bank with standing mangroves, no planting; the wall cuts them down, with a warning first
    const standing = this.day.board.tiles[tile].standing;
    const options = kinds
      .map((kind) => {
        const c = standing && kind === "wall" ? { ...T.ACTION_COPY.wall, verb: T.CUT_VERB } : T.ACTION_COPY[kind];
        let preview = "";
        let pushes = false;
        if (this.screen === "play") {
          const p = previewBuild(this.day, this.plan, buildOf(tile, kind));
          preview = T.previewLine(p.homes, p.festa, p.flood, kind, p.drop, p.dried, p.wetted);
          pushes = p.wetted > p.dried;
        }
        // Section 45.4: Panjim's card look; the owner's one line, and a Hint behind a pill button
        const m = T.BUILD_MENU[kind];
        const hintId = `fs-hint-${kind}`;
        const hint = m.hint
          ? `<button type="button" class="fs-hint" aria-expanded="false" aria-controls="${hintId}">${esc(T.HINT)}</button><div class="fs-hint-text" id="${hintId}" hidden>${m.hint
              .split("/")
              .map((x) => `<p>${esc(x)}</p>`)
              .join("")}</div>`
          : "";
        return `<div class="fs-choice fs-choice-${kind}"><div class="fs-option fs-option-${kind}"><span class="fs-icon">${ICON[kind]}</span><span class="fs-option-text"><strong>${esc(c.verb)}</strong><span class="fs-option-line">${esc(m.line)}</span></span></div>
      ${hint}
      ${preview ? `<p class="fs-preview${pushes ? " fs-preview-push" : ""}">${esc(preview)}</p>` : ""}
      ${kind === "mangrove" ? `<p class="fs-small fs-rule">${esc(c.rule)}</p>` : ""}
      ${standing && kind === "wall" ? `<p class="fs-warn" role="note">${esc(T.CUT_WARNING)}</p>` : ""}
      <button type="button" class="fs-btn fs-btn-coral fs-wide fs-do" data-kind="${kind}">${esc(c.button)}</button></div>`;
      })
      .join("");
    const card = document.createElement("div");
    card.className = `fs-card fs-build${kinds.length > 1 ? " fs-build-two" : ""}`;
    card.innerHTML = `<p class="fs-build-head">${esc(placeName(this.day.board, tile))}</p>${standing ? `<p class="fs-already">${esc(T.MANGROVES_HERE)}</p>` : ""}${kinds.length > 1 ? `<p class="fs-small fs-choose">${esc(T.CHOOSE)}</p>` : ""}${options}`;
    card.querySelectorAll<HTMLButtonElement>(".fs-do").forEach((b) => b.addEventListener("click", () => this.build(buildOf(tile, b.dataset.kind as ActionKind))));
    card.querySelectorAll<HTMLButtonElement>(".fs-hint").forEach((b) =>
      b.addEventListener("click", () => {
        const open = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", String(open));
        (card.querySelector(`#${b.getAttribute("aria-controls")}`) as HTMLElement).hidden = !open;
        this.placeCard(); // the card stays on screen as it grows
      })
    );
    this.ui.appendChild(card);
    this.card = card;
    this.placeCard();
    (card.querySelector(".fs-do") as HTMLButtonElement).focus({ preventScroll: true });
  }

  /** The build card beside its tile, kept on screen and clear of the HUD and Maya. */
  private placeCard(): void {
    if (this.screen === "main") this.placeLabels();
    this.placePlaces();
    const card = this.card;
    if (!card || this.selected < 0) return;
    const p = this.scene.screenOf(this.selected);
    const r = this.root.getBoundingClientRect();
    // Section 43.8: the card's size on screen (the UI layer is zoomed with the window)
    const w = card.offsetWidth * this.zoom;
    const h = card.offsetHeight * this.zoom;
    let x = p.x - w - 36 * this.zoom;
    if (x < 16) x = p.x + 36 * this.zoom;
    x = Math.max(16, Math.min(r.width - w - 16, x));
    let y = p.y - h / 2;
    // Section 44.8: a card too tall for the gap above Maya may come down to 16 px from the bottom
    y = Math.max(Math.min(76 * this.zoom, r.height - h - 16), Math.min(r.height - h - 200 * this.zoom, y));
    card.style.transform = `translate(${Math.round(x / this.zoom)}px, ${Math.round(y / this.zoom)}px)`;
  }

  private closeCard(): void {
    this.card?.remove();
    this.card = null;
    if (this.selected >= 0) this.scene.setSelected(-1);
    this.selected = -1;
  }

  /** Section 43.6: a desilt more than SILT_BACK_AFTER actions old shows its stretch easing back to murky. */
  private ageSilt(): void {
    this.plan.forEach((b, i) => {
      if (buildKind(this.day.board, b) === "desilt") this.scene.setSiltOld(buildTile(b), this.plan.length - (i + 1) > SILT_BACK_AFTER);
    });
  }

  /** Makes a build: a tile index, or a tile index plus WALL for a wall (src/core/festa/board.ts). */
  private build(build: number): void {
    const tile = buildTile(build);
    const kind = buildKind(this.day.board, build) as ActionKind;
    if (this.screen === "tutorial" && this.tutorial) {
      this.closeCard();
      this.plan.push(build);
      this.scene.addBuild(tile, kind);
      buildSound();
      this.tutorial.step++;
      this.setHover(-1);
      this.tutorialStep();
      return;
    }
    if (this.screen !== "play" || cannotBuild(this.day.board, this.plan, build)) return;
    const p = previewBuild(this.day, this.plan, build);
    this.closeCard();
    this.plan.push(build);
    this.scene.addBuild(tile, kind);
    buildSound();
    this.ageSilt();
    this.setHover(-1);
    const done = this.plan.length;
    // Section 45.7 (owner decision of 6 December): the camera pans to each build, keeping the player's zoom (a flood
    // glides to its own view instead)
    if (!(FLOOD_AFTER as readonly number[]).includes(done)) {
      const bt = this.day.board.tiles[tile];
      void this.scene.panTo(bt.x, bt.z);
    }
    if ((FLOOD_AFTER as readonly number[]).includes(done)) {
      this.renderHud();
      void this.runFlood(done === FLOOD_AFTER[0] ? 0 : 1);
      return;
    }
    this.renderHud();
    if ((FLOOD_AFTER as readonly number[]).includes(done + 1)) this.maya.say("warn", done + 1 === FLOOD_AFTER[0] ? T.MAYA.warnTide : T.MAYA.warnFlood);
    else if (p.homes > 0 || p.festa) this.maya.say("happy", T.MAYA.happyBuild);
    else this.maya.say("greet", T.MAYA.greet);
  }

  // ---------------------------------------------------------------- the floods, screens (6) and (7)

  private async runFlood(flood: FloodIndex): Promise<void> {
    this.screen = "flood";
    this.floodNow = flood;
    this.renderHud();
    this.setHover(-1);
    this.scene.setBuildable(null);
    const outcome = resolveFlood(this.day.board, this.plan, flood);
    this.scene.view("creek", GLIDE_MS);
    this.scene.setFlood(outcome.depth, 0);
    const rise = this.scene.riseFlood(3000);
    waterSound(3000);
    // Section 43.3: as the water reaches the venue the crowd walks off toward dry streets over 2 s, then is gone; a dry
    // Festa keeps its crowd, the water stopping at its edge.
    const leave = outcome.festWet ? new Promise<void>((done) => window.setTimeout(() => void this.scene.leaveCrowd(outcome.depth, 2000).then(done), 1300)) : Promise.resolve();
    await Promise.all([rise, leave]);
    if (outcome.festWet) this.scene.setVenueWater(outcome.depth);
    // Section 44.9: the homes this flood reached, marked; Section 45.10: and damaged, for the rest of the day
    const reached = this.day.zone.filter((h) => outcome.wetBuildings.has(h));
    this.scene.markFlooded(reached);
    this.scene.addDamage(reached);
    const day = resolveDay(this.day, this.plan);
    this.pointsSoFar = day.floods[0].points + (flood === 1 ? day.floods[1].points : 0);
    this.floodNow = null;
    this.renderHud();
    this.showResult(flood);
  }

  private showResult(flood: FloodIndex): void {
    this.screen = "result";
    this.clearLayer();
    const day = resolveDay(this.day, this.plan);
    const s = day.floods[flood];
    // Section 44.8: "What it cost", only the rows that apply
    const c = dayCosts(this.day, this.plan, flood);
    const costs = [
      ...(c.silt ? [T.siltRow(c.silt)] : []),
      ...(c.cut ? [T.cutRow(c.cut)] : []),
      ...(c.pushed ? [T.pushRow(c.pushed)] : []),
      ...(c.nature < 100 - 1e-9 ? [T.natureRow(c.nature)] : [])
    ];
    const kept = T.keptLine(s.kept, s.atRisk);
    const share = s.atRisk ? s.kept / s.atRisk : 1;
    // Section 45.1 (owner decision): points only. This flood's points, and the day's so far (after the big flood the
    // day's total, the mangrove banks' points included)
    const floodPoints = s.points;
    const soFar = flood === 0 ? s.points : day.points;
    const left = ACTIONS - this.plan.length;
    // Section 44.9: after the big flood, "So close" only when it was close (the day's count, as the last card)
    this.maya.say(s.flooded === 0 && !s.festWet ? "happy" : "greet", s.flooded === 0 && !s.festWet ? T.MAYA.happyBuild : flood === 0 ? T.MAYA.greet : T.closeOrLost(day.homesDryAllDay, day.homes));
    this.maya.show(false);
    this.hud.hidden = true;
    // Section 45.3 (owner): a clean card: the title, the points, the homes kept dry, the Festa ground, what it cost
    this.layer.innerHTML = `<section class="fs-card fs-result fs-result-${flood}" role="dialog" aria-labelledby="fs-result-title">
        <header class="fs-result-head">${esc(flood === 0 ? T.TIDE_HEAD : T.FLOOD_HEAD)}</header>
        <div class="fs-result-body">
          <h2 class="fs-h2" id="fs-result-title">${esc(flood === 0 ? T.tideTitle(s.flooded) : T.floodTitle(!s.festWet, day.homes - day.homesDryAllDay, day.homes))}</h2>
          <p class="fs-points-row"><span>${esc(T.FLOOD_POINTS)}</span><b>${fmt(floodPoints)}</b><span class="fs-so-far">${esc(T.pointsSoFar(fmt(soFar)))}</span></p>
          ${flood === 1 && day.naturePoints ? `<p class="fs-small fs-nature-points">${esc(T.naturePointsLine(day.naturePoints))}</p>` : ""}
          <p class="fs-kept"><b>${kept.big}</b>${esc(kept.rest)}</p>
          <div class="fs-bar"><i style="width:${(share * 100).toFixed(1)}%"></i></div>
          <p class="fs-festa-line">${esc(T.FESTA_GROUND_IS)} <b class="${s.festWet ? "fs-risk" : "fs-good"}">${esc(s.festWet ? T.FLOODED : T.DRY)}</b></p>
          ${costs.length ? `<div class="fs-cost-box"><h3>${esc(T.WHAT_COST)}</h3>${costs.map((c) => `<p>${esc(c)}</p>`).join("")}</div>` : ""}
          ${flood === 1 ? `<p class="fs-small">${esc(T.RAIN_FACT)}</p>` : ""}
          <div class="fs-row">${
            flood === 0
              ? `<button type="button" class="fs-btn fs-btn-coral fs-grow fs-go">${esc(T.nextLeft(left))}</button><button type="button" class="fs-link fs-again">${esc(T.TRY_AGAIN)}</button>`
              : `<button type="button" class="fs-btn fs-btn-coral fs-grow fs-go">${esc(T.SEE_DAY)}</button>`
          }</div>
        </div>
      </section>`;
    this.layer.querySelector(".fs-go")!.addEventListener("click", () => {
      if (flood === 0) {
        // Section 43.10: the first flood drains away (about 1.5 s) before the game view comes back
        this.screen = "drain";
        this.clearLayer();
        void this.scene.drainFlood(1500).then(() => this.backToPlay());
        waterSound(1500, true);
      } else this.showLast();
    });
    this.layer.querySelector(".fs-again")?.addEventListener("click", () => this.tryAgain());
    (this.layer.querySelector(".fs-go") as HTMLButtonElement).focus({ preventScroll: true });
  }

  /** After the first flood has drained: the game view, the HUD and Maya again. */
  private backToPlay(): void {
    if (this.screen !== "drain") return;
    this.screen = "play";
    this.scene.setFlood(null);
    this.scene.setCrowd(null);
    this.scene.view("game", GLIDE_MS);
    this.hud.hidden = false;
    this.maya.show(true);
    this.maya.say("greet", T.MAYA.afterTide);
    this.renderHud();
  }

  private tryAgain(): void {
    this.pointsSoFar = 0;
    this.startDay();
  }

  // ---------------------------------------------------------------- screens (8) and (9)

  private showLast(): void {
    this.screen = "last";
    this.scene.setBuildable(null);
    this.clearLayer();
    this.hud.hidden = true;
    this.bunting.hidden = true;
    const day = resolveDay(this.day, this.plan);
    this.scene.view("fest", GLIDE_MS);
    const big = resolveFlood(this.day.board, this.plan, 1, this.day.zone);
    const reached = this.day.zone.filter((h) => big.wetBuildings.has(h));
    if (!day.festDry) {
      const depth = big.depth;
      this.scene.setFlood(depth, 1);
      this.scene.setCrowd(depth, true);
      this.scene.setVenueWater(depth);
    } else {
      this.scene.setFlood(null);
      this.scene.setCrowd(null);
    }
    // Section 45.10: the homes the big flood reached keep their outline and their damage on the last card, a dry
    // Festa or not (none on a day that kept every home dry)
    this.scene.markFlooded(reached);
    this.scene.addDamage(reached);
    // Section 45.2: one wide card; Maya steps aside
    this.maya.show(false);
    // Section 43.3: the whole good news only when the Festa and at least 85% of the homes stayed dry.
    const won = day.festDry && T.lastTitle(true, day.homesDryAllDay, day.homes) === T.DRY_TITLE;
    if (!this.dayPost || this.dayPost.runId !== this.runId) {
      const runId = this.runId;
      const reply = postFestaDay(runId, this.name, [...this.plan], this.test);
      this.dayPost = { runId, reply };
      this.place = "pending";
      void reply.then((p) => {
        if (this.runId !== runId) return;
        // Recorded, but the board itself could not be read (the database refused): the board box says offline.
        this.place = p && !p.boardOffline ? p : null;
        if (this.screen === "last") this.renderPlace();
      });
    }
    const line = day.festDry ? T.dryLine(day.homesDryAllDay, day.homes) : T.wetLine(day.homesDryAllDay, day.homes);
    // Section 44.8: the tip names the biggest cost and one way round it; with no cost, praise the mix (or, if homes
    // were lost, what the builds left out)
    const advice = costTip(this.day, this.plan) ?? (won ? PRAISE_MIX : tryNext(this.day.board, this.plan));
    // Section 45.2 (owner decision): Panjim's last card. Left: the result, two tiles, the fact or the advice, and the
    // board box; right, lighter: the feedback; the buttons across the bottom.
    const tip = won
      ? `<div class="fs-fact"><span class="fs-icon">${ICON.mangrove}</span><p>${esc(T.MANGROVE_FACT)}</p></div>`
      : `<div class="fs-advice"><h3>${esc(T.TRY_NEXT)}</h3><p>${esc(advice.line)}</p><p class="fs-small">${esc(advice.rule)}</p></div>`;
    this.layer.innerHTML = `<section class="fs-card fs-last ${day.festDry ? "fs-last-dry" : "fs-last-wet"}" role="dialog" aria-labelledby="fs-last-title">
      <div class="fs-last-cols">
        <div class="fs-last-left">
          <p class="fs-kicker ${day.festDry ? "" : "fs-kicker-risk"}">${esc(T.FESTA)}</p>
          <h1 class="fs-h1" id="fs-last-title">${esc(T.lastTitle(day.festDry, day.homesDryAllDay, day.homes))}</h1>
          <p class="fs-body">${esc(line.before)}<b class="fs-good">${esc(line.strong)}</b>${esc(line.after)}</p>
          <div class="fs-tiles fs-tiles-two"><div><span>${esc(T.POINTS)}</span><b>${fmt(day.points)}</b></div><div class="fs-tile-nature"><span>${esc(T.NATURE)}</span><b><i aria-hidden="true">${LEAF}</i>${esc(T.naturePercent(day.nature.percent))}</b></div></div>
          ${tip}
          <aside class="fs-rank-box" aria-live="polite"></aside>
        </div>
        <form class="fs-last-right fs-fb" novalidate>${this.feedbackHtml()}</form>
      </div>
      <div class="fs-row fs-last-buttons">${
        day.festDry
          ? `<button type="button" class="fs-btn fs-btn-line fs-see-board">${esc(T.SEE_BOARD)}</button><button type="button" class="fs-btn fs-btn-coral fs-next-player">${esc(T.NEXT_PLAYER)}</button>`
          : `<button type="button" class="fs-btn fs-btn-coral fs-again">${esc(T.TRY_AGAIN)}</button><button type="button" class="fs-btn fs-btn-line fs-see-board">${esc(T.SEE_BOARD)}</button><button type="button" class="fs-btn fs-btn-line fs-next-player">${esc(T.NEXT_PLAYER)}</button>`
      }</div>
    </section>`;
    this.wireFeedback();
    this.renderPlace();
    this.layer.querySelector(".fs-see-board")!.addEventListener("click", () => void this.showBoard());
    this.layer.querySelector(".fs-next-player")!.addEventListener("click", () => this.nextPlayer());
    this.layer.querySelector(".fs-again")?.addEventListener("click", () => {
      this.sendFeedback();
      this.tryAgain();
    });
  }

  /**
   * Section 45.2: the board box, as Panjim's rankHtml: a head line, the gap, and the rows from 1st place down to the
   * player's own row (last, in gold), three rows high and scrolling, opened at the player's row.
   */
  private renderPlace(): void {
    const box = this.layer.querySelector<HTMLElement>(".fs-rank-box");
    if (!box) return;
    const p = this.place;
    const note = (head: string, line: string) => `<div class="fs-rank-head">${esc(head)}</div><p class="fs-rank-note">${esc(line)}</p>`;
    if (p === "pending") box.innerHTML = note(T.RANK.checkingHead, T.RANK.checking);
    else if (!p) box.innerHTML = note(T.RANK.offlineHead, T.RANK.offline);
    else if (p.tagged) box.innerHTML = note(T.RANK.testHead, T.RANK.test);
    else if (!this.name) box.innerHTML = note(T.RANK.noNameHead, T.rankNoName(T.ordinal(p.rank)));
    else {
      // Review: the board's own spelling of the name where it sent one (a kept day keeps the stored name)
      const name = p.name ?? this.name;
      const same = (a: string) => a.trim().toLowerCase() === name.trim().toLowerCase();
      const own = (r: FestaRow) => same(r.name) && r.rank === p.rank && r.points === p.points;
      // 1st place down to the player: the top 10 and the rows around the player, each once, the player's own row last
      const seen = new Set<string>();
      const listed = [...p.top, ...p.around]
        .filter((r) => !own(r) && (r.rank < p.rank || (r.rank === p.rank && r.points >= p.points)))
        .filter((r) => (seen.has(`${r.rank}|${r.name}`) ? false : (seen.add(`${r.rank}|${r.name}`), true)))
        .sort((a, b) => a.rank - b.rank || b.points - a.points);
      const tenth = p.top.length >= 10 ? p.top[9].points : null;
      const head = p.rank <= 10 || tenth === null ? T.rankHead(T.ordinal(p.rank)) : T.rankShort(tenth - p.points);
      const nearest = listed[listed.length - 1];
      const gap = p.kept ? T.rankKept(p.points) : nearest ? T.rankBehind(Math.max(0, nearest.points - p.points), T.ordinal(nearest.rank)) : T.RANK.top;
      const row = (r: FestaRow, me = false) =>
        `<li class="${me ? "fs-me" : ""}"${me ? ' aria-current="true"' : ""}><span class="fs-rank-place">${Number(r.rank)}</span><span class="fs-rank-name">${esc(r.name)}</span><b>${fmt(r.points)}</b></li>`;
      box.innerHTML = `${note(head, gap)}<ol class="fs-rank-rows" tabindex="0" aria-label="${esc(T.RANK.listLabel)}">${listed.map((r) => row(r)).join("")}${row({ rank: p.rank, name, points: p.points, stars: 0 }, true)}</ol>${listed.length + 1 > 3 ? `<p class="fs-rank-hint">${esc(T.RANK.scrollHint)}</p>` : ""}`;
      const list = box.querySelector<HTMLElement>(".fs-rank-rows");
      if (list) list.scrollTop = list.scrollHeight;
    }
  }

  /** Section 45.2: the feedback, as Panjim's last card's right column. */
  private feedbackHtml(): string {
    const a = this.answers;
    if (this.feedbackSent) return `<h3 class="fs-fb-title">${esc(T.FEEDBACK_TITLE)}</h3><p class="fs-fb-thanks" role="status" tabindex="-1">${esc(T.THANKS)}</p>`;
    const stars = (key: string, value: number | undefined) =>
      [1, 2, 3, 4, 5].map((n) => `<button type="button" class="fs-fb-star${value !== undefined && n <= value ? " fs-on" : ""}" data-key="${key}" data-value="${n}" aria-label="${esc(T.rateLabel(n))}" aria-pressed="${value === n}">★</button>`).join("");
    const questions = T.QUESTIONS.map((q, i) => {
      const key = `q${i + 1}` as "q1";
      return `<div class="fs-fb-row"><span class="fs-fb-q" id="fs-fb-${key}">${esc(q)}</span><div class="fs-fb-stars" role="group" aria-labelledby="fs-fb-${key}">${stars(key, a[key])}</div></div>`;
    }).join("");
    return `<h3 class="fs-fb-title">${esc(T.FEEDBACK_TITLE)}</h3>
      <p class="fs-fb-line">${esc(T.FEEDBACK_LINE)}</p>
      <div class="fs-fb-questions">${questions}</div>
      <p class="fs-fb-ends" aria-hidden="true"><span>${esc(T.SCALE_LOW)}</span><span>${esc(T.SCALE_HIGH)}</span></p>
      <label class="fs-fb-remember"><span>${esc(T.REMEMBER_LABEL)}</span><input type="text" class="fs-fb-remember-field" maxlength="${T.REMEMBER_MAX}" autocomplete="off" value="${esc(a.remember ?? "")}"></label>
      <fieldset class="fs-fb-age"><legend>${esc(T.AGE_LABEL)}</legend><div class="fs-fb-age-boxes">${T.AGE_GROUPS.map((g) => `<label class="fs-fb-age-box"><input type="checkbox" value="${g.code}"${a.age === g.code ? " checked" : ""}><span>${esc(g.label)}</span></label>`).join("")}</div></fieldset>
      <button type="submit" class="fs-btn fs-btn-jade fs-fb-submit">${esc(T.SUBMIT)}</button>`;
  }

  private wireFeedback(): void {
    const form = this.layer.querySelector<HTMLFormElement>(".fs-fb");
    if (!form) return;
    form.querySelectorAll<HTMLButtonElement>(".fs-fb-star").forEach((b) =>
      b.addEventListener("click", () => {
        const key = b.dataset.key as "q1";
        const value = Number(b.dataset.value);
        this.answers[key] = value;
        form.querySelectorAll<HTMLButtonElement>(`.fs-fb-star[data-key="${key}"]`).forEach((o) => {
          const n = Number(o.dataset.value);
          o.classList.toggle("fs-on", n <= value);
          o.setAttribute("aria-pressed", String(n === value));
        });
      })
    );
    const remember = form.querySelector<HTMLInputElement>(".fs-fb-remember-field");
    remember?.addEventListener("input", () => {
      const v = remember.value.replace(/\s+/g, " ").trim().slice(0, T.REMEMBER_MAX);
      if (v) this.answers.remember = v;
      else delete this.answers.remember;
    });
    // one age box at most: ticking another unticks the first
    form.querySelectorAll<HTMLInputElement>(".fs-fb-age-box input").forEach((box) =>
      box.addEventListener("change", () => {
        if (box.checked) {
          this.answers.age = box.value;
          form.querySelectorAll<HTMLInputElement>(".fs-fb-age-box input").forEach((o) => (o.checked = o === box));
        } else if (this.answers.age === box.value) delete this.answers.age;
      })
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      // everything is optional: an empty form is a submission too
      this.sendFeedback(true);
      form.innerHTML = this.feedbackHtml();
      // Review: focus stays on the card (the button it was on is gone) and the thanks is announced
      form.querySelector<HTMLElement>(".fs-fb-thanks")?.focus({ preventScroll: true });
    });
  }

  /** Sends what the card holds, once: on Submit feedback (even empty), or on Try again or Next player if anything was answered. */
  private sendFeedback(submitted = false): void {
    if (this.feedbackSent || (!submitted && !Object.keys(this.answers).length)) return;
    this.feedbackSent = true;
    // This day's id and answers now, sent once the server has recorded the day (Panjim's feedback endpoint takes a form
    // only for a day it has recorded), however long that takes and whatever screen comes next.
    const runId = this.runId;
    const answers = { ...this.answers };
    const post = this.dayPost;
    if (!post || post.runId !== runId) return;
    void post.reply.then((r) => {
      if (r) postFestaFeedback(runId, answers, feedbackTag(this.test, r.tag));
    });
  }

  private nextPlayer(): void {
    this.sendFeedback();
    this.pointsSoFar = 0;
    void this.refreshTop();
    this.showStart();
  }

  // ---------------------------------------------------------------- screen (10): the Festa board

  private async showBoard(): Promise<void> {
    const back = this.screen;
    this.screen = "board";
    this.clearLayer();
    this.maya.show(false);
    this.layer.classList.add("fs-dim");
    const day = resolveDay(this.day, this.plan);
    const p = this.place && this.place !== "pending" ? this.place : await festaPlace(day.points);
    const top = p?.top ?? (await festaTop());
    // An idle reset (or any other screen) while the board was asked: nothing to draw.
    if (this.screen !== "board") return;
    const mine = this.name && p && !p.tagged ? p.rank : -1;
    const row = (r: FestaRow, you: boolean) =>
      `<li class="fs-board-row ${you ? "fs-you" : ""}"><span class="fs-rank">${r.rank}</span><span class="fs-name">${you ? `${esc(T.YOU)} ` : ""}${esc(r.name)}</span><span class="fs-pts">${fmt(r.points)}</span></li>`;
    let list = "";
    if (!top) list = `<p class="fs-board-note">${esc(T.BOARD_OFFLINE)}</p>`;
    else if (!top.length) list = `<p class="fs-board-note">${esc(T.BOARD_EMPTY)}</p>`;
    else {
      const items = top.slice(0, 10).map((r) => row(r, r.rank === mine && r.name === this.name));
      if (mine > 10 && p) items.push(`<li class="fs-board-gap" aria-hidden="true">…</li>`, ...p.around.map((r) => row(r, r.rank === mine && r.name === this.name)));
      list = `<ol class="fs-board-list">${items.join("")}</ol>`;
    }
    this.layer.innerHTML = `<section class="fs-card fs-board" role="dialog" aria-labelledby="fs-board-title"><header class="fs-board-head"><p>${esc(T.FESTA)}</p><h1 id="fs-board-title">${esc(T.BOARD_TITLE)}</h1></header>
      <div class="fs-board-body"><p class="fs-body">${esc(T.BOARD_INTRO)}</p>${list}<button type="button" class="fs-btn fs-btn-line fs-back">${esc(T.BACK)}</button></div></section>`;
    const listEl = this.layer.querySelector(".fs-board-list");
    if (listEl) {
      // Opens at 1st place, then scrolls to the player's row.
      listEl.scrollTop = 0;
      const you = listEl.querySelector(".fs-you");
      if (you) window.setTimeout(() => you.scrollIntoView({ block: "nearest", behavior: "smooth" }), 700);
    }
    this.layer.querySelector(".fs-back")!.addEventListener("click", () => {
      if (back === "last") this.showLast();
      else this.showStart();
    });
  }

  // ---------------------------------------------------------------- screen (5): the three actions card

  private showActionsCard(): void {
    this.closeCard();
    const over = document.createElement("div");
    over.className = "fs-actions-over";
    over.setAttribute("role", "dialog");
    over.setAttribute("aria-labelledby", "fs-actions-title");
    over.innerHTML = `<div class="fs-actions"><p class="fs-kicker">${esc(T.BUILDS_KICKER)}</p><h1 class="fs-h1" id="fs-actions-title">${esc(T.BUILDS_TITLE)}</h1>
      <div class="fs-action-cards">${ACTION_KINDS
        .map((k) => {
          const c = T.ACTION_COPY[k];
          return `<article class="fs-card fs-action-card"><img alt="" src="${this.actionPictures[k] ?? ""}"><div><h2 class="fs-h2">${esc(c.verb)}</h2><span class="fs-chip">${esc(c.where)}</span><p class="fs-body">${esc(c.body)}</p>${this.prosCons(k)}<p class="fs-small">${esc(c.rule)}</p></div></article>`;
        })
        .join("")}</div>
      <p class="fs-card fs-already"><b>${esc(T.ALREADY_THERE)}</b> ${esc(T.ALREADY_THERE_LINE)} <b>${esc(T.NOT_BUILDABLE_HEAD)}</b> ${esc(T.NOT_BUILDABLE_LINE)}</p>
      <button type="button" class="fs-btn fs-btn-coral fs-close">${esc(T.CLOSE)}</button></div>`;
    const close = () => {
      over.remove();
      window.removeEventListener("keydown", onKey);
      if (this.closeHelp === close) this.closeHelp = null;
    };
    this.closeHelp?.();
    this.closeHelp = close;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    over.querySelector(".fs-close")!.addEventListener("click", close);
    over.addEventListener("click", (e) => {
      if (e.target === over) close();
    });
    this.ui.appendChild(over);
    (over.querySelector(".fs-close") as HTMLButtonElement).focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- the stall (Section 42.7)

  /** Section 42.7, the stall (#/festa?kiosk=1): full screen on the first tap, the cursor hidden after 5 s still, the idle reset. */
  private startKiosk(): void {
    this.root.classList.add("fs-kiosk");
    let timer = 0;
    const wake = () => {
      this.root.classList.remove("fs-cursor-off");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => this.root.classList.add("fs-cursor-off"), 5000);
    };
    for (const ev of ["pointermove", "pointerdown", "keydown"]) window.addEventListener(ev, wake, { passive: true });
    wake();
    this.startIdle();
  }

  private stopIdle: (() => void) | null = null;

  /** After 3 minutes with no input (a 30 s "Still there?" first), back to the start card for the next player. */
  private startIdle(): void {
    this.stopIdle?.();
    const idle = new IdleReset(
      () => {
        this.sendFeedback();
        this.hideIdleWarn();
        this.pointsSoFar = 0;
        void this.refreshTop();
        this.showStart();
        // A new clock for the next player.
        window.setTimeout(() => this.startIdle(), 0);
      },
      () => this.screen === "flood",
      undefined,
      Date.now(),
      (left) => (left === null ? this.hideIdleWarn() : this.showIdleWarn(left))
    );
    this.stopIdle = watchIdle(idle);
  }

  private showIdleWarn(left: number): void {
    if (!this.idleWarn) {
      this.idleWarn = document.createElement("div");
      this.idleWarn.className = "fs-idle";
      this.idleWarn.setAttribute("role", "alertdialog");
      this.ui.appendChild(this.idleWarn);
    }
    this.idleWarn.innerHTML = `<div class="fs-card"><h2 class="fs-h2">${esc(T.STILL_THERE)}</h2><p class="fs-body">${esc(T.stillThereLine(left))}</p></div>`;
  }

  private hideIdleWarn(): void {
    this.idleWarn?.remove();
    this.idleWarn = null;
  }

  private enterFullscreen(): void {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) void document.documentElement.requestFullscreen().catch(() => undefined);
  }

  private buntingSvg(): string {
    const colours = ["#ff5fa2", "#ffd23f", "#18a77f", "#3d8ff0", "#ff7a59", "#9b6bff"];
    const flags = Array.from({ length: 34 }, (_, i) => {
      const x = 12 + i * 42;
      const y = 8 + Math.sin((i / 33) * Math.PI) * 18;
      return `<path d="M${x} ${y} l20 0 l-10 22z" fill="${colours[i % colours.length]}"/>`;
    }).join("");
    return `<svg viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 6 Q720 52 1440 6" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>${flags}</svg>`;
  }
}
