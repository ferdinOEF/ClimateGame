import * as THREE from "three";
import { NameCard } from "@ui/panjim/nameCard";
import { GettingReady } from "@ui/panjim/gettingReady";
import { fetchTop } from "@services/board";
import { testTag } from "@services/testTag";
import { getPlayerName, setPlayerName } from "@services/playerName";
import { createScene } from "@render/scene";
import { TerrainMeshManager, dim as dimTile } from "@render/terrainMeshManager";
import { ElementMeshManager } from "@render/elementMeshManager";
import { ElementReactions, releaseSharedReactionMaterials } from "@render/elementReactions";
import { HazardOverlayManager, FLOOD_OVERLAY_COLORS, CYCLONE_OVERLAY_COLORS, type HazardKind } from "@render/floodOverlayManager";
import { CloudLayerManager } from "@render/cloudLayerManager";
import { BoardSkirtManager } from "@render/boardSkirtManager";
import { WaterSurface, buildWaterTexture } from "@render/waterSurface";
import { CreekVisual } from "@render/creekVisual";
import { creekBankTiles } from "@core/creek";
import { axialDistance as hexDistance } from "@core/hex";
import { FpsReadout, fpsReadoutOn } from "@ui/panjim/fpsReadout";
import { CreekChip } from "@ui/panjim/creekChip";
import { playDredgeMoment } from "./dredgeMoment";
import { BuildableOverlay } from "@render/buildableOverlay";
import { boardSignature, buildFamilies, type CreekMarks } from "@core/buildableTiles";
import { WaveFrontManager } from "@render/waveFrontManager";
import { StormManager } from "@render/stormManager";
import { StormWater } from "@render/storm/stormWater";
import { StormSky } from "@render/storm/stormSky";
import { StormDirector } from "./stormDirector";
import { StormSound } from "@ui/stormSound";
import { combinedDepth as combinedDepthAt } from "@core/hazard";
import { MonumentMeshManager, releaseSharedMonumentMaterials } from "@render/monumentMeshManager";
import { landmarkDamageSoFar } from "@core/landmarkDamage";
import { BuildFlourish } from "@render/buildFlourish";
import { BuildPuff } from "@render/buildPuff";
import { TileHover } from "@render/tileHover";
import { WildlifeDirector } from "@render/wildlife";
import { KhazanPeople } from "@render/khazanPeople";
import { ObjectivePulse } from "@render/objectivePulse";
import { nextPulseTile } from "@core/keyboardTiles";
import { IdleReset, watchIdle } from "./idleReset";
import { GuidedStart } from "./guidedStart";
import { guideDune, guideShouldRun, guideTiles } from "@core/guide";
import { CARD_LINES, CARD_NAME, TUTORIAL_CARD_LINES, cardBiodiversity } from "@ui/panjim/defenceCards";
import { ForecastOutline } from "@render/forecastOutline";
import { ForecastConeOverlay } from "@render/forecastConeOverlay";
import { GameState, type StartingElementSeed } from "@core/gameState";
import { ELEMENT_BY_ID, type ElementDef } from "@core/elements";
import { answersHazard, crackedNote, isCracked } from "@core/hazardModel";
import { axialKey, axialToWorld, neighbor, worldToAxial, type AxialCoord } from "@core/hex";
import { TERRAIN_BY_ID } from "@core/terrain";
import { releaseOverlayPlaceholder } from "@render/mapOverlayShader";
import { releaseRuinGeometries } from "@render/ruinGeometry";
import { facingAngle } from "@render/defenceGeometry";
import { buildingGeometry, releaseTownGeometries } from "@render/townGeometry";
import { resolveMonsoonFlood, resolveCyclone, type HazardResult } from "@core/hazard";
import { Hud } from "@ui/hud";
import { BuildPopover, type PopoverOption } from "@ui/buildPopover";
import { HazardTestPanel } from "@ui/hazardTestPanel";
import { closeSources } from "@ui/sourcesScreen";
import { audioStateForTest, playSound } from "@ui/audioHooks";
import { BuildSounds, playSample, preloadSamples } from "@ui/sampleBank";
import { music } from "@ui/music";
import { ObjectivesPanel } from "@ui/objectivesPanel";
import { TutorialCoach } from "@ui/tutorialCoach";
import { MapLabelLayer, labelsForMap } from "@ui/mapLabels";
import { RiskIntroFx, type ScreenPolygon } from "@ui/riskIntroFx";
import { MapAttribution } from "@ui/attribution";
import { qaHooksOn, SHOW_MAYA } from "@services/features";
import { TILE_NOTES } from "@ui/panjim/defenceCards";
import { MapLayerControl } from "@ui/mapLayerControl";
import { HeatOverlay } from "@render/heatOverlay";
import { TownDecor } from "@render/townDecor";
import { AmbientLife } from "@render/ambientLife";
import { nearestHouse, townLayout, WALL_COLOURS, ROOF_COLOURS } from "@levels/townLayout";
import { Tooltips, buildWhat, tooltipText, missingTooltips } from "@ui/tooltip";
import { StormReport } from "@ui/stormReport";
// `SessionResult` is defined in @core/levelScore (it is expressed purely
// in core types) and re-exported here, so callers that think of it as
// "what a session returns" can still import it from this module.
import { computeLevelScore, type SessionResult } from "@core/levelScore";
export type { SessionResult } from "@core/levelScore";
import { allComplete, evaluateObjectives } from "@core/objectives";
import { RunTracker } from "@core/runStats";
import { hashSeed, Rng } from "@core/rng";
import { Telemetry } from "@core/telemetry";
import { PanjimController } from "./panjimController";
import { panjimHelpHtml } from "@ui/panjim/panjimHelp";
import { howToPlayModel } from "@ui/panjim/howToPlay";
import { BUILD_TAGS_MS } from "@ui/panjim/buildMoment";
import { GhostWater } from "@render/ghostWater";

/** Section 48.6: the build moment's flash on the tile. */
const BUILD_FLASH = new THREE.Color("#fff6d8");
import { ModalStack, STORM_WAITS_FOR } from "@ui/panjim/modalStack";
import type { LevelDef } from "@levels/levels";
import { mapForLevel, tilesForLevel } from "@levels/levelMap";
import { boardSetup } from "@levels/balance";
import { MapPins } from "@ui/panjim/mapPins";
import { AreaOutline } from "@render/areaOutline";
import { LeaveConfirm } from "@ui/panjim/leaveConfirm";
import { greyColor, sceneryGreyLevels } from "@render/sceneryGrey";
import startingStateData from "@data/startingState.json";

/** Section 49.6: how far round Altinho's label its terraces reach (hexes). */
const ALTINHO_TERRACE_HEX = 3;

interface StartingStateFile {
  startingCoin: number;
  startingPopulation: number;
  prebuiltHouses: AxialCoord[];
}
const STARTING_STATE = startingStateData as StartingStateFile;

/**
 * One playable attempt at one level.
 *
 * This was the whole game as a top-level module: it built a scene on
 * import, read fixed hazard constants, and ran until the tab closed. The
 * campaign needs the opposite — a session that is configured by a
 * `LevelDef`, can be torn down cleanly, and reports how it went so the app
 * shell can score it and move the player on.
 *
 * So the body below is the original game loop, near-verbatim, with three
 * structural changes and nothing else:
 *
 *   1. It is a function, so the campaign can start a fresh one per level
 *      and `dispose()` the previous one (see the handle returned at the
 *      bottom). Everything that used to be a module-level `const`/`let` is
 *      now a local of this function, which is what makes two sequential
 *      runs genuinely independent rather than sharing stale state.
 *   2. Every hazard number that used to be a module constant now comes
 *      from `level.hazards`. That is the entire level system: pacing and
 *      severity per level, no per-level branching anywhere.
 *   3. Severity is rolled from a seeded `Rng` keyed on the level id rather
 *      than `Math.random()`, so every player faces the same storms on the
 *      same level. See src/core/rng.ts for why a shared leaderboard makes
 *      that mandatory rather than merely tidy.
 *
 * The hazard resolution, telegraph, preview, wave-front and popover logic
 * underneath are untouched.
 */
export interface GameSessionOptions {
  container: HTMLElement;
  level: LevelDef;
  /** Fired once, when the run ends either way. The shell owns what happens next (scoring screen, progression, leaderboard). */
  onFinished: (result: SessionResult) => void;
  /** The player chose to leave mid-run. No result — an abandoned run is not scored. */
  onExit: () => void;
  /** ☰ → Start again (Section 16 B3): the same level afresh, from its start popup. Absent: leaves instead. */
  onRestart?: () => void;
  /** Section 30.12: 3 minutes with no input (not in a storm): back to the menu. Absent: leaves as onExit. */
  onIdle?: () => void;
  /** Section 39.4: started by Restart (☰ Start again, the last card's Play again): no guided start. */
  restarted?: boolean;
}

export interface GameSessionHandle {
  /** Stops the render loop, clears pending timers and detaches every listener. Safe to call twice. */
  dispose: () => void;
}

/** Whether the player has asked for reduced motion. Wrapped for environments without matchMedia. */
function prefersReducedMotionNow(): boolean {
  try {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/**
 * Section 51: the way in never holds the page for long. The session is built in a few stages, each handed back to
 * the browser before the next (`pause`), behind "Getting Panjim ready". The handle comes back at once; disposed before
 * the build has finished, the build stops at its next stage and frees what it made (the scene and its WebGL context).
 */
export function startGameSession(options: GameSessionOptions): GameSessionHandle {
  let handle: GameSessionHandle | null = null;
  let cancelled = false;
  const pause = (): Promise<boolean> =>
    new Promise((resolve) => {
      window.setTimeout(() => resolve(cancelled), 0);
    });
  void buildGameSession(options, pause).then(
    (built) => {
      if (!built) return;
      if (cancelled) built.dispose();
      else handle = built;
    },
    (error: unknown) => {
      // A build that fails is reported, never swallowed.
      console.error(error);
    }
  );
  return {
    dispose: () => {
      cancelled = true;
      handle?.dispose();
      handle = null;
    }
  };
}

/** The session, built in stages; null if it was disposed while it was being built. */
async function buildGameSession(options: GameSessionOptions, pause: () => Promise<boolean>): Promise<GameSessionHandle | null> {
  performance.mark("wayin:s0-start");
  /** Section 49.1: when the session started, for the board_ready telemetry. */
  const sessionStartMs = performance.now();
  // Section 34b.10: the test hooks and the telemetry's console lines, for the QA tools only.
  const qaHooks = qaHooksOn();
  const { container, level } = options;
  const {
    scene,
    camera,
    renderer,
    sun,
    start,
    focusOn,
    fitTo,
    keepClearOf,
    setPanBounds,
    setShake,
    focusPoint,
    cameraDistance,
    glideTo,
    wasDrag,
    frameStats,
    zoomBy,
    setHome,
    setZoomKeysBlocked,
    zoomLimits,
    zoomTargetDistance,
    dispose: disposeScene,
    setShadowQuality,
    prepare: prepareScene,
    isPreparing
  } = createScene(container);
  performance.mark("wayin:s1-scene");
  if (await pause()) {
    disposeScene();
    return null;
  }

  // Severity rolls come from here, never Math.random() — seeded on the
  // level id so the sequence is identical for every player on this level.
  const rng = new Rng(hashSeed(level.id));
  const runTracker = new RunTracker();
  /**
   * Local play telemetry (see @core/telemetry): mirrored to the console and to
   * `window.__telemetry`, never sent anywhere.
   */
  const telemetry = new Telemetry(
    () => performance.now(),
    // Section 34b.10: the console lines only for the QA tools (a development build, or ?qa=1).
    (event) => {
      if (qaHooks) console.info(`[telemetry] ${event.name} t=${event.t}ms`, event.data);
    },
    { levelId: level.id }
  );

  /**
   * The place this level is played on, and its tiles (see @levels/levelMap).
   * The tutorial is a 63-tile teaching diagram; every other level is a real
   * stretch of the Goan coast at 400-520 m per hex.
   *
   * Everything downstream — the game state, the terrain meshes, the Ghats
   * backdrop, hazard propagation, the camera — is built from THIS list rather
   * than from a module-level constant, which is what makes two levels on two
   * different coasts genuinely different boards.
   */
  const levelMap = mapForLevel(level);
  const levelTiles = tilesForLevel(level);

  /**
   * The pre-built houses that actually exist on THIS map.
   *
   * `startingState.json` holds one fixed set of coordinates, authored against
   * the original single coastline. Now that each level has its own map, those
   * coordinates may name tiles this map does not have — and seeding an
   * element onto a tile that is not on the board puts the game state and the
   * render state permanently out of step: `GameState` would hold an element
   * at a coord `TerrainMeshManager` has no height for. Filtering here is what
   * makes the shared starting state safe to carry across maps of different
   * shapes. (The list is empty today, so this is guarding the next edit to
   * that file rather than a live fault.)
   */
  const presentTileKeys = new Set(levelTiles.map((tile) => `${tile.coord.q},${tile.coord.r}`));
  const prebuiltHouses = STARTING_STATE.prebuiltHouses.filter((coord) =>
    presentTileKeys.has(`${coord.q},${coord.r}`)
  );
  /**
   * The level's own board setup (levels/balance.ts): on Panjim 2050 a House on
   * every land tile without a monument, their effects scaled, House off the
   * build menu, and the open sea out of bounds. Empty on other levels.
   */
  const setup = boardSetup(level, levelMap);
  const startingElements: StartingElementSeed[] = [
    ...prebuiltHouses.map((coord) => ({ coord, elementId: "house" })),
    ...setup.startingElements
  ];

  /**
   * Every timer this session starts, so `dispose()` can cancel them.
   * Hazard resolution schedules work hundreds of milliseconds out (the
   * arrival beat, each tile's staggered reveal, the aftermath summary); a
   * player who quits to the menu mid-storm would otherwise have those
   * callbacks fire into a torn-down scene.
   */
  const timers = new Set<number>();
  function later(fn: () => void, ms: number): void {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  }

  /** Set once the run has ended, so a late hazard callback cannot finish it a second time or reopen input. */
  let sessionFinished = false;

  // Declared this early (rather than down with the rest of Section 10's dev
  // hooks) so the Test Hazards panel's own construction, below, can gate on
  // it too — STEP_PROMPT_hazard_mechanics_fixes.md Bug 3: same "no visible
  // affordance without an explicit URL param" bar every other dev tool here
  // already holds itself to (see devAutoBuild's own comment further down).
  const params = new URLSearchParams(location.search);

  /** Section 48.1: Panjim's golden hour board: one water surface, one ground, the sun's shadows. */
  const goldenHour = level.timeModel === "years" && Boolean(level.timeline);
  const terrain = new TerrainMeshManager({ goldenHour });
  // Panaji (Section 14): the estuary a dark slate tidal water, clearly apart from the sea's bright turquoise and from the fields.
  if (level.timeModel === "years" && level.timeline) terrain.colorOverrides.set("estuary", new THREE.Color("#2c5560"));
  // Panaji (Section 14): the redrawn defences with their rings and shader motion; the Tutorial keeps its own.
  const redrawnDefences = level.timeModel === "years" && Boolean(level.timeline);
  const elements = new ElementMeshManager({ redrawnDefences });
  // STEP_PROMPT_hazard_science.md Section 6: one shared manager (not a
  // separate instance per hazard type) so it can tell whether a tile is
  // CURRENTLY showing the other hazard's overlay and blend to a genuine
  // compound color — see floodOverlayManager.ts's own comment.
  const hazardOverlay = new HazardOverlayManager(FLOOD_OVERLAY_COLORS, CYCLONE_OVERLAY_COLORS);
  const cloudLayer = new CloudLayerManager();
  // Purely cosmetic and never fed into GameState: the ground past the edge of
  // play, so the board dissolves into sea and hills instead of ending in a
  // cut. Replaces the old four-column Ghats backdrop — see the manager.
  const boardSkirt = new BoardSkirtManager(levelTiles, terrain.overlayUniforms, levelMap.skirtOpenSeaWestFromRow, { clean: redrawnDefences, colors: terrain.colorOverrides, goldenHour });
  if (await pause()) {
    disposeScene();
    return null;
  }
  /** Section 48.1: the sea, the Mandovi, the estuary and the creek as one surface. */
  // Section 51: its texture computed a phase at a time, the page handed back between phases.
  const waterTexture = goldenHour ? await buildWaterTexture(levelTiles, 1.0, pause, levelMap.skirtOpenSeaWestFromRow) : null;
  if (goldenHour && !waterTexture) {
    disposeScene();
    return null;
  }
  const waterSurface = goldenHour && waterTexture ? new WaterSurface(levelTiles, 1.0, levelMap.skirtOpenSeaWestFromRow, waterTexture) : null;
  if (await pause()) {
    disposeScene();
    return null;
  }
  if (waterSurface) {
    waterSurface.setReducedMotion(prefersReducedMotionNow());
    scene.add(waterSurface.mesh);
  }
  // STEP_PROMPT_ghats_wave_demo.md Section 2/3: the wave-front spectacle —
  // layered on top of hazardOverlay's own per-tile reveals, not a
  // replacement for them (see WaveFrontManager's own comment).
  const waveFront = new WaveFrontManager();
  /**
   * Rain, a darkening sky, lightning, wind and the impact tremor — see
   * StormManager. Driven by one intensity dial that the telegraph raises
   * gradually and the hazard itself pins at maximum, so the weather is a
   * readable countdown rather than a surprise.
   */
  const storm = new StormManager({ scene, sun });
  /** The ring that spreads across a tile as something lands on it — see BuildFlourish. */
  const buildFlourish = new BuildFlourish();
  // Section 14: a puff in the defence's own material when one is built (Panaji only).
  const buildPuff = redrawnDefences ? new BuildPuff() : null;
  /**
   * The creatures and props each element shows: a kingfisher off a mangrove,
   * a cat on a house step. They play on their own, on a staggered timer per
   * element, and a tap on a built tile plays one on top. Reads the board from
   * `elements` every frame, so builds, storm losses, removals and a board
   * reset need no extra wiring; a new level is a new session and so a fresh
   * scheduler. Monuments live in their own manager and never react.
   */
  const reactions = new ElementReactions();
  reactions.setAmbientSource(() => elements.placedElements());
  scene.add(terrain.group);
  scene.add(elements.group);
  scene.add(hazardOverlay.mesh);
  scene.add(cloudLayer.group);
  scene.add(boardSkirt.group);
  scene.add(waveFront.group);
  scene.add(storm.group);
  scene.add(buildFlourish.group);
  if (buildPuff) scene.add(buildPuff.points);
  /*
   * Section 14 (Panaji): calm-year wildlife from the defences on screen — a
   * kingfisher, an egret and an otter from the mangroves, fish and prawns from
   * the khazans' ponds. One moment every 6–10 s at most; never over Maya, the
   * HUD or an open card; flushed when a storm begins; off on Low quality.
   * Section 18: Indian Ocean humpback dolphins in the open water (the Mandovi,
   * the bay, the sea: river and coast tiles, never land, wetland or a khazan,
   * nor a tile with something built on it). With calm motion only they come,
   * fewer and gentler. Ambience only.
   */
  const DOLPHIN_TERRAIN = new Set(["coast", "river"]);
  const dolphinWaterKeys = new Set(levelTiles.filter((tile) => DOLPHIN_TERRAIN.has(tile.terrainId)).map((tile) => `${tile.coord.q},${tile.coord.r}`));
  /** Each open water tile's key and its centre on the water's surface, worked out once. */
  let dolphinWaterTilesCache: { key: string; point: { x: number; y: number; z: number } }[] | null = null;
  const dolphinWaterTilesOnce = (): { key: string; point: { x: number; y: number; z: number } }[] =>
    (dolphinWaterTilesCache ??= [...dolphinWaterKeys].map((key) => {
      const [q, r] = key.split(",").map(Number);
      const { x, z } = axialToWorld({ q, r }, 1.0);
      return { key, point: { x, y: terrain.heightAt({ q, r }), z } };
    }));
  const isDolphinWater = (x: number, z: number): boolean => {
    const { q, r } = worldToAxial(x, z, 1.0);
    const key = `${q},${r}`;
    return dolphinWaterKeys.has(key) && !state.elements.has(key);
  };
  const WILDLIFE_AVOID = [".maya-figure-wrap", ".maya-bubble:not([hidden])", ".hud-panel", ".panjim-clock", ".get-ready", ".map-corner", ".hud-chrome", ".build-popover", ".result-cards:not([hidden])", ".brief-card", ".help-card", ".field-guide-card", ".leave-confirm", ".empty-prompt"];
  const WILDLIFE_AVOID_SELECTOR = WILDLIFE_AVOID.join(",");
  type Rect = { left: number; top: number; right: number; bottom: number };
  const avoidCache: { at: number; rects: Rect[]; pool: Rect[] } = { at: -Infinity, rects: [], pool: [] };
  const wildlife = redrawnDefences
    ? new WildlifeDirector({
        scene,
        camera,
        viewport: () => ({ width: renderer.domElement.clientWidth, height: renderer.domElement.clientHeight }),
        isWater: isDolphinWater,
        // Read from the page at most every 250 ms, into the same objects: no layout or garbage every frame.
        avoidRects: () => {
          const now = performance.now();
          if (now - avoidCache.at < 250) return avoidCache.rects;
          avoidCache.at = now;
          const origin = renderer.domElement.getBoundingClientRect();
          let n = 0;
          for (const el of document.querySelectorAll<HTMLElement>(WILDLIFE_AVOID_SELECTOR)) {
            const r = el.getBoundingClientRect();
            if (r.width < 1 || r.height < 1) continue;
            const slot = avoidCache.pool[n] ?? (avoidCache.pool[n] = { left: 0, top: 0, right: 0, bottom: 0 });
            slot.left = r.left - origin.left;
            slot.top = r.top - origin.top;
            slot.right = r.right - origin.left;
            slot.bottom = r.bottom - origin.top;
            n++;
          }
          avoidCache.rects.length = 0;
          for (let i = 0; i < n; i++) avoidCache.rects.push(avoidCache.pool[i]);
          return avoidCache.rects;
        }
      })
    : null;
  /** Section 30.12 (festival mode): no input for 3 minutes, not during a storm: back to the menu. */
  // Section 34: the last 30 s before the reset say so; any input cancels it.
  const idleNote = document.createElement("div");
  idleNote.className = "idle-warning";
  // Said once as it appears (polite); the countdown that follows is for the eye only.
  idleNote.setAttribute("role", "status");
  idleNote.setAttribute("aria-live", "polite");
  idleNote.innerHTML = `<span class="idle-warning-text"></span> <span class="idle-warning-count" aria-hidden="true"></span>`;
  idleNote.hidden = true;
  container.appendChild(idleNote);
  const stopIdle = watchIdle(
    new IdleReset(
      () => (options.onIdle ?? options.onExit)(),
      // Section 34: only a storm playing holds the clock; a result card left alone counted as busy and never reset.
      () => Boolean(stormDirector?.playing),
      undefined,
      undefined,
      (left) => {
        const wasHidden = idleNote.hidden;
        idleNote.hidden = left === null;
        if (left === null) return;
        if (wasHidden) idleNote.querySelector(".idle-warning-text")!.textContent = "Still there? The game goes back to the menu soon, for the next visitor. Move the mouse or press a key to keep playing.";
        idleNote.querySelector(".idle-warning-count")!.textContent = `${left} s`;
      }
    )
  );
  /** Section 30.6: people at work in the khazans (transplanters, a net caster). */
  const khazanPeople = redrawnDefences ? new KhazanPeople(scene) : null;
  let wildlifeSourcesAt = -Infinity;
  /** QA only: the wildlife's clock stepped by hand (`__wildlifeStepForTest`) instead of by the frame loop. */
  const wildlifeManual = { on: false, clock: 0 };
  const puffMotion = { reduced: false, low: false };
  /** Section 51: which extras are on (the controller loads them one piece at a time; Low has none). */
  const graphics = { shimmer: false, life: false };
  /** Section 51: the GPU's name (WEBGL_debug_renderer_info), or null where the browser hides it. */
  const gpuName = (): string | null => {
    try {
      const gl = renderer.getContext();
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    } catch {
      return null;
    }
  };
  scene.add(reactions.group);
  /** Panjim 2050: a storm's path while its warning is up — see ForecastOutline. Empty on every other level. */
  const forecastOutline = new ForecastOutline();
  scene.add(forecastOutline.group);
  /**
   * Panjim 2050: the warning heat, one instanced layer over the board (see
   * HeatOverlay). Empty on every other level and outside a storm's last five
   * quarters.
   */
  const heatOverlay = new HeatOverlay(levelTiles.length, prefersReducedMotionNow());
  scene.add(heatOverlay.mesh);
  // Section 48.7: the forecast's ghost water over the next storm's homes at risk.
  const ghostWater = new GhostWater(levelTiles.length, (coord) => terrain.heightAt(coord), prefersReducedMotionNow());
  scene.add(ghostWater.mesh);
  // Section 48.7: a home the storm floods keeps its water and a red outline until the result.
  const floodMarks = new GhostWater(levelTiles.length, (coord) => terrain.heightAt(coord), true, { color: "#6fa8cf", outline: "#d8453a", breathe: false });
  scene.add(floodMarks.mesh);
  if (floodMarks.outline) scene.add(floodMarks.outline);
  const flooded: string[] = [];
  /** Panjim 2050: the forecast cone at the start of each storm's phase (Section 6). Empty on every other level. */
  const coneOverlay = new ForecastConeOverlay(levelTiles.length);
  coneOverlay.reducedMotion = prefersReducedMotionNow();
  scene.add(coneOverlay.group);
  scene.add(coneOverlay.trail);
  /** Section 48.2: the tiles where a build fits, in the colour of what fits (Panjim). */
  const buildableOverlay = goldenHour ? new BuildableOverlay((q, r) => terrain.heightAt({ q, r })) : null;
  if (buildableOverlay) scene.add(buildableOverlay.group);
  /** Section 49.1: the board the overlay last drew (core/buildableTiles.ts `boardSignature`). */
  let buildableSignature = "";
  /** The creek's marks for the overlay (Section 48.4 sets them). */
  let creekMarks: CreekMarks | undefined;
  /** Section 30.9: the objective's tiles still to build pulse until built. */
  const objectivePulse = new ObjectivePulse();
  scene.add(objectivePulse.mesh);
  /** Panjim 2050: the phase's area to protect, kept faintly once the cone has gone (Section 12). */
  const areaOutline = new AreaOutline();
  areaOutline.reducedMotion = prefersReducedMotionNow();
  scene.add(areaOutline.group);
  /** Pins for the places open objectives name, and the "Area protected" note (Section 12). */
  const mapPins = new MapPins(container, (x, y, z) => worldToScreen(x, y, z), () => coneOverlay.arrowHeads);
  /** Section 22.2: the storm arrows' heads on screen, as boxes a little wider than drawn, for the place labels to keep clear of. */
  function arrowHeadBoxes(): { x: number; y: number; w: number; h: number }[] {
    return coneOverlay.arrowHeads.flatMap(({ tip, back }) => {
      const a = worldToScreen(tip.x, tip.y, tip.z);
      const b = worldToScreen(back.x, back.y, back.z);
      if (!a || !b) return [];
      const r = Math.max(10, Math.hypot(a.x - b.x, a.y - b.y) * 0.8);
      const x = Math.min(a.x, b.x) - r;
      const y = Math.min(a.y, b.y) - r;
      return [{ x, y, w: Math.max(a.x, b.x) + r - x, h: Math.max(a.y, b.y) + r - y }];
    });
  }
  /** Section 22.2: past this camera distance (the furthest opening view is 44) the labels tighten a little. */
  const LABELS_FAR_DISTANCE = 46;
  let labelsFar = false;
  /**
   * Panjim 2050's storms: the water (one instanced layer, drawn from the
   * storm's depth field) and the sky (the cyclone's spiral, the flood's rain
   * band, lightning). Both stay empty and hidden until a storm plays; see
   * StormDirector.
   */
  const stormWater = new StormWater(levelTiles.length);
  const stormSky = new StormSky();
  scene.add(stormWater.mesh);
  scene.add(stormSky.group);
  // The lightning flash on screen: never brighter than a quarter, never more than three a second (StormManager rate-limits).
  const stormFlash = document.createElement("div");
  stormFlash.className = "storm-flash";
  stormFlash.setAttribute("aria-hidden", "true");
  container.appendChild(stormFlash);

  /**
   * A spinning storm marker over the coast — Section 5's "spinning storm
   * icon approaching," in-scene, not text. STEP_PROMPT_pacing_telegraph_
   * preview.md: reactivated alongside the rest of the telegraph system
   * (see updateCycloneTelegraph() below) — this was deleted, not just
   * disconnected, when the schedule was removed, so it's rebuilt here from
   * the pre-removal version (git history), not a one-line reconnection.
   */
  const cycloneIcon = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.12, 6, 5),
    new THREE.MeshStandardMaterial({ color: "#3a3440", flatShading: true, roughness: 0.6 })
  );
  cycloneIcon.visible = false;
  cycloneIcon.rotation.x = Math.PI / 2;
  scene.add(cycloneIcon);

  function keysToCoords(keys: Iterable<string>): AxialCoord[] {
    const coords: AxialCoord[] = [];
    for (const key of keys) {
      const [q, r] = key.split(",").map(Number);
      coords.push({ q, r });
    }
    return coords;
  }

  /**
   * v2.1 (Section 4): the terrain map is fixed and pre-generated by
   * /tools/mapgen, not player-drawn. `placed` holds the whole map.
   * STEP_PROMPT_remove_claiming.md: every tile is buildable from turn one —
   * `claimed` is no longer a growing player footprint, it's always exactly
   * `placed`.
   */
  // Starting Coin is the level's, not startingState.json's — it is one of
  // the main difficulty dials (see src/data/levels.json). The pre-built
  // houses and the map itself stay shared across every level.
  const state = new GameState(levelTiles, startingElements, level.startingCoin);
  // Which way each redrawn defence faces (Section 14): its local +x towards the nearest open sea, found
  // ring by ring out from the tile (for a small dam, that is downstream; the khazan keeps its gate to the camera).
  if (redrawnDefences) {
    elements.setFacingResolver((coord, elementId) => {
      if (elementId === "khazan") return 0;
      const here = axialToWorld(coord, 1.0);
      let frontier: AxialCoord[] = [coord];
      const seen = new Set([`${coord.q},${coord.r}`]);
      for (let ring = 1; ring <= 8; ring++) {
        const next: AxialCoord[] = [];
        let dx = 0;
        let dz = 0;
        for (const at of frontier) {
          for (let dir = 0; dir < 6; dir++) {
            const n = neighbor(at, dir);
            const key = `${n.q},${n.r}`;
            if (seen.has(key)) continue;
            seen.add(key);
            next.push(n);
            if (state.placed.get(key)?.terrainId === "coast") {
              const w = axialToWorld(n, 1.0);
              dx += w.x - here.x;
              dz += w.z - here.z;
            }
          }
        }
        if (dx !== 0 || dz !== 0) return facingAngle(dx, dz);
        frontier = next;
      }
      return 0;
    });
  }
  for (const [id, scale] of setup.effectScale) state.effectScale.set(id, scale);
  for (const id of setup.excluded) state.excludedElements.add(id);
  for (const key of setup.unbuildable) state.unbuildable.add(key);
  state.creek = setup.creek;
  // Section 48.4: St Inez creek's look (choked, clean, the moment between) and its HUD chip, on Panjim's board.
  /** Section 50.1: the middle of the Mandovi water beside the creek's mouth tile (null: none beside it). */
  function creekMouthOut(mouthKey: string, creekKeys: ReadonlySet<string>): { x: number; z: number } | undefined {
    const [q, r] = mouthKey.split(",").map(Number);
    const wet: { x: number; z: number }[] = [];
    for (let dir = 0; dir < 6; dir++) {
      const n = neighbor({ q, r }, dir);
      const key = `${n.q},${n.r}`;
      const terrainId = state.placed.get(key)?.terrainId;
      if (creekKeys.has(key) || (terrainId !== "river" && terrainId !== "coast" && terrainId !== "estuary")) continue;
      wet.push(axialToWorld(n, 1.0));
    }
    if (wet.length === 0) return undefined;
    return { x: wet.reduce((a, p) => a + p.x, 0) / wet.length, z: wet.reduce((a, p) => a + p.z, 0) / wet.length };
  }
  // Section 50.1: one channel at the level of its banks (the bed tiles drawn as ground), led out at the mouth toward the
  // Mandovi water beside it.
  const creekVisual = goldenHour && state.creek ? new CreekVisual(state.creek.order.map((key) => { const [q, r] = key.split(",").map(Number); return { q, r }; }), { bankY: terrain.channelGroundY, mouthOut: creekMouthOut(state.creek.order[0], state.creek.keys) }) : null;
  if (creekVisual) terrain.setChannelTiles(state.creek!.keys);
  /** Section 50.1: a tile's drawn top: the creek's bed tiles are drawn at their banks' level, under the channel. */
  const surfaceAt = (coord: AxialCoord): number => (creekVisual && state.creek?.keys.has(`${coord.q},${coord.r}`) ? terrain.channelGroundY : terrain.heightAt(coord));
  if (creekVisual) {
    creekVisual.setReducedMotion(prefersReducedMotionNow());
    creekVisual.setProgress(state.creek!.clean ? 1 : 0);
    scene.add(creekVisual.group);
  }
  let creekPlaying = false;
  const creekChip = creekVisual ? new CreekChip(container, state.creek!.name) : null;
  state.severityCreepPerHazard = level.hazards.severityCreepPerHazard;
  // Section 49.6: flat ground is flat; only Altinho's hill (within ALTINHO_TERRACE_HEX of its label) keeps terraces.
  const altinho = levelMap.localities?.find((l) => l.name === "Altinho");
  if (goldenHour && altinho) terrain.setTerraceArea(new Set(levelTiles.filter((t) => hexDistance(t.coord, altinho) <= ALTINHO_TERRACE_HEX).map((t) => `${t.coord.q},${t.coord.r}`)));
  terrain.loadMap(levelTiles, keysToCoords(state.claimed));
  performance.mark("wayin:s2-terrain");
  if (await pause()) {
    disposeScene();
    return null;
  }
  // Section 49.5: the banks the storm's overflow fills when the creek is choked; after loadMap, so each sits on its
  // tile's top (heightAt reads the placed tiles).
  creekVisual?.setBanks([...creekBankTiles(state)].map((key) => { const [q, r] = key.split(",").map(Number); return { q, r }; }), (coord) => terrain.heightAt(coord));

  /**
   * The map's historic buildings.
   *
   * Built after `terrain.loadMap` because each one has to sit on its tile's
   * actual top surface, which only the terrain manager knows. Their tiles are
   * then marked reserved so nothing can be built on them — the one gameplay
   * consequence a heritage building has here. They are kept out of
   * `state.elements` entirely, so no meter, objective, hazard or achievement
   * can see them (see `GameState.reserved`).
   */
  const town = level.houses?.fillLand ? townLayout(levelMap, level.id, level.houses.openLand) : null;
  /** The tallest of the nearest Houses to a coord, as drawn (for sizing a monument against its street). */
  const neighbourBuilding = (coord: AxialCoord): { w: number; d: number; h: number } | null => {
    if (!town) return null;
    let best: { w: number; d: number; h: number } | null = null;
    for (const { plot } of nearestHouse(town, coord)) {
      const geometry = buildingGeometry(plot.kind);
      geometry.computeBoundingBox();
      const b = geometry.boundingBox!;
      const size = { w: (b.max.x - b.min.x) * plot.scale, d: (b.max.z - b.min.z) * plot.scale, h: b.max.y * plot.scale };
      if (!best || size.h > best.h) best = size;
    }
    return best;
  };
  const monuments = new MonumentMeshManager(
    levelMap.monuments
      // A monument whose tile was cropped away by `mapRadius` would float over
      // nothing. No level crops today; this guards the feature.
      .filter((monument) => presentTileKeys.has(`${monument.q},${monument.r}`))
      .map((monument) => ({
        id: monument.id,
        name: monument.name,
        kind: monument.kind,
        category: monument.category,
        coord: { q: monument.q, r: monument.r }
      })),
    (coord) => terrain.heightAt(coord),
    neighbourBuilding
  );
  scene.add(monuments.group);
  for (const key of monuments.occupiedKeys()) state.reserved.add(key);

  /**
   * The town plan (levels/townLayout.ts), on a level that pre-builds its
   * town: which building kind and colours each House is drawn with, the
   * gardens, and the major roads. Purely how the town looks; the game counts
   * every building as one House.
   */
  let townDecor: TownDecor | null = null;
  let ambientLife: AmbientLife | null = null;
  if (town) {
    const walls = WALL_COLOURS.map((hex) => new THREE.Color(hex));
    const roofs = ROOF_COLOURS.map((hex) => new THREE.Color(hex));
    // North of the Mandovi (scenery): the same houses, quieter (render/sceneryGrey.ts).
    const greyLevels = sceneryGreyLevels(levelTiles);
    // Section 51.2: the north bank of the Mandovi is out of play; its houses are greyed as its tiles are.
    const outOfPlay = new Set(levelTiles.filter((tile) => tile.northBank).map((tile) => `${tile.coord.q},${tile.coord.r}`));
    elements.setStyleResolver((coord) => {
      const plot = town.buildings.get(`${coord.q},${coord.r}`);
      const grey = greyLevels.get(`${coord.q},${coord.r}`) ?? 0;
      const paint = (color: THREE.Color): THREE.Color => (outOfPlay.has(`${coord.q},${coord.r}`) ? dimTile(greyColor(color.clone(), 1)) : grey > 0 ? greyColor(color.clone(), grey) : color);
      return plot
        ? {
            kind: plot.kind,
            wall: paint(walls[plot.wall]),
            roof: paint(roofs[plot.roof]),
            scale: plot.scale,
            turns: plot.turns,
            rotY: plot.rotY,
            fabric: plot.fabric.map((part) => ({ ...part, wall: paint(walls[part.wall]), roof: paint(roofs[part.roof]) }))
          }
        : null;
    });
    const tileTerrain = new Map(levelTiles.map((tile) => [`${tile.coord.q},${tile.coord.r}`, tile.terrainId]));
    townDecor = new TownDecor(town, (coord) => terrain.heightAt(coord), (key) => (outOfPlay.has(key) ? 1 : (greyLevels.get(key) ?? 0)), {
      terrainOf: (key) => tileTerrain.get(key),
      deckY: terrain.height("land")
    });
    scene.add(townDecor.group);
    ambientLife = new AmbientLife(town, levelTiles, (coord) => terrain.heightAt(coord), terrain.height("land"), prefersReducedMotionNow(), levelMap.focus);
    scene.add(ambientLife.group);
    // The gardens join the creature scheduler: pigeons lift out of the trees
    // now and then, under its usual caps (one spawn a frame, a ceiling on how
    // many are out), and at most one garden a second.
    const gardenPoints = [...town.gardens].map((key) => {
      const [q, r] = key.split(",").map(Number);
      const { x, z } = axialToWorld({ q, r }, 1.0);
      return { key: `${key}:garden`, elementId: "garden", x, y: terrain.heightAt({ q, r }), z };
    });
    reactions.setAmbientSource(function* () {
      // Panaji (Section 14): the mangroves' and khazans' wildlife is the 3D director's (render/wildlife), one moment at a time.
      for (const placed of elements.placedElements()) if (!redrawnDefences || (placed.elementId !== "mangrove" && placed.elementId !== "khazan")) yield placed;
      yield* gardenPoints;
    });
    reactions.setAmbientRateCap("garden", 1);
  }

  // Section 4/8's new starting state: the player already owns a small
  // residential cluster of pre-built Houses on Land, inland from the coastal
  // claim — render them in place at boot, no settle animation (they were
  // never "just built," they're already there).
  for (const seed of startingElements) {
    elements.place(seed.coord, seed.elementId, terrain.heightAt(seed.coord));
  }
  // Hundreds of pre-built houses would otherwise keep a cat on screen
  // somewhere every frame; two house reactions a second is plenty.
  if (setup.startingElements.length > 0) reactions.setAmbientRateCap("house", 2);

  // Each map carries its own focus point, chosen when the map was built to
  // put sea, sand, river and town in one frame. A map's (0,0) is wherever its
  // grid happened to centre, which on a georeferenced map is a latitude and
  // longitude, not anywhere a player would want to be looking.
  /** The opening frame's extent, so a staged challenge can hand the camera back where the player started. */
  let openingFit = { width: 20, depth: 20 };
  /**
   * The opening frame: centred on the map's focus point, pulled back far
   * enough to hold the whole board.
   *
   * Measured from the tiles actually in play rather than from the map file's
   * declared grid size, so a level using `mapRadius` to crop a corner is
   * framed on the corner it is playing rather than on the map it came from.
   *
   * The half-tile padding is the tile's own radius: `axialToWorld` returns
   * hex CENTRES, so a bound taken straight from them cuts the outermost ring
   * of tiles in half.
   */
  {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const tile of levelTiles) {
      const { x, z } = axialToWorld(tile.coord, 1.0);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }

    // Centred on the map's own focus point, not the board's geometric centre.
    //
    // Those were the same thing while every board fit on screen, and the
    // geometric centre was the better rule then — anything else put dead space
    // on one side. Panaji is 104 world units across and cannot be framed whole
    // at any readable zoom, so the opening shot has to be a choice about what
    // matters, and the focus point is where each map records that choice.
    //
    // `fitTo` is still given the whole board: it clamps to the camera's
    // maximum when the board is too big, which is the right behaviour — pull
    // back as far as is useful, then stop.
    //
    // `immediate` on both: the opening frame is an establishing shot, not a
    // move. Letting the camera glide in from wherever it was initialised
    // would read as the game correcting a mistake.
    const focus = axialToWorld(levelMap.focus, 1.0);
    focusOn(focus.x, focus.z, true);
    openingFit = { width: maxX - minX + Math.sqrt(3), depth: maxZ - minZ + 2 };
    fitTo(openingFit.width, openingFit.depth, true);
    // Section 34: a drag keeps the board's middle on screen: the target stays over the board (a few tiles of margin).
    setPanBounds({ minX: minX - 4, maxX: maxX + 4, minZ: minZ - 4, maxZ: maxZ + 4 });
    // Section 22.3: Home (or 0) glides back to this opening view.
    setHome(() => {
      focusOn(focus.x, focus.z, false);
      fitTo(openingFit.width, openingFit.depth, false);
    });
  }

  /** Section 33b.5: the pan the last framed view took to keep its points clear of the HUD card and Maya (test hook). */
  let lastKeepClear: { dx: number; dz: number } | null = null;
  /** Section 34b.3: what the camera keeps its points clear of: the HUD card, Maya and her bubble, in container pixels. */
  function cameraObstacles(): { x: number; y: number; w: number; h: number }[] {
    const origin = container.getBoundingClientRect();
    return [...container.querySelectorAll<HTMLElement>(".panjim-clock, .maya-figure-wrap, .maya-badge:not([hidden]), .maya-bubble:not([hidden])")]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => ({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }));
  }
  /** Section 34b.3: a camera move asked for while a build menu or tile card is open, made once it closes. */
  let pendingCameraMove: (() => void) | null = null;
  /**
   * Section 37.5 (A5): the camera holds while the player is choosing. A set move made by the game (after a build: the
   * heat, Get ahead, Maya's place) waits while the pointer is over the board and has moved in the last 1.5 s; it is
   * made once the pointer has been still that long, or at once when the pointer is off the board or over the HUD.
   */
  const POINTER_HOLD_MS = 1500;
  let pointerOnBoard = false;
  let pointerMovedAt = -Infinity;
  renderer.domElement.addEventListener("pointermove", () => {
    pointerOnBoard = true;
    pointerMovedAt = performance.now();
  });
  // Onto the HUD (it lies over the board) or out of the window: the board is not under the pointer.
  renderer.domElement.addEventListener("pointerleave", () => {
    pointerOnBoard = false;
  });
  const pointerChoosing = (now = performance.now()): boolean => pointerOnBoard && now - pointerMovedAt < POINTER_HOLD_MS;
  /**
   * Section 34b.3: the camera's set moves (the heat coming on, Last call, an objective row, O): a glide to `centre`
   * (else the middle of `tiles`), then slid just enough that none of `tiles` sits under the HUD card, Maya or her
   * bubble. Never under an open build menu or tile card: it waits for it to close. Section 37.5: nor under a pointer
   * moving on the board (`pointerChoosing`), unless the player asked for it (`asked`: O, a row of the objective).
   */
  function moveCameraClear(tiles: readonly AxialCoord[], centre?: AxialCoord, asked = false): void {
    if (tiles.length === 0 && !centre) return;
    const move = (): void => {
      const at = centre ?? { q: tiles.reduce((s, t) => s + t.q, 0) / tiles.length, r: tiles.reduce((s, t) => s + t.r, 0) / tiles.length };
      const world = axialToWorld(at, 1.0);
      focusOn(world.x, world.z, false);
      const points = tiles.map((t) => {
        const w = axialToWorld(t, 1.0);
        return { x: w.x, y: terrain.heightAt(t) + 0.4, z: w.z };
      });
      lastKeepClear = points.length ? keepClearOf(points, cameraObstacles()) : null;
    };
    if (buildPopover.isOpen || (!asked && pointerChoosing())) pendingCameraMove = move;
    else {
      pendingCameraMove = null;
      move();
    }
  }

  const hud = new Hud(container, {
    onPreviewToggle: () => toggleHudPreview(),
    onBack: () => options.onExit()
  });
  const buildPopover = new BuildPopover(container);
  /**
   * Hover tooltips for every HUD control (see ui/tooltip.ts; the wording is in
   * src/data/tooltips.json). The shared HUD and the build menu are wired here;
   * Panjim 2050's own controls are wired by its controller.
   */
  const tooltips = new Tooltips(container);
  buildPopover.tooltips = tooltips;
  {
    const q = <T extends HTMLElement>(selector: string): T | null => container.querySelector<T>(selector);
    const attach = (selector: string, key: string, values?: () => Record<string, string | number>): void => {
      const el = q(selector);
      if (el) tooltips.attach(el, key, values);
    };
    attach(".instrument-cluster .coin-row", "coin", () => ({
      coin: Math.round(state.coin),
      income: Math.round(panjim ? panjim.run.income : state.income)
    }));
    attach(".instrument-cluster .income-row", "income");
    attach(".instrument-cluster .resilience-gauge", "resilience");
    const chips = container.querySelectorAll<HTMLElement>(".instrument-cluster .meter-chip");
    ["biodiversity", "carbon", "food", "population"].forEach((key, i) => chips[i] && tooltips.attach(chips[i], key));
    attach(".instrument-cluster .cluster-collapse-toggle", "collapse");
    attach(".instrument-cluster .cluster-pill", "expand");
    attach(".instrument-cluster .preview-toggle", "previewToggle");
    attach(".instrument-cluster .hazard-incoming", "hazardIncoming");
    attach(".hud-chrome .back-button", "back");
    attach(".hud-chrome .help-button", "help");
  }
  /**
   * Panjim 2050's slow changes, redrawn as the years pass: each growing
   * defence's maturity (growth on only: small and pale when planted, full at
   * maturity), and the skyline, whose houses rise a little as the decades
   * pass so 2050 does not look like 2026. Cheap: one pass over the standing
   * elements.
   */
  /** Whether an element is drawn growing: only on Panjim, only with growth on, only for what takes time to grow. */
  // GROWTH_DISABLED_V1: growth and maturity reserved for a future version
  function growsOnClock(def: { matureTurns: number; matureQuarters?: number }): boolean {
    return Boolean(panjim) && state.growthEnabled && (def.matureQuarters ?? def.matureTurns ?? 0) > 0;
  }

  function syncPanjimVisuals(): void {
    if (!panjim) return;
    const age = state.turn / panjim.run.totalYears;
    for (const [key, inst] of state.elements) {
      const def = ELEMENT_BY_ID.get(inst.elementId);
      if (!def) continue;
      const [q, r] = key.split(",").map(Number);
      // GROWTH_DISABLED_V1: growth and maturity reserved for a future version
      if (growsOnClock(def)) elements.setGrowth({ q, r }, state.maturityFraction(inst, def));
      else if (def.kind === "building") elements.setHeightScale({ q, r }, skylineScale(q, r, age));
      // Section 25.1: one the storm broke without its water reaching it (the storm count) is drawn broken too,
      // and Section 26.1: a breakwater broken by age; a seawall or dam 10 years old is drawn cracked.
      if (inst.broken) elements.setBrokenVisual({ q, r });
      else elements.setCrackedVisual({ q, r }, isCracked(def, inst, state.turn));
    }
    // A monument rises with the street round it, so it keeps its standing over its neighbours.
    if (town) {
      monuments.setHeightGrowth((coord) => Math.max(1, ...nearestHouse(town, coord).map(({ key }) => {
        const [q, r] = key.split(",").map(Number);
        return state.elements.get(key)?.elementId === "house" ? skylineScale(q, r, age) : 1;
      })));
    }
  }

  /**
   * How tall a House has grown, as a multiple of its built height. Not every
   * house rises equally: a fixed per-tile share, so the skyline grows uneven,
   * the way a city does.
   */
  function skylineScale(q: number, r: number, age: number): number {
    const share = 0.35 + (((q * 92821) ^ (r * 68917)) & 255) / 255;
    return 1 + age * 0.55 * share;
  }

  /**
   * The live objective checklist.
   *
   * Replaces `EraEndScreen` in this file. That screen answered "the era
   * ended, here is your score", which the app shell now owns (it needs to
   * record progress and submit to the leaderboard before showing anything).
   * What the *session* needs instead is the thing the sandbox never had: a
   * persistent, visible statement of what this level is asking for, ticking
   * off as the player gets there.
   *
   * That is the single biggest engagement change in this pass. A sandbox
   * with no stated goal gives a player nothing to be pulled toward; the same
   * board with three checkable objectives in the corner gives them a reason
   * to make the next move.
   */
  const objectivesPanel = new ObjectivesPanel(container, level, levelMap);
  /** Section 39.4: the guided start, from "Let's Play!" until its last bubble's Got it (null when it is not running). */
  let guide: GuidedStart | null = null;
  /** The tile the build menu was last opened on, for the guide. */
  let guideMenuKey: string | null = null;
  /** The facts of builds made while the guide ran: Maya says them when it ends. */
  const guideFacts: string[] = [];
  // Section 35.3: Play Panjim (never the Tutorial) opens on the name card, before its start popup. The name is kept in
  // memory for this run only (services/playerName.ts).
  // `noname=1` (the QA tools, with the test hooks on only) opens on the start popup as before.
  const skipNameCard = qaHooks && new URLSearchParams(window.location.search).has("noname");
  if (level.timeModel === "years" && !level.tutorial && !skipNameCard) {
    const nameCard = new NameCard(getPlayerName(), fetchTop(), testTag());
    const showPopup = objectivesPanel.showFirst(nameCard.el);
    window.requestAnimationFrame(() => {
      if (nameCard.isOpen) nameCard.focus();
    });
    void nameCard.result.then((name) => {
      if (disposed) return;
      setPlayerName(name);
      showPopup();
    });
  }
  /**
   * The first-warning risk sequence (ui/riskIntroFx.ts): the risk tiles'
   * hexagons, projected to the screen every frame so the sheet stays on the
   * board while the camera moves.
   */
  let riskIntroTiles: AxialCoord[] = [];
  /** Projects the risk tiles' hexagons in one pass: one rectangle read and one reused vector, and a hexagon behind the camera is skipped. */
  const riskHexes = (coords: AxialCoord[]): ScreenPolygon[] => {
    const rect = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector3();
    const out: ScreenPolygon[] = [];
    for (const coord of coords) {
      const centre = axialToWorld(coord, 1.0);
      const y = terrain.heightAt(coord) + 0.06;
      const corners: ScreenPolygon = [];
      let behind = false;
      for (let i = 0; i < 6; i++) {
        // Pointy-top hexes; a hair oversized so neighbours meet without seams.
        const angle = ((60 * i - 30) * Math.PI) / 180;
        v.set(centre.x + Math.cos(angle) * 1.02, y, centre.z + Math.sin(angle) * 1.02).project(camera);
        if (v.z > 1) behind = true;
        corners.push([((v.x + 1) / 2) * rect.width, ((-v.y + 1) / 2) * rect.height]);
      }
      if (!behind) out.push(corners);
    }
    return out;
  };
  /** Any overlay the risk sequence must give way to: it does not start under one, and stops if one opens. */
  const overlayOpen = (): boolean =>
    buildPopover.isOpen ||
    objectivesPanel.briefOpen ||
    Boolean(
      document.querySelector(
        ".help-backdrop:not([hidden]), .field-guide-backdrop:not([hidden]), .aftermath-backdrop:not([hidden]), .storm-report-backdrop:not([hidden]), .era-end-backdrop:not([hidden]), .welcome-backdrop:not([hidden]), .replay-card:not([hidden]), .result-cards:not([hidden]), .sources-backdrop, .leave-confirm-backdrop:not([hidden])"
      )
    );
  const riskIntro = new RiskIntroFx(container, {
    polygons: (): ScreenPolygon[] => riskHexes(riskIntroTiles),
    // The Show risk toggle; with the Settings panel shut it is hidden away, so the wave flies to the Settings button.
    button: () => {
      const toggle = container.querySelector<HTMLElement>(".risk-toggle");
      if (toggle && toggle.getClientRects().length > 0) return toggle;
      return container.querySelector<HTMLElement>(".hud-panel-settings .hud-panel-button") ?? toggle;
    }
  });
  // ☰'s Leave and Start again (Section 16 B3); bound once the confirm exists, further down.
  let askLeave = (_fromMenu = false): void => options.onExit();
  let askRestart = (_fromMenu = false): void => (options.onRestart ?? options.onExit)();
  // The landmarks shown at the usual zoom (Section 16 B6), set by the controller before the label layer exists.
  let placeHighlight: [readonly string[], readonly string[]] = [[], []];
  let applyPlaceHighlight = (): void => {};
  // A layer a storm waits for is open (set with the modal manager, below).
  let stormLayersOpen = (): boolean => false;
  /**
   * The Panjim 2050 run, on a level whose time model is `"years"` (see
   * src/core/actionRun.ts). `null` on every other level, the tutorial
   * included, which keep the turn model exactly as it was. Every call site
   * below checks it, and it takes over pacing entirely when present: no
   * interval hazards, no objective-driven early finish.
   */
  performance.mark("wayin:s3-before-controller");
  if (await pause()) {
    disposeScene();
    return null;
  }
  const panjim =
    level.timeModel === "years" && level.timeline
      ? new PanjimController({
          container,
          state,
          level,
          telemetry,
          placeElement: (coord, elementId) => placeElement(coord, elementId, true),
          removeElementVisual: (coord) => elements.destroy(coord),
          refresh: () => {
            syncPanjimVisuals();
            refreshHud();
            refreshPreview();
          },
          // Section 34: Panjim counts as completed only when it is cleared (a star in every storm, five of nine), as
          // its final card says; the Tutorial always completes.
          onRunComplete: (result, then) => finishRun(level.tutorial === true || result.cleared, result, then),
          revealSkyline: () => {
            // Up and back over the whole city, the light clearing.
            stormImpactActive = false;
            storm.setIntensity(0);
            mapLabels.setVisible(true);
            const focus = axialToWorld(levelMap.focus, 1.0);
            focusOn(focus.x, focus.z + 4, false);
            fitTo(openingFit.width * 1.15, openingFit.depth * 1.15, false);
          },
          showBanner: (text, ms) => hud.showBanner(text, ms),
          seed: params.get("seed") ?? level.id,
          zones: levelMap.zones,
          showForecastZones: (tiles) => {
            forecastOutline.show(
              tiles.map((tile) => tile.coord),
              (coord) => terrain.heightAt(coord)
            );
            refreshPreview();
          },
          clearForecastZones: () => {
            forecastOutline.clear();
            refreshPreview();
          },
          project: (coord) => {
            const { x, z } = axialToWorld(coord, 1.0);
            return worldToScreen(x, terrain.heightAt(coord) + 0.4, z);
          },
          repairVisual: (coord) => elements.repairVisual(coord),
          focus: levelMap.focus,
          showHeat: (tiles, warning) => {
            heatOverlay.show(
              tiles.map((tile) => {
                const [q, r] = tile.key.split(",").map(Number);
                return { coord: { q, r }, heat: tile.heat, hatch: tile.hatch, pulse: tile.pulse, shield: tile.shield };
              }),
              (coord) => terrain.heightAt(coord)
            );
            // In the warning years the heat takes over from the Forecast's zone outline: one statement about where
            // the storm goes, not two on top of each other. Earlier (Show risk turned on by hand, Section 21.4) the
            // outline stays, as the cone and the area to protect behave as before.
            forecastOutline.group.visible = !(warning && tiles.some((tile) => tile.heat > 0));
          },
          showCone: (cone) => {
            // Section 49.6: the far sea reads as open water. On the golden hour board the water is one surface over the
            // sea tiles, so a band drawn on a sea tile showed through it as a dark hex: the bands are drawn on land only.
            if (cone) coneOverlay.show(goldenHour ? { ...cone, bands: new Map([...cone.bands].filter(([key]) => state.placed.get(key)?.terrainId !== "coast")) } : cone, (coord) => surfaceAt(coord));
            else coneOverlay.hide();
          },
          showObjectiveTiles: (keys) => {
            // Section 50.1: the creek's row pulses the creek's one outline, not its tiles.
            const creekKeys = creekVisual ? state.creek?.keys : undefined;
            creekVisual?.setPulse(keys.some((key) => creekKeys?.has(key)));
            objectivePulse.show(keys.filter((key) => !creekKeys?.has(key)).map((key) => {
              const [q, r] = key.split(",").map(Number);
              return { q, r };
            }), (coord) => terrain.heightAt(coord));
          },
          dimCone: (dimmed) => coneOverlay.setDimmed(dimmed),
          showStormTrail: (trail) => {
            if (trail) coneOverlay.showTrail(trail.key, trail.tracks, (coord) => terrain.heightAt(coord));
            else coneOverlay.hideTrail();
          },
          showAreaOutline: (keys) => areaOutline.show(keys.map((key) => {
            const [q, r] = key.split(",").map(Number);
            return { q, r };
          }), (coord) => terrain.heightAt(coord)),
          areaProtected: () => {
            const at = areaOutline.centre;
            if (at) mapPins.say("Area protected", { name: "", x: at.x, y: 0.6, z: at.z });
          },
          ghostWater: (keys) => ghostWater.show(keys),
          clearFlooded: () => {
            flooded.length = 0;
            floodMarks.show(null);
          },
          buildTags: (coord, tags) => {
            const { x, z } = axialToWorld(coord, 1.0);
            const at = worldToScreen(x, terrain.heightAt(coord) + 0.6, z);
            const el = document.createElement("div");
            el.className = "build-tags";
            el.setAttribute("aria-hidden", "true");
            el.style.left = `${Math.round(at.x)}px`;
            el.style.top = `${Math.round(at.y)}px`;
            // Sparkles round the tile, then the tags rise.
            for (let i = 0; i < 6; i++) {
              const spark = document.createElement("i");
              spark.className = "build-spark";
              spark.style.setProperty("--a", `${i * 60 + 15}deg`);
              el.appendChild(spark);
            }
            for (const tag of tags) {
              const t = document.createElement("span");
              t.className = `build-tag ${tag.tone}`;
              t.textContent = tag.text;
              el.appendChild(t);
            }
            container.appendChild(el);
            later(() => el.remove(), BUILD_TAGS_MS);
          },
          noteAt: (coord, text, ms) => {
            const { x, z } = axialToWorld(coord, 1.0);
            mapPins.say(text, { name: "", x, y: terrain.heightAt(coord) + 0.2, z }, ms, true);
          },
          highlightPlaces: (names, pinned) => {
            // The label layer is made after the controller: kept until it exists.
            placeHighlight = [names, pinned];
            applyPlaceHighlight();
          },
          showPins: (pins) => mapPins.setPins(pins.map((pin) => {
            const { x, z } = axialToWorld({ q: pin.q, r: pin.r }, 1.0);
            return { name: pin.name, x, y: (monuments.topAt({ q: pin.q, r: pin.r }) ?? terrain.heightAt({ q: pin.q, r: pin.r })) + 0.15, z };
          })),
          setGuidanceVisible: (visible) => {
            areaOutline.group.visible = visible;
            mapPins.setVisible(visible);
            // The bottom prompt too (Section 13.4): not during a storm or its result cards.
            container.querySelector(".empty-prompt")?.classList.toggle("held", !visible);
          },
          playDredge: creekVisual
            ? () => {
                creekPlaying = true;
                buildPopover.hide();
                return playDredgeMoment({
                  container,
                  visual: creekVisual,
                  chip: creekChip,
                  reduced: prefersReducedMotionNow(),
                  frameCreek: () => {
                    const was = focusPoint();
                    const wasDistance = cameraDistance();
                    const xs = creekVisual.centres.map((c) => c.x);
                    const zs = creekVisual.centres.map((c) => c.z);
                    focusOn((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2, false);
                    fitTo(Math.max(14, (Math.max(...xs) - Math.min(...xs)) * 1.5), Math.max(10, (Math.max(...zs) - Math.min(...zs)) * 1.3), false);
                    return () => glideTo(was.x, was.z, wasDistance);
                  }
                }).finally(() => {
                  creekPlaying = false;
                });
              }
            : undefined,
          frameWorld: (box, keepClear, arrows, places) => {
            // A gentle glide (cancelled by any drag) to frame the box, a little wider than it.
            focusOn((box.minX + box.maxX) / 2, (box.minZ + box.maxZ) / 2, false);
            fitTo(Math.max(18, (box.maxX - box.minX) * 1.15), Math.max(12, (box.maxZ - box.minZ) * 1.2), false);
            // Section 33b.5: then slid just enough that none of these points sits under the HUD card or Maya.
            lastKeepClear = null;
            if (keepClear?.length) {
              const obstacles = cameraObstacles();
              // At least on the tile's top (Section 34c.2: a pin on a land tile stands higher than 0.6, and at the screen's
              // edge that is the difference between on screen under Maya and off it).
              const lift = (points: readonly { x: number; z: number }[]): { x: number; y: number; z: number }[] =>
                points.map((p) => ({ x: p.x, y: Math.max(0.6, terrain.heightAt(worldToAxial(p.x, p.z, 1.0)) + 0.3), z: p.z }));
              // Section 34c.2, tried in order, the first a pan can clear wins (a try that fails leaves the view as it
              // was): the forecast with the objective's places and the main town names (with the card top right the
              // old city's names could sit under it, with Maya bottom left a place's pin at her feet); the forecast with
              // the places; the forecast; the arrows with the places; the arrows alone (a forecast wider than the
              // screen). The places and names are secondary: never under the card or Maya, but they never push a
              // point of the forecast off the screen.
              const towns = levelMap.localities.filter((l) => l.rank === 1).map((l) => axialToWorld({ q: l.q, r: l.r }, 1));
              const pins = places ?? [];
              const tries: [readonly { x: number; z: number }[], readonly { x: number; z: number }[]][] = [[keepClear, [...pins, ...towns]], [keepClear, pins], [keepClear, []], [arrows ?? [], pins], [arrows ?? [], []]];
              for (const [points, secondary] of tries) {
                if (!points.length) continue;
                lastKeepClear = keepClearOf(lift(points), obstacles, undefined, undefined, lift(secondary));
                if (lastKeepClear) break;
              }
            }
          },
          moveCamera: (tiles, centre, asked) => moveCameraClear(tiles, centre, asked),
          flashTiles: (tiles) => objectivePulse.flash([...tiles].filter((c) => !(creekVisual && state.creek?.keys.has(`${c.q},${c.r}`))), (coord) => terrain.heightAt(coord), performance.now()),
          landmarks: levelMap.landmarks,
          localities: levelMap.localities,
          monuments: levelMap.monuments.map((m) => ({ name: m.name, q: m.q, r: m.r, kind: m.kind })),
          // Section 39.4: Maya's own lines (her first line, the facts after a build) wait while the guided start runs.
          uiBlocked: () => buildPopover.isOpen || objectivesPanel.briefOpen || Boolean(guide?.active),
          playerName: () => getPlayerName(),
          setPlayerName: (name) => setPlayerName(name),
          requestLeave: () => askLeave(true),
          requestRestart: () => askRestart(true),
          stormLayersOpen: () => stormLayersOpen(),
          overlayOpen,
          riskAreaOnScreen: (keys) => {
            const rect = renderer.domElement.getBoundingClientRect();
            return riskHexes(
              keys.map((key) => {
                const [q, r] = key.split(",").map(Number);
                return { q, r };
              })
            ).some((poly) => poly.some(([x, y]) => x > 0 && x < rect.width && y > 0 && y < rect.height));
          },
          startRiskIntro: (mode, keys) => {
            riskIntroTiles = keys.map((key) => {
              const [q, r] = key.split(",").map(Number);
              return { q, r };
            });
            riskIntro.start(mode, performance.now());
          },
          cancelRiskIntro: (reason) => riskIntro.cancel(reason),
          tooltips,
          focusCamera: (coord, close, zoom = 1) => {
            const world = axialToWorld(coord, 1.0);
            focusOn(world.x, world.z, false);
            if (close) fitTo(26 * zoom, 16 * zoom, false);
          },
          celebrateCombo: (tiles) => {
            const gold = new THREE.Color("#f2c35b");
            tiles.forEach((coord, i) => {
              later(() => {
                const world = axialToWorld(coord, 1.0);
                buildFlourish.play(world.x, terrain.heightAt(coord), world.z, performance.now());
                terrain.setTint(coord, gold, 0.55);
                const inst = state.elements.get(`${coord.q},${coord.r}`);
                if (inst) reactions.trigger(inst.elementId, world.x, terrain.heightAt(coord), world.z);
              }, 120 * i);
              later(() => terrain.setTint(coord, null), 1600 + 120 * i);
            });
          },
          challengeFx: {
            play: (record, defences, hooks) => stormDirectorFor().play(record, defences, hooks),
            freeze: (seconds) => stormDirectorFor().freezeAt(seconds),
            isPlaying: () => stormDirector?.playing ?? false,
            skip: () => stormDirector?.skipToEnd(),
            begin: (challenge) => panjimFxBegin(challenge.kind),
            zone: (zone, outcome, slow, durationMs, onHouseLost) => panjimFxZone(zone, outcome, slow, durationMs, onHouseLost),
            end: () => panjimFxEnd()
          },
          redrawBoard: () => redrawPanjimBoard(),
          tintTiles: (tints) => {
            for (const coord of replayTinted) terrain.setTint(coord, null);
            replayTinted.length = 0;
            for (const tint of tints ?? []) {
              const [q, r] = tint.key.split(",").map(Number);
              terrain.setTint({ q, r }, new THREE.Color(tint.color), tint.blend);
              replayTinted.push({ q, r });
            }
          },
          calmEnding: (ms) => calmEnding(ms),
          boardReady: () => !isPreparing(),
          setQuality: (quality, extras) => {
            // Section 51: Low draws no extra. Each extra comes only once its piece has loaded (core/quality.ts), one
            // at a time, and goes again if its piece is dropped.
            if (goldenHour) setShadowQuality(extras.has("shadows") ? quality : "low");
            stormWater.setQuality(quality);
            stormSky.setQuality(quality);
            storm.setQuality(quality);
            // Low draws at 1:1 pixels; Medium caps the ratio at 1.5; High at 2. setPixelRatio resizes the drawing
            // buffer itself; the camera framing is left alone.
            const cap = !extras.has("pixels") ? 1 : quality === "medium" ? 1.5 : 2;
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
            // The water's shimmer.
            graphics.shimmer = extras.has("shimmer");
            waterSurface?.setReducedMotion(puffMotion.reduced || !graphics.shimmer);
            // Life: no birds, boats, walkers, puffs or idle motion on Low.
            graphics.life = extras.has("life");
            elements.setQualityMotion(graphics.life);
            puffMotion.low = !graphics.life;
            if (buildPuff) buildPuff.enabled = !puffMotion.reduced && !puffMotion.low;
            wildlife?.setLite(!graphics.life);
            wildlife?.setEnabled(graphics.life);
            if (ambientLife) ambientLife.group.visible = graphics.life;
            // Landmark detail: the names painted on the landmarks.
            monuments.setDetail(extras.has("detail"));
          },
          gpuName: gpuName(),
          setReducedMotion: (reduced) => {
            waterSurface?.setReducedMotion(reduced || !graphics.shimmer);
            storm.setReducedMotion(reduced);
            stormWater.setReducedMotion(reduced);
            elements.setSwayEnabled(!reduced);
            puffMotion.reduced = reduced;
            if (buildPuff) buildPuff.enabled = !puffMotion.reduced && !puffMotion.low;
            wildlife?.setGentle(reduced);
            coneOverlay.reducedMotion = reduced;
            container.classList.toggle("calm-motion", reduced);
          },
          addBriefFeature: (el) => objectivesPanel.addBriefFeature(el)
        })
      : null;
  // Section 36: the recorded sounds load in the background once the player has clicked (Panjim and the Tutorial).
  if (panjim) {
    preloadSamples();
    // The music plays under Panjim and the Tutorial, never on the menu or the level select (src/ui/music.ts).
    music.open();
  }
  if (panjim)
    hud.useYearClock(
      panjim.run.economyEnabled,
      panjimHelpHtml({ startYear: panjim.run.config.startYear, endYear: panjim.run.config.endYear, storms: panjim.run.schedule, heatLeadYears: panjim.heatLeadYears, houseStars: panjim.run.houseStars, tutorial: level.tutorial === true, howTo: level.tutorial ? undefined : howToPlayModel(level) })
    );
  /**
   * The step-by-step coach, on the tutorial level only.
   *
   * Constructed as `null` everywhere else, so a normal level builds no extra
   * DOM at all — the same "no visible affordance unless it applies" bar the
   * dev panels hold themselves to. Every call site below uses `?.`.
   *
   * It reads state and renders text; it never drives the board. See
   * TutorialCoach's own comment for why that separation matters: the
   * tutorial's actual win conditions are ordinary objectives in levels.json,
   * so a fault in the coach cannot make the level unwinnable.
   */
  // Section 15: the Tutorial plays the Panjim game (one build a year) and Maya coaches it; this older coach is for a turns-mode tutorial only.
  const tutorialCoach = level.tutorial && !panjim ? new TutorialCoach(container) : null;
  /**
   * Place names over the board — "Miramar Beach", "Fort Aguada" — read from
   * the map's own landmark list.
   *
   * This is what makes a real-world map legible as one. Without it the player
   * is looking at a well-arranged set of coloured hexes with no reason to
   * connect them to anywhere; with it, the campaign's actual subject becomes
   * visible rather than merely asserted in the brief.
   */
  /**
   * The after-storm explanation — what absorbed what, and why the damage
   * landed where it did. This is the piece that makes the game teach rather
   * than merely simulate; see StormReport.
   */
  const stormReport = new StormReport(container);
  const mapLabels = new MapLabelLayer(
    container,
    // Filtered to tiles this level actually plays on. A `mapRadius` level
    // crops its map, and `terrain.heightAt` returns 0 for a tile that was
    // cropped away — so an unfiltered label would be pinned to sea level over
    // empty space, naming a place that is not on the board. No level crops
    // today; this is guarding the feature, not a live fault.
    labelsForMap(levelMap).filter((label) => presentTileKeys.has(`${label.q},${label.r}`))
  );
  applyPlaceHighlight = (): void => mapLabels.setHighlighted(...placeHighlight);
  applyPlaceHighlight();
  /**
   * The OpenStreetMap credit, on any board whose geography was derived from
   * OpenStreetMap data.
   *
   * The map imagery itself is gone — the tiles are flat palette colours again —
   * but the coastline, the river, the estuary and the sixteen landmark
   * positions are all still read out of OpenStreetMap, and the ODbL asks for
   * the credit on a derived database just as it does on a rendered one. Driven
   * off the map's own `source` block, so a board cannot acquire real geography
   * without the credit that pays for it.
   */
  // The street-map switch and the credit share one corner element — see
  // `.map-corner` in hud.css. On a phone it sits under the instrument
  // cluster, whose height changes as it collapses, so its bottom is tracked.
  const mapCorner = levelMap.source ? document.createElement("div") : null;
  let mapCornerObserver: ResizeObserver | null = null;
  if (mapCorner) {
    mapCorner.className = "map-corner";
    container.appendChild(mapCorner);
    const cluster = container.querySelector<HTMLElement>(".instrument-cluster");
    if (cluster && typeof ResizeObserver === "function") {
      const place = (): void => {
        const top = cluster.getBoundingClientRect().bottom - container.getBoundingClientRect().top + 8;
        mapCorner.style.setProperty("--map-corner-top", `${Math.round(top)}px`);
      };
      mapCornerObserver = new ResizeObserver(place);
      mapCornerObserver.observe(cluster);
      mapCornerObserver.observe(container);
      place();
    }
  }
  const mapAttribution = levelMap.source && mapCorner ? new MapAttribution(mapCorner, levelMap.source.attribution) : null;

  /*
   * The OpenStreetMap layer, on maps that ship one.
   *
   * The image is only requested here, after the level has started, and only
   * for a map that has it — the tutorial never downloads a byte of it. Until it
   * arrives the board simply shows its tiles. If it fails to load (offline, a
   * bad deploy) the switch goes away with it rather than toggling nothing.
   */
  const overlay = levelMap.overlay;
  let mapLayerControl: MapLayerControl | null = null;
  let overlayTexture: THREE.Texture | null = null;
  if (overlay) {
    const applyLayer = (settings: { visible: boolean; opacity: number }): void =>
      terrain.setOverlayOpacity(settings.visible ? settings.opacity : 0);
    // Prepended so the switch stacks above the credit.
    mapLayerControl = new MapLayerControl(mapCorner ?? container, applyLayer, true);
    applyLayer(mapLayerControl.current);
    // Section 16 B3: on Panjim the street-map switch and its slider live in ☰; the credit stays in the corner.
    panjim?.mountStreetMap(mapLayerControl.el);
    const layerToggle = container.querySelector<HTMLElement>(".map-layer-control input[type=checkbox]");
    const layerSlider = container.querySelector<HTMLElement>(".map-layer-control input[type=range]");
    if (layerToggle) tooltips.attach(layerToggle, "streetMap");
    if (layerSlider) tooltips.attach(layerSlider, "streetMapOpacity", () => ({ pct: Math.round((mapLayerControl?.current.opacity ?? 0) * 100) }));
    new THREE.TextureLoader().load(
      `${import.meta.env.BASE_URL}${overlay.image}`,
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        overlayTexture = texture;
        terrain.setOverlayTexture(texture, overlay.world);
      },
      undefined,
      () => {
        console.warn(`[map] could not load the map layer ${overlay.image}`);
        mapLayerControl?.dispose();
        mapLayerControl = null;
      }
    );
  }
  /** Set the first time a tile menu opens — the coach's second step waits on it. */
  let hasOpenedTileMenu = false;
  /**
   * STEP_PROMPT_knowledge_nuggets.md Part C, as Section 1d left it: on any
   * successful build of a nugget-eligible element (see `openTilePopover()`'s
   * build callback below) the game picks one of its facts and Maya says it.
   * A player-facing moment, not something a scripted bulk-build should spam:
   * the `devAutoBuild`/`__buildForTest` dev-only paths deliberately don't
   * call `nuggetPopup.show()`.
   */
  // Maya says the fact (nuggetPopup.ts). Not in the Tutorial (Section 15): her coaching lines are its one voice.
  const nuggetPopup = panjim?.nuggets ?? null;

  /** A tile's centre and radius on screen, in container pixels (projected as `riskHexes` does); null behind the camera. */
  const projectTile = (coord: AxialCoord): { x: number; y: number; r: number } | null => {
    const rect = renderer.domElement.getBoundingClientRect();
    const box = container.getBoundingClientRect();
    const centre = axialToWorld(coord, 1.0);
    const y = terrain.heightAt(coord) + 0.06;
    const v = new THREE.Vector3(centre.x, y, centre.z).project(camera);
    if (v.z > 1) return null;
    const x = ((v.x + 1) / 2) * rect.width + rect.left - box.left;
    const sy = ((-v.y + 1) / 2) * rect.height + rect.top - box.top;
    // The radius from a point one tile radius away, across the screen.
    const w = new THREE.Vector3(centre.x + 1.0, y, centre.z).project(camera);
    const r = Math.hypot(((w.x - v.x) / 2) * rect.width, ((w.y - v.y) / 2) * rect.height);
    return { x, y: sy, r };
  };
  /**
   * Section 39.4 (owner decision): the guided start, once per Play Panjim run, right after "Let's Play!" in the first
   * year with no builds; never after Restart or a retry, never in the Tutorial, and not without Maya (she gives it).
   * `noguide=1` (the QA tools, with the test hooks on only) leaves it out.
   */
  objectivesPanel.onBriefClosed = () => {
    // Muted (M) or minimised, she cannot give it: her first line waits as before.
    if (!panjim || disposed || guide || !SHOW_MAYA || panjim.maya.isMuted || panjim.maya.isMinimised) return;
    if (qaHooks && new URLSearchParams(window.location.search).has("noguide")) return;
    const run = panjim.run;
    if (!guideShouldRun({ tutorial: panjim.tutorial, restarted: options.restarted === true, turnNumber: run.turnNumber, builds: run.buildLog.length })) return;
    // Section 41.5: where the objective has no dune pick (two pandanus since the cyclone is 1.15), the dune goes where
    // one saves the most homes in the objective's place.
    const picks = run.objective?.picks ?? [];
    const tiles = guideTiles(picks, picks.some((pick) => pick.elementId === "dune") ? null : guideDune(run));
    if (!tiles) return;
    guide = new GuidedStart(tiles[0], tiles[1], {
      container,
      maya: panjim.maya,
      projectTile,
      storm: () => {
        const next = run.nextChallenge();
        return { year: next?.year ?? run.year, builds: next ? run.buildsUntil(next) : 0 };
      },
      onEnd: () => {
        // Section 41.4: first her line about the nature already standing, then the facts kept from the two builds.
        panjim.mayaDirector.guideEnded();
        // Section 49.3: then her creek warning, held back while the guide ran.
        panjim.creekNudge();
        for (const id of guideFacts.splice(0)) nuggetPopup?.show(id);
      }
    });
  };
  /**
   * STEP_PROMPT_hazard_mechanics_fixes.md Bug 3: the same category of tool
   * as `devAutoBuild`/`?coinboost`/`?resilienceboost` — testing-only, not
   * meant for players — so it gets the same "no visible affordance without
   * the URL param" treatment those already have, instead of shipping as an
   * always-present button. `null` when the param is absent; every call site
   * below uses `?.`, so a normal visit constructs nothing extra at all.
   *
   * Calls straight into triggerCyclone/triggerFlood below (function
   * declarations — hoisted, safe to reference here) so a manual trigger
   * behaves exactly like clicking "Trigger now" in every way. STEP_PROMPT_
   * manual_only_mode.md: neither function has an era-end consequence to
   * skip anymore — nothing auto-resets the board now, ever — so there's no
   * `skipEraCheck` option left to pass here.
   *
   * STEP_PROMPT_pacing_telegraph_preview.md: stays exactly as it is,
   * permanently, alongside the now-live scheduled/telegraphed loop — a
   * separate testing tool, not a placeholder for it. A manual trigger mid-
   * telegraph can't produce a confusing double-telegraph: triggerFlood()/
   * triggerCyclone() themselves clear all telegraph state (tint, cloud
   * layer, the storm icon, `pendingFloodSeverity`/`pendingCycloneSeverity`)
   * and reset `nextFloodAtTurn`/`nextCycloneAtTurn` regardless of which path
   * called them, so the schedule can never end up telegraphing toward an
   * event that already happened.
   */
  const hazardTestPanel = params.has("debughazards")
    ? new HazardTestPanel(container, {
        onTriggerStorm: (severity) => triggerCyclone(severity),
        onTriggerFlood: (severity) => triggerFlood(severity),
        onResetBoard: () => resetBoard(),
        // STEP_PROMPT_pacing_telegraph_preview.md Section 3: the panel's own
        // per-row checkboxes preview at whatever severity the slider is
        // currently set to, independent of the real schedule — a separate
        // registry key ("panel-*") from the HUD's own toggle ("hud-*"), so
        // both can preview at once without one clobbering the other.
        onPreviewChange: (kind, active, severity) => {
          setPreviewSource(`panel-${kind}`, active ? { kind, severity } : null);
          refreshPreview();
        }
      })
    : null;

  // STEP_PROMPT_welcome_dialog.md's title moment has moved out of the
  // session and into the app shell's menu screen, which is now the actual
  // "first thing you see". What belongs *here* is per-level framing, which
  // ObjectivesPanel shows as the level brief when it mounts.

  /**
   * STEP_PROMPT_pacing_telegraph_preview.md Section 1: re-wired back
   * into `refreshHud()` below — the scheduled/telegraphed loop is the real
   * game's pacing now (confirmed directly with the project owner; STEP_
   * PROMPT_remove_schedule_confirm_shadowing.md's removal was a testing-
   * phase choice, not the shipped design). This genuinely was close to a
   * one-line reconnection, exactly as that pass's own comment predicted —
   * the function itself needed no changes, only its call site.
   */
  function hazardIncomingInfo(): { kind: "Storm Surge" | "Flood"; turnsUntil: number; imminent: boolean }[] {
    // Panjim 2050 has its own outlook; the interval readout does not apply.
    if (panjim) return [];
    const stormTurnsUntil = nextCycloneAtTurn - state.turn;
    const stormImminent = stormTurnsUntil > 0 && stormTurnsUntil <= CYCLONE_TELEGRAPH_TURNS;

    // STEP_PROMPT_ghats_wave_demo.md Section 1: with the Flood schedule
    // disabled, nextFloodAtTurn never advances — without this guard, once
    // state.turn passed it, this would show a stale/frozen "Flood in 0
    // turns" forever (turnsUntil clamps to 0 for display) instead of just
    // not mentioning a hazard that was never going to fire.
    if (!FLOOD_HAZARD_ENABLED) {
      return [{ kind: "Storm Surge", turnsUntil: stormTurnsUntil, imminent: stormImminent }];
    }

    const floodTurnsUntil = nextFloodAtTurn - state.turn;
    const floodImminent = floodTurnsUntil > 0 && floodTurnsUntil <= FLOOD_TELEGRAPH_TURNS;

    // Once at least one hazard is genuinely imminent (same condition the
    // terrain-tint/cloud telegraph already use), show every imminent
    // hazard's own line, urgent — never collapsed to one, since a compound
    // event (both imminent at once) is exactly the case worth surfacing
    // clearly, not hiding.
    if (stormImminent || floodImminent) {
      const lines: { kind: "Storm Surge" | "Flood"; turnsUntil: number; imminent: boolean }[] = [];
      if (stormImminent) lines.push({ kind: "Storm Surge", turnsUntil: stormTurnsUntil, imminent: true });
      if (floodImminent) lines.push({ kind: "Flood", turnsUntil: floodTurnsUntil, imminent: true });
      return lines;
    }

    // Neither imminent yet — a single neutral line for whichever is closer.
    return stormTurnsUntil <= floodTurnsUntil
      ? [{ kind: "Storm Surge", turnsUntil: stormTurnsUntil, imminent: false }]
      : [{ kind: "Flood", turnsUntil: floodTurnsUntil, imminent: false }];
  }

  function refreshHud(): void {
    hud.setTileCount(state.claimed.size);
    // Panjim 2050's income is per year, into the jar, at the level's scale (shown only with coins on).
    hud.setCoin(state.coin, panjim ? panjim.run.income : state.income);
    hud.setTurnEra(state.turn, state.erasCompleted + 1); // 1-based ("Era 1" from turn one)
    hud.setMeters({
      resilience: state.resilience,
      biodiversity: state.biodiversity,
      carbon: state.carbon,
      food: state.food,
      population: state.population
    });
    const incoming = hazardIncomingInfo();
    hud.setHazardIncoming(incoming);
    syncHudPreviewAvailability(incoming);
    hud.setEmptyTiles(state.emptyTileCount);

    // Sampling here (rather than only on discrete events) is what lets a
    // peak-tracked objective notice a meter that rose and fell again between
    // two hazards — see RunTracker.sampleMeters.
    runTracker.sampleMeters({ resilience: state.resilience, biodiversity: state.biodiversity, carbon: state.carbon });
    refreshObjectives();

    // Driven from here rather than from the build handler, so the coach also
    // keeps pace with things the player did not click: a storm resolving, a
    // defence being lost, a meter crossing a line.
    if (tutorialCoach && !tutorialCoach.isFinished) {
      tutorialCoach.update({
        standingByElement: standingCounts().byElement,
        turn: state.turn,
        hazardsSurvived: runTracker.snapshot().hazardsSurvived,
        hasOpenedTileMenu
      });
    }
  }

  /**
   * Re-evaluates the level's objectives and repaints the checklist. Cheap —
   * a handful of map walks over a ~200-tile board — so it runs on every HUD
   * refresh rather than trying to guess which actions could have changed an
   * objective.
   */
  function refreshObjectives(): boolean {
    const progress = evaluateObjectives(level.objectives, state, runTracker.snapshot());
    objectivesPanel.render(progress);
    return allComplete(progress);
  }

  /**
   * Opens the after-storm explanation.
   *
   * The shares are normalised against the energy that actually ARRIVED, not
   * against the severity the storm was rolled at. Those differ: a wave loses
   * energy to distance whether or not anything is defending, and crediting
   * the player's mangroves with the decay of open water would be the kind of
   * flattering arithmetic that makes the whole lesson untrustworthy.
   */
  function showStormReport(kind: "Flood" | "Storm Surge", result: HazardResult): void {
    const arrived = result.arrivedSeverity;
    if (arrived <= 0) return; // nothing reached a damageable tile; there is nothing to explain

    const absorbedByCategory = new Map<string, number>();
    for (const [category, amount] of result.absorbedByCategory) {
      absorbedByCategory.set(category, amount / arrived);
    }

    const standing = standingCounts().byCategory;
    stormReport.show({
      kind,
      absorbedByCategory,
      unprotectedShare: result.unprotectedSeverity / arrived,
      // Buildings are only damaged by Storm Surge (see `triggerCyclone`), so
      // a Flood report correctly reports none rather than reusing a stale
      // count from the last surge.
      buildingsDamaged: kind === "Storm Surge" ? lastBuildingsDamaged : 0,
      defencesLost: result.destroyedDefenses.length,
      defencesOverwhelmed: result.overwhelmedDefenses.length,
      hasNoNatureDefences: (standing.get("nbs") ?? 0) === 0
    });
    lastBuildingsDamaged = 0;
  }

  /** Standing element and category counts on the current board — the shape achievements want. */
  function standingCounts(): { byElement: Map<string, number>; byCategory: Map<string, number> } {
    const byElement = new Map<string, number>();
    const byCategory = new Map<string, number>();
    for (const inst of state.elements.values()) {
      byElement.set(inst.elementId, (byElement.get(inst.elementId) ?? 0) + 1);
      const category = ELEMENT_BY_ID.get(inst.elementId)?.category;
      if (category) byCategory.set(category, (byCategory.get(category) ?? 0) + 1);
    }
    return { byElement, byCategory };
  }

  /**
   * Ends the run exactly once and hands the result to the shell.
   *
   * Guarded because both endings can race: a hazard's aftermath callback
   * fires on a timer, and the objective check runs synchronously on the
   * build that triggered that same hazard. Without the guard, a build that
   * both completes the level and starts the storm that kills the player
   * could report the run twice.
   */
  function finishRun(completed: boolean, panjimResult?: import("@core/panjimIndex").PanjimIndex, then?: import("@core/levelScore").RunThen): void {
    if (sessionFinished) return;
    sessionFinished = true;

    buildPopover.hide();
    clearAllPreviews();
    // The run is over and the shell is about to draw its results screen; a
    // coach still telling the player to plant a mangrove would be instructing
    // them to act on a board that is now read-only.
    tutorialCoach?.dismiss();

    const runStats = runTracker.snapshot();
    // Section 34: a yearly run's storms are resolved from their records, which the old tracker never sees, so the
    // defences they broke are counted from the board; and a yearly run has no turn budget, so no par.
    // Broken in a storm (its records, so one rebuilt over or demolished still counts), or broken on the board now.
    const brokenInStorms = panjim ? [...panjim.run.outcomes.values()].reduce((n, outcome) => n + outcome.zones.reduce((m, zone) => m + zone.failed.length, 0), 0) : 0;
    const stats = panjimResult ? { ...runStats, defensesDestroyed: Math.max(brokenInStorms, [...state.elements.values()].filter((inst) => inst.broken).length) } : runStats;
    const counts = standingCounts();
    const baseScore = computeLevelScore({
      state,
      stats,
      parTurns: panjimResult ? 0 : level.parTurns,
      starThresholds: level.starThresholds,
      completed
    });
    // Panjim 2050 is scored by its index plus the stars from its three
    // storms; real playtime is never part of it (see core/panjimIndex.ts).
    const score = panjimResult
      ? {
          ...baseScore,
          total: panjimResult.score,
          stars: panjimResult.levelStars,
          rows: [
            { label: "Panjim 2050 index", value: panjimResult.index * 10 },
            ...panjimResult.challengeStars.map((stars, i) => ({ label: `Storm ${i + 1} stars`, value: stars * 100 }))
          ]
        }
      : baseScore;

    playSound(completed ? "build" : "era_end");
    telemetry.emit("run_end", {
      total_ms: Math.round(panjim ? panjim.playMs() : telemetry.elapsed()),
      actions: telemetry.actions,
      completed,
      score: score.total,
      index: panjimResult?.index ?? null
    });
    options.onFinished({
      levelId: level.id,
      completed,
      score,
      stats,
      turns: state.turn,
      standingByElement: counts.byElement,
      standingByCategory: counts.byCategory,
      then
    });
  }

  /** Projects a world position to CSS pixel coords within the canvas, for anchoring the build popover. */
  function worldToScreen(x: number, y: number, z: number): { x: number; y: number } {
    const v = new THREE.Vector3(x, y, z).project(camera);
    const rect = renderer.domElement.getBoundingClientRect();
    return {
      x: ((v.x + 1) / 2) * rect.width,
      y: ((-v.y + 1) / 2) * rect.height
    };
  }

  /**
   * STEP_PROMPT_pacing_telegraph_preview.md: reactivated alongside the
   * telegraph system below (deleted, not just disconnected, by the schedule
   * removal — see cycloneIcon's own comment above for why this is a rebuild
   * from git history, not a reconnection).
   */
  function tilesOfType(...terrainIds: string[]): AxialCoord[] {
    const coords: AxialCoord[] = [];
    for (const tile of state.placed.values()) {
      if (terrainIds.includes(tile.terrainId)) coords.push(tile.coord);
    }
    return coords;
  }

  // STEP_PROMPT_hazard_science.md Section 6: how long one BFS round gets on
  // screen before the next round's tiles light up — ported from khazan_
  // hazard_prototype.html's HOP_DURATION. PLACEHOLDER, same "flag it, let
  // balance/feel tuning refine it" convention as every other number here.
  const ROUND_DURATION_MS = 550;

  /**
   * Below this, a tile's damage is not worth drawing an overlay for — and,
   * by the same token, not worth counting as "the coast was breached here".
   * Previously duplicated as a bare 0.08 at each of the two reveal sites;
   * named once now that the run tracker keys "perfect defence" off the same
   * number and the three must not drift apart.
   */
  const DAMAGE_VISIBLE_THRESHOLD = 0.08;

  /**
   * Applies a resolved hazard's game-state side effects immediately (defense
   * destruction/degrade visuals), then reveals each damaged tile's overlay
   * staggered by `result.arrivalRound` — so the sweep visually matches the
   * real hop-by-hop BFS resolution (Section 6 item 1/2) instead of every
   * damaged tile popping in at once regardless of how far it was from the
   * source.
   *
   * STEP_PROMPT_pacing_telegraph_preview.md Section 2: each tile's
   * reveal also plays a sound scoped to what actually happened there — a
   * catastrophic breach doesn't sound the same as a defense quietly holding.
   * Deliberately NOT one sound per damaged tile (a severe event can damage
   * dozens at once; a sound per tile would be noise, literally) — only the
   * two dramatic, comparatively rare outcomes get their own cue.
   */
  // STEP_PROMPT_remove_schedule_confirm_shadowing.md Part B: the most recent
  // resolved hazard's raw per-tile damage, exposed read-only via
  // __lastHazardResultForTest below — the verification harness needs the
  // actual numbers (not just an overlay's visibility) to confirm a tile
  // behind a defended line took zero/near-zero damage.
  let lastHazardResult: HazardResult | null = null;
  /** Buildings damaged by the most recent Storm Surge, for the after-storm report. Only Storm Surge damages buildings. */
  let lastBuildingsDamaged = 0;

  function applyHazardResult(kind: HazardKind, result: HazardResult, now: number): void {
    lastHazardResult = result;
    // Full force, and held there until the sweep finishes — see
    // `showAftermathAndCheckEraEnd`, which is what lets it clear again.
    stormImpactActive = true;
    storm.setIntensity(1);
    // Place names come off the board for the duration of the sweep. The whole
    // point of the staggered reveal is to show the player exactly where the
    // water got through, and five labels sitting over the tiles that are
    // lighting up is the one moment they actively get in the way.
    mapLabels.setVisible(false);
    // Log the event before any of the visual staging below — objectives and
    // achievements read this, and a player who quits mid-sweep should still
    // have the hazard counted as weathered.
    //
    // DAMAGE_VISIBLE_THRESHOLD is the same 0.08 the reveal loop below uses to
    // decide a tile is worth drawing an overlay for, so "damaged tiles" here
    // means exactly the tiles the player will watch light up.
    let totalDamage = 0;
    let damagedTiles = 0;
    for (const damage of result.tileDamage.values()) {
      totalDamage += damage;
      if (damage >= DAMAGE_VISIBLE_THRESHOLD) damagedTiles++;
    }
    runTracker.recordHazard({
      totalDamage,
      damagedTiles,
      destroyed: result.destroyedDefenses.length,
      overwhelmed: result.overwhelmedDefenses.length
    });
    for (const key of result.destroyedDefenses) {
      const [q, r] = key.split(",").map(Number);
      elements.destroy({ q, r });
    }
    for (const key of result.overwhelmedDefenses) {
      const inst = state.elements.get(key);
      if (!inst) continue;
      const [q, r] = key.split(",").map(Number);
      elements.setDegradeVisual({ q, r }, inst.degradeAmount);
    }
    for (const [key, damage] of result.tileDamage) {
      if (damage < DAMAGE_VISIBLE_THRESHOLD) continue;
      const [q, r] = key.split(",").map(Number);
      const coord = { q, r };
      const delayMs = (result.arrivalRound.get(key) ?? 0) * ROUND_DURATION_MS;
      const reveal = (revealNow: number) => {
        hazardOverlay.show(kind, coord, surfaceAt(coord), damage, revealNow);
        if (result.destroyedDefenses.includes(key)) playSound("hazard_breach");
        else if (result.overwhelmedDefenses.includes(key)) playSound("hazard_overwhelmed");
      };
      if (delayMs <= 0) reveal(now);
      else later(() => reveal(performance.now()), delayMs);
    }
  }

  /** STEP_PROMPT_pacing_telegraph_preview.md Section 2: how long the wave-sweep takes to visually finish (the last tile's staggered reveal, plus a buffer for its own reveal/settle animation) — used to time the aftermath summary so it appears right as the sweep actually ends, not mid-sweep or with an awkward gap after. */
  function sweepDurationMs(result: HazardResult): number {
    let maxRound = 0;
    for (const round of result.arrivalRound.values()) maxRound = Math.max(maxRound, round);
    return maxRound * ROUND_DURATION_MS + 500;
  }

  /**
   * A short narrated aftermath beat (Section 2's third polish item) once the
   * sweep visually finishes, rather than the sweep ending and meters just
   * silently updating in the corner — Resilience delta, Trust delta (only
   * shown if it actually moved — Flood alone never touches Trust), and how
   * many defenses breached/overwhelmed.
   */
  function describeAftermath(kind: "Flood" | "Storm Surge", result: HazardResult, resilienceBefore: number, trustBefore: number): string {
    const resilienceDelta = Math.round(state.resilience - resilienceBefore);
    const trustDelta = Math.round(state.trust - trustBefore);
    const parts = [`${kind} resolved`, `Resilience ${resilienceDelta <= 0 ? resilienceDelta : `+${resilienceDelta}`}`];
    if (trustDelta !== 0) parts.push(`Trust ${trustDelta <= 0 ? trustDelta : `+${trustDelta}`}`);
    if (result.destroyedDefenses.length > 0) {
      parts.push(`${result.destroyedDefenses.length} defense${result.destroyedDefenses.length === 1 ? "" : "s"} breached`);
    }
    if (result.overwhelmedDefenses.length > 0) {
      parts.push(`${result.overwhelmedDefenses.length} overwhelmed`);
    }
    return parts.join(", ");
  }

  /**
   * Fires once the wave-sweep visually finishes: the aftermath banner, then
   * — STEP_PROMPT_balance_tuning_findings.md Section 2 — the end-of-era
   * screen if this hazard was the one that took Resilience to zero. Reads
   * `state.isEraOver` fresh at fire time (not a value captured earlier),
   * since this callback runs after a real delay and resilience is exactly
   * what could have changed during it.
   */
  function showAftermathAndCheckEraEnd(kind: "Flood" | "Storm Surge", result: HazardResult, resilienceBefore: number, trustBefore: number): void {
    hud.showBanner(describeAftermath(kind, result, resilienceBefore, trustBefore), 4000);
    // The sweep is over, so the names come back and the weather starts
    // clearing. It eases down over several seconds rather than snapping, so
    // the aftermath has the same weight as the build-up did.
    mapLabels.setVisible(true);
    stormImpactActive = false;
    storm.setIntensity(floodTelegraphing || cycloneTelegraphing ? TELEGRAPH_STORM_INTENSITY : 0);

    // Order matters. A hazard can be simultaneously the thing that completes
    // the level (it was the last one needed) and the thing that empties
    // Resilience. Checking objectives FIRST means a player who met every goal
    // on the storm that finished them off is credited with the clear rather
    // than being handed a loss — the friendlier reading, and the one that
    // matches what they actually achieved.
    const cleared = refreshObjectives();
    const lost = !cleared && state.isEraOver;

    // The after-storm explanation is skipped when this storm also ended the
    // run. The results screen is about to take over as the summing-up moment,
    // and stacking two panels would mean the player dismisses one without
    // reading it — in practice the storm report, because the results screen
    // is what has the buttons they want. The lesson is worth more on the
    // storms they play THROUGH, where they can still act on it.
    if (!cleared && !lost) showStormReport(kind, result);

    if (cleared) {
      finishRun(true);
      return;
    }
    if (lost) finishRun(false);
  }

  // --- Monsoon Flood + Cyclone resolution -----------------------------------------
  //
  // STEP_PROMPT_pacing_telegraph_preview.md: the scheduled/telegraphed
  // loop is the real game's actual pacing loop — confirmed directly with the
  // project owner. STEP_PROMPT_remove_schedule_confirm_shadowing.md's
  // removal was a testing-phase choice, not the shipped design; this section
  // is rebuilt from that pass's pre-removal git history (the functions were
  // genuinely deleted, not just disconnected — see cycloneIcon's/
  // tilesOfType()'s own comments above). The Test Hazards panel
  // (`?debughazards`) stays exactly as it was: a separate, permanent manual
  // trigger, not a placeholder for this.

  const FLOOD_TELEGRAPH_COLOR = new THREE.Color("#0b2033");
  /**
   * STEP_PROMPT_ghats_wave_demo.md Section 1: Storm Surge only, for now —
   * both the open-water wave and the inland channel-push the demo in
   * Section 2/3 shows already come out of one `resolveCyclone()` call (see
   * that pass's own Section 0), so Flood isn't needed to demo them. Disabled
   * here, not deleted — same "commented as intentionally inert, brought back
   * later" convention this project used for the whole telegraph system once
   * already (`STEP_PROMPT_pacing_telegraph_preview.md`). Gates only the
   * scheduled path in `checkHazardSchedule()` below and the HUD's incoming-
   * hazard readout (`hazardIncomingInfo()`) — the Test Hazards panel's manual
   * Flood trigger and the `?flood=` dev param are deliberately untouched,
   * per that same step prompt's own rule that the manual tool stays
   * independent of the schedule.
   */
  const FLOOD_HAZARD_ENABLED = level.hazards.floodEnabled;
  /**
   * STEP_PROMPT_balance_tuning_findings.md Section 1: the original 15/11
   * pair was simulation-confirmed broken — with 52 Storm-Surge-exposed
   * tiles and an 11-turn Cyclone clock, fewer than 10% of them can
   * possibly be defended before the first hit, so 100% of simulated runs
   * (any bot strategy) died at exactly turn 22, regardless of how well the
   * player built. Tripling both intervals and halving the severity
   * baseline (see `rolledSeverity()` below) was the empirically-best zone
   * found by sweeping interval × severity together: real spread (66-118
   * turns survived) where a defense-first strategy's floor clearly beats a
   * scattershot one's, instead of an identical death every time. This is a
   * feel-tuning starting point, not a final answer — nudge from this zone
   * if it plays too slow or too generous, not back toward the original.
   */
  const FLOOD_INTERVAL_TURNS = level.hazards.floodIntervalTurns;
  const FLOOD_TELEGRAPH_TURNS = level.hazards.floodTelegraphTurns;
  let nextFloodAtTurn = FLOOD_INTERVAL_TURNS;

  let floodTelegraphing = false;
  /**
   * STEP_PROMPT_pacing_telegraph_preview.md Section 1: rolled once, the
   * moment the telegraph window opens, not re-rolled again when the
   * countdown actually reaches zero — what gets telegraphed is what
   * happens; `checkHazardSchedule()` below uses this exact value (falling
   * back to a fresh roll only if it's somehow unset) rather than calling
   * `rolledSeverity()` a second time.
   */
  let pendingFloodSeverity: number | null = null;

  /**
   * Section 6 item 3: the cloud layer telegraphs either hazard, independent
   * of the HUD/terrain-tint telegraph — and now so does the weather.
   *
   * The storm sits at a low simmer through the telegraph window rather than
   * arriving all at once. That is the whole point of a telegraph: a player
   * who looks up and sees the light going should reach the same conclusion
   * the HUD countdown gives them in numbers, and should still have turns left
   * to plant something.
   */
  const TELEGRAPH_STORM_INTENSITY = 0.4;

  function updateCloudVisibility(): void {
    const telegraphing = floodTelegraphing || cycloneTelegraphing;
    cloudLayer.setVisible(telegraphing);
    // Never lowers the dial during an actual impact: `applyHazardResult` has
    // pinned it to 1 and clears the telegraph flags in the same breath, and
    // this runs in between.
    if (!stormImpactActive) storm.setIntensity(telegraphing ? TELEGRAPH_STORM_INTENSITY : 0);
  }

  /** True from the moment a hazard lands until its sweep finishes, so the telegraph cannot pull the weather back down mid-storm. */
  let stormImpactActive = false;

  function updateFloodTelegraph(): void {
    const turnsUntil = nextFloodAtTurn - state.turn;
    const telegraphing = turnsUntil > 0 && turnsUntil <= FLOOD_TELEGRAPH_TURNS;
    if (telegraphing && !floodTelegraphing) {
      playSound("hazard_telegraph");
      pendingFloodSeverity = rolledSeverity();
    }
    floodTelegraphing = telegraphing;
    for (const coord of tilesOfType("river")) terrain.setTint(coord, telegraphing ? FLOOD_TELEGRAPH_COLOR : null);
    updateCloudVisibility();
    updateHazardTestSchedule();
  }

  /**
   * STEP_PROMPT_hazard_science.md Section 5: the compound mechanic isn't just
   * calendar overlap (both hazards already trigger on independent schedules
   * and can coincidentally land close together, unchanged) — it's the Flood
   * resolver actually checking whether a Storm Surge Wave is concurrently
   * active before adding its downstream/tidal-push source (Section 3).
   * "Concurrently active" is generous on purpose: currently telegraphing (a
   * surge visibly imminent) OR resolved within the last couple of turns
   * (its surge is still realistically working through the system) both
   * count — not just "resolving on the exact same turn."
   */
  const STORM_SURGE_COMPOUND_WINDOW_TURNS = 2;

  /**
   * Resolves the flood: visible in-scene (rising water, defenses absorbing/
   * failing/degrading), not just meter numbers. Called either by the real
   * schedule (`checkHazardSchedule()`, via `scheduleHazardArrival()`'s
   * delayed callback) or by the Test Hazards panel / dev URL params, which
   * behave identically in every way except where the severity number came
   * from — STEP_PROMPT_manual_only_mode.md already removed the only thing
   * that used to differ (an era-end consequence to skip).
   */
  function triggerFlood(baseSeverity: number): void {
    const resilienceBefore = state.resilience;
    const trustBefore = state.trust;
    const stormSurgeActive = cycloneTelegraphing || state.turn - lastStormSurgeResolvedTurn <= STORM_SURGE_COMPOUND_WINDOW_TURNS;
    const result = resolveMonsoonFlood(state, baseSeverity, stormSurgeActive);
    applyHazardResult("flood", result, performance.now());
    for (const coord of tilesOfType("river")) terrain.setTint(coord, null);
    floodTelegraphing = false;
    pendingFloodSeverity = null;
    updateCloudVisibility();
    nextFloodAtTurn = state.turn + FLOOD_INTERVAL_TURNS;
    updateHazardTestSchedule();
    playSound("hazard_resolve");
    refreshHud();
    later(() => showAftermathAndCheckEraEnd("Flood", result, resilienceBefore, trustBefore), sweepDurationMs(result));
  }

  // --- Cyclone telegraph + resolution -------------------------------------------

  const CYCLONE_TELEGRAPH_COLOR = new THREE.Color("#3a3348");
  /** STEP_PROMPT_balance_tuning_findings.md Section 1: same retune as `FLOOD_INTERVAL_TURNS` above, same reasoning — see that constant's comment. */
  const CYCLONE_INTERVAL_TURNS = level.hazards.cycloneIntervalTurns;
  const CYCLONE_TELEGRAPH_TURNS = level.hazards.cycloneTelegraphTurns;
  let nextCycloneAtTurn = CYCLONE_INTERVAL_TURNS;

  function coastalCentroid(): { x: number; z: number } | null {
    const coords = tilesOfType("coast", "estuary");
    if (coords.length === 0) return null;
    let x = 0;
    let z = 0;
    for (const c of coords) {
      const w = axialToWorld(c, 1.0);
      x += w.x;
      z += w.z;
    }
    return { x: x / coords.length, z: z / coords.length };
  }

  let cycloneTelegraphing = false;
  /** Same pinning reasoning as pendingFloodSeverity above. */
  let pendingCycloneSeverity: number | null = null;
  /** Section 5's compound-mechanic window (see STORM_SURGE_COMPOUND_WINDOW_TURNS above) — the turn a Storm Surge Wave last actually resolved, so a Flood shortly after still counts as concurrent. */
  let lastStormSurgeResolvedTurn = -Infinity;

  function updateCycloneTelegraph(): void {
    const turnsUntil = nextCycloneAtTurn - state.turn;
    const telegraphing = turnsUntil > 0 && turnsUntil <= CYCLONE_TELEGRAPH_TURNS;
    if (telegraphing && !cycloneTelegraphing) {
      playSound("hazard_telegraph");
      pendingCycloneSeverity = rolledSeverity();
    }
    cycloneTelegraphing = telegraphing;
    for (const coord of tilesOfType("coast", "estuary")) {
      terrain.setTint(coord, telegraphing ? CYCLONE_TELEGRAPH_COLOR : null, 0.45);
    }
    const centroid = coastalCentroid();
    cycloneIcon.visible = telegraphing && centroid !== null;
    if (telegraphing && centroid) cycloneIcon.position.set(centroid.x, 2.2, centroid.z);
    updateCloudVisibility();
    updateHazardTestSchedule();
  }

  /** Resolves the cyclone: wind+surge combined, Cyclone Shelter protecting Trust rather than land. See triggerFlood's own comment for who calls this and why they behave identically. */
  function triggerCyclone(baseSeverity: number): void {
    const resilienceBefore = state.resilience;
    const trustBefore = state.trust;
    const result = resolveCyclone(state, baseSeverity);
    applyHazardResult("storm", result, performance.now());
    // STEP_PROMPT_test_slider_resort_damage.md Section 3: Storm Surge only,
    // building-kind elements only — `damagedBuildings` is already exactly
    // "a House/Resort that just crossed the same damage threshold the Trust
    // deduction above uses," reused directly rather than a second check.
    for (const coord of keysToCoords(result.damagedBuildings)) {
      elements.setBuildingDamagedVisual(coord);
    }
    lastBuildingsDamaged = result.damagedBuildings.length;
    const sweepMs = sweepDurationMs(result);
    // STEP_PROMPT_ghats_wave_demo.md Section 2/3: the wave-front spectacle,
    // layered on top of applyHazardResult()'s own per-tile reveals above —
    // an expanding open-water ring plus a river-channel push, both synced to
    // this same result's real arrivalRound data (see WaveFrontManager's own
    // comment). coastalCentroid() is the same origin point the telegraph
    // icon already uses; skipped entirely (rather than falling back to some
    // arbitrary point) on the same map-has-no-coast/estuary edge case that
    // already makes the icon itself not appear.
    const origin = coastalCentroid();
    if (origin) {
      waveFront.trigger({
        result,
        originWorld: origin,
        terrainIdAt: (coord) => terrain.terrainIdAt(coord),
        heightAt: (coord) => terrain.heightAt(coord),
        hexSize: 1.0,
        roundDurationMs: ROUND_DURATION_MS,
        nowMs: performance.now(),
        durationMs: sweepMs
      });
    }
    for (const coord of tilesOfType("coast", "estuary")) terrain.setTint(coord, null);
    cycloneIcon.visible = false;
    cycloneTelegraphing = false;
    pendingCycloneSeverity = null;
    updateCloudVisibility();
    lastStormSurgeResolvedTurn = state.turn;
    nextCycloneAtTurn = state.turn + CYCLONE_INTERVAL_TURNS;
    updateHazardTestSchedule();
    playSound("hazard_resolve");
    refreshHud();
    later(() => showAftermathAndCheckEraEnd("Storm Surge", result, resilienceBefore, trustBefore), sweepMs);
  }

  /**
   * STEP_PROMPT_hazard_test_sliders.md's nice-to-have: orients whoever's
   * testing without them needing to wait out the schedule. Kept as its own
   * function (not folded into `refreshHud()`, unlike `hazardIncomingInfo()`
   * above) purely because the Test Hazards panel is optional (`null` unless
   * `?debughazards` is set) — folding an always-needed `?.`-guarded call
   * into every `refreshHud()` invocation is fine either way, but keeping it
   * separate here means `refreshHud()` itself never needs to know the panel
   * might not exist. STEP_PROMPT_pacing_telegraph_preview.md: now that
   * the schedule is genuinely live again, this readout is a real countdown
   * once more, not an informational "would've been" note.
   */
  function updateHazardTestSchedule(): void {
    hazardTestPanel?.setScheduleInfo(nextCycloneAtTurn - state.turn, nextFloodAtTurn - state.turn);
  }
  updateHazardTestSchedule();

  // --- Hazard preview --------------------------------------------------------------
  //
  // STEP_PROMPT_pacing_telegraph_preview.md Section 3: read-only —
  // resolveMonsoonFlood()/resolveCyclone() are NOT pure (they call
  // destroyDefense()/degradeDefense()/drawDownFloodBuffer()/
  // applyHazardOutcome() directly on whatever GameState they're given), so
  // every preview here runs against a throwaway `state.clone()`, never the
  // real `state` — see GameState.clone()'s own comment for why this matters.
  //
  // Two independent source registries, unioned into one set of ghost tiles
  // by refreshPreview(): "hud-*" (the main HUD's single toggle, tracking
  // whichever hazard(s) are currently imminent) and "panel-*" (the Test
  // Hazards panel's own per-row checkboxes, independent of the schedule).
  // Both can be active at once without conflict.

  const activePreviewSources = new Map<string, { kind: "flood" | "storm"; severity: number }>();

  /**
   * Re-clones state and re-resolves for every currently active preview
   * source, replacing every ghost tile with a fresh set. Cheap enough (the
   * same resolver a real trigger uses, against a throwaway clone, over a
   * ~150-tile map) to call on every build/remove while a preview is active —
   * which is exactly what makes "what if I add one more Dune here" genuinely
   * live instead of a static one-shot snapshot.
   */
  function refreshPreview(): void {
    hazardOverlay.clearPreview();
    // Panjim 2050's locked Forecast used to ghost its zones here. The warning
    // heat (HeatOverlay) replaced that: it says the same thing per tile, and
    // truthfully. The Forecast keeps its outline and label until the heat starts.
    if (activePreviewSources.size === 0) return;
    const stormSurgeActive = cycloneTelegraphing || state.turn - lastStormSurgeResolvedTurn <= STORM_SURGE_COMPOUND_WINDOW_TURNS;
    for (const source of activePreviewSources.values()) {
      const previewState = state.clone();
      const result =
        source.kind === "flood"
          ? resolveMonsoonFlood(previewState, source.severity, stormSurgeActive)
          : resolveCyclone(previewState, source.severity);
      for (const [key, damage] of result.tileDamage) {
        if (damage < DAMAGE_VISIBLE_THRESHOLD) continue;
        const [q, r] = key.split(",").map(Number);
        const coord = { q, r };
        hazardOverlay.showPreview(coord, terrain.heightAt(coord), damage);
      }
    }
  }

  /** Sets or clears one named preview source. Callers batch multiple changes then call `refreshPreview()` once, rather than each `set` re-resolving independently. */
  function setPreviewSource(key: string, source: { kind: "flood" | "storm"; severity: number } | null): void {
    if (source) activePreviewSources.set(key, source);
    else activePreviewSources.delete(key);
  }

  /** Clears every preview source and tile — used by resetBoard() and whenever the HUD toggle turns off. */
  function clearAllPreviews(): void {
    activePreviewSources.clear();
    hazardOverlay.clearPreview();
    hudPreviewOn = false;
    hud.setPreviewActive(false);
  }

  let hudPreviewOn = false;

  /** The main HUD's own toggle button — see `Hud`'s constructor callback above. */
  function toggleHudPreview(): void {
    hudPreviewOn = !hudPreviewOn;
    hud.setPreviewActive(hudPreviewOn);
    syncHudPreviewSources();
  }

  /**
   * Keeps the "hud-flood"/"hud-storm" preview sources matched to whatever's
   * currently imminent, at the exact severity the real resolution will use
   * (`pendingFloodSeverity`/`pendingCycloneSeverity` — see those variables'
   * own comment for why a pre-rolled, pinned value is what makes this a true
   * preview rather than an approximation). Called whenever telegraph state
   * might have changed (every build) so an active preview keeps pace with
   * the schedule — including clearing itself if the window closes.
   */
  function syncHudPreviewSources(): void {
    if (!hudPreviewOn) {
      setPreviewSource("hud-flood", null);
      setPreviewSource("hud-storm", null);
    } else {
      setPreviewSource("hud-flood", floodTelegraphing && pendingFloodSeverity !== null ? { kind: "flood", severity: pendingFloodSeverity } : null);
      setPreviewSource("hud-storm", cycloneTelegraphing && pendingCycloneSeverity !== null ? { kind: "storm", severity: pendingCycloneSeverity } : null);
    }
    refreshPreview();
  }

  /** Called from `refreshHud()`: hides the HUD toggle (and force-clears it, not just its label) once nothing is imminent to preview anymore. */
  function syncHudPreviewAvailability(incoming: { imminent: boolean }[]): void {
    const available = incoming.some((h) => h.imminent);
    hud.setPreviewAvailable(available);
    if (!available && hudPreviewOn) {
      hudPreviewOn = false;
      setPreviewSource("hud-flood", null);
      setPreviewSource("hud-storm", null);
      refreshPreview();
    } else if (available && hudPreviewOn) {
      syncHudPreviewSources();
    }
  }

  // refreshHud() calls hazardIncomingInfo() (see above), which reads
  // nextCycloneAtTurn/nextFloodAtTurn — both `let` bindings declared earlier
  // in this section, so this is safe. Its first call stays here, right after
  // updateHazardTestSchedule()'s own first call, matching that function's
  // identical constraint — no benefit to moving it, and this spot is already
  // proven safe (a real TDZ bug here was caught and fixed once already, in
  // STEP_PROMPT_hud_instrument_cluster.md).
  refreshHud();

  // --- Board reset -----------------------------------------------------------------

  /**
   * STEP_PROMPT_manual_only_mode.md: formerly `checkEraEnd()` — fired
   * automatically the instant Resilience hit zero (Section 2's original
   * soft-era-loop). Repurposed into a manual-only action: no `isEraOver`
   * guard, so it always runs when called, regardless of what Resilience
   * currently reads. Callers now: the Test Hazards panel's "Reset Board"
   * button, and — STEP_PROMPT_balance_tuning_findings.md Section 2 —
   * `EraEndScreen`'s "Start New Era" button, the real player-facing path
   * now that one exists. The reset sequence itself is unchanged — already
   * correct and tested — just no longer self-triggering.
   */
  function resetBoard(): void {
    playSound("era_end");
    hud.showBanner("Board reset.");

    elements.reset();
    hazardOverlay.reset();
    hazardTestPanel?.reset(); // STEP_PROMPT_hazard_test_sliders.md's Verify: panel state doesn't need to persist across a reset
    nuggetPopup?.reset(); // STEP_PROMPT_knowledge_nuggets.md Part C: same "doesn't need to persist across a reset" convention
    clearAllPreviews(); // STEP_PROMPT_pacing_telegraph_preview.md Section 3: a stale preview from before the reset shouldn't survive it

    state.startNewEra(); // clears built elements (re-seeding the pre-built Houses) — state.claimed stays every tile, same as always now
    terrain.resetClaims(keysToCoords(state.claimed));
    for (const seed of startingElements) {
      elements.place(seed.coord, seed.elementId, terrain.heightAt(seed.coord));
    }
    nextFloodAtTurn = FLOOD_INTERVAL_TURNS;
    nextCycloneAtTurn = CYCLONE_INTERVAL_TURNS;
    updateHazardTestSchedule();

    refreshHud();
  }

  // --- Hazard schedule --------------------------------------------------------------

  /**
   * Section 2: "a slowly rising monsoon intensity / cyclone season
   * modifier" biases future severity upward within an era. STEP_PROMPT_
   * balance_tuning_findings.md Section 1: the base term dropped 1.0 → 0.5
   * (the spread and the permanent `severityBaseline` creep are untouched —
   * only the floor moved) as part of the same interval retune above; see
   * `FLOOD_INTERVAL_TURNS`'s comment for the simulation finding behind it.
   */
  function rolledSeverity(): number {
    // Same shape as before — a floor plus a random band plus the era's
    // standing creep — but every term is now the level's own, and the roll
    // comes from this session's seeded generator rather than Math.random().
    // Two players on the same level therefore get the same storm sequence,
    // which is the precondition for comparing their scores at all.
    return level.hazards.severityBase + rng.next() * level.hazards.severitySpread + state.severityBaseline;
  }

  // STEP_PROMPT_pacing_telegraph_preview.md Section 1: how long the
  // arrival beat (flash + sound) plays before the actual resolution/wave-
  // sweep starts — long enough to read as its own discrete moment, short
  // enough not to feel like a loading delay. PLACEHOLDER pacing number, same
  // "flag it, let feel-tuning refine it" convention as ROUND_DURATION_MS.
  const HAZARD_ARRIVAL_BEAT_MS = 450;

  /**
   * The countdown-hits-zero moment, distinct from the wave-sweep that
   * follows it: a screen-edge flash + sound immediately, then the real
   * resolution (and its own wave-sweep spectacle) after a short beat. Only
   * used by the scheduled path (`checkHazardSchedule()` below) — the Test
   * Hazards panel's "Trigger now" stays instant-resolve-on-click, exactly as
   * it already was, since there's no telegraphed anticipation to pay off
   * there.
   */
  function scheduleHazardArrival(kind: "flood" | "storm", fire: () => void): void {
    playSound("hazard_arrival");
    hud.flashArrival(kind === "flood" ? `#${FLOOD_TELEGRAPH_COLOR.getHexString()}` : `#${CYCLONE_TELEGRAPH_COLOR.getHexString()}`);
    later(fire, HAZARD_ARRIVAL_BEAT_MS);
  }

  /**
   * STEP_PROMPT_remove_claiming.md: Build is now the sole action that
   * advances a turn (Claim used to own this job, including this check) —
   * called once after any successful `state.build()`, so a hazard fires (or
   * its telegraph updates) the moment the schedule's turn is actually
   * reached, regardless of which tile/element triggered it. The player
   * controls their own pace entirely (turns only advance via their own
   * build actions) but not the exact moment a telegraphed hazard lands,
   * once its countdown reaches zero — that's the actual source of the
   * tension, preserved here deliberately: resolution happens inside this
   * same call, not on a separate hidden tick.
   */
  function checkHazardSchedule(): void {
    // Panjim 2050 schedules its own challenges (see PanjimController).
    if (panjim) return;
    if (FLOOD_HAZARD_ENABLED) {
      if (state.turn >= nextFloodAtTurn) {
        const severity = pendingFloodSeverity ?? rolledSeverity();
        scheduleHazardArrival("flood", () => triggerFlood(severity));
      } else {
        updateFloodTelegraph();
      }
    }

    if (state.turn >= nextCycloneAtTurn) {
      const severity = pendingCycloneSeverity ?? rolledSeverity();
      scheduleHazardArrival("storm", () => triggerCyclone(severity));
    } else {
      updateCycloneTelegraph();
    }
  }

  // --- Panjim 2050 challenges -----------------------------------------------------

  /**
   * Panjim 2050's challenge staging, driven by PanjimController.stageChallenge:
   * the weather comes in, then each zone gets its own moment in turn, then it
   * clears. The outcome was decided when the challenge landed; this shows it.
   */
  let stormDirector: StormDirector | null = null;
  /** Tiles the Aftermath replay has tinted, to clear after it. */
  const replayTinted: AxialCoord[] = [];
  /**
   * The calm after the finale's storm: the sky clears, the people and boats
   * come back out, the birds on the defences show themselves, and the calm
   * bed plays. A click ends it early.
   */
  function calmEnding(ms: number): Promise<void> {
    storm.setIntensity(0);
    ambientLife?.setPaused(false);
    reactions.setAmbientPaused(false);
    stormSound.calm(ms / 1000);
    // Section 36.3: the music goes soft for the finale, and stays soft on its cards and the feedback form.
    music.finale();
    let shown = 0;
    for (const placed of elements.placedElements()) {
      if (shown >= 10 || !["mangrove", "khazan", "sandy_vegetation", "dune"].includes(placed.elementId)) continue;
      const delay = 300 + shown * 320;
      later(() => reactions.trigger(placed.elementId, placed.x, placed.y, placed.z, placed.top), delay);
      shown++;
    }
    return new Promise((resolve) => {
      const abort = new AbortController();
      const done = (): void => {
        abort.abort();
        resolve();
      };
      window.setTimeout(done, ms);
      window.setTimeout(() => document.addEventListener("pointerdown", done, { signal: abort.signal, capture: true }), 400);
    });
  }
  const stormSound = new StormSound();
  /** Section 36.4: the bird cycle's place, for this session only. */
  const buildSounds = new BuildSounds();
  /**
   * A defence landing: in Panjim and the Tutorial its recorded sound (a bird call for the living coast) in place of
   * the synthesised tone; the tone still, on anything else, and if the sample has not loaded yet. Never both.
   */
  function playBuildSound(elementId: string): void {
    const sample = panjim ? buildSounds.sampleFor(elementId) : null;
    if (!sample || !playSample(sample)) playSound("build");
  }
  /** The words over defences answering a storm ("Absorbed"); they follow their tile as the camera moves. */
  const stormWords: { el: HTMLElement; coord: AxialCoord }[] = [];
  function placeStormWord(word: { el: HTMLElement; coord: AxialCoord }): void {
    const world = axialToWorld(word.coord, 1.0);
    const screen = worldToScreen(world.x, terrain.heightAt(word.coord) + 0.6, world.z);
    word.el.style.left = `${Math.round(screen.x)}px`;
    word.el.style.top = `${Math.round(screen.y)}px`;
  }
  /**
   * Section 34b.16: every storm word over its tile, and one that would sit on a word placed before it (a dune and
   * pandanus side by side both saying "Absorbed") lifted just clear of it.
   */
  function placeStormWords(): void {
    const placed: { x: number; y: number; w: number; h: number }[] = [];
    for (const word of stormWords) {
      placeStormWord(word);
      const w = word.el.offsetWidth;
      const h = word.el.offsetHeight;
      const x = parseFloat(word.el.style.left);
      let y = parseFloat(word.el.style.top);
      // Its box hangs above the point, centred across it (the CSS translates it by -50%, -100%).
      const clash = (p: { x: number; y: number; w: number; h: number }): boolean => Math.abs(p.x - x) < (p.w + w) / 2 + 2 && y - h < p.y + 2 && p.y - p.h < y + 2;
      for (let k = 0; k < 6 && placed.some(clash); k++) y = Math.min(...placed.filter(clash).map((p) => p.y - p.h)) - 3;
      word.el.style.top = `${Math.round(y)}px`;
      placed.push({ x, y, w, h });
    }
  }
  /** The storm player, made on first use (Panjim 2050 only: it needs the run's zones). */
  function stormDirectorFor(): StormDirector {
    if (stormDirector) return stormDirector;
    stormDirector = new StormDirector({
      ...(creekVisual ? { creek: { setSurge: (surge) => creekVisual.setSurge(surge), centres: creekVisual.centres } } : {}),
      tiles: levelTiles,
      heightAt: (coord) => terrain.heightAt(coord),
      zones: panjim!.run.zones!,
      water: stormWater,
      sky: stormSky,
      weather: storm,
      elementAt: (key) => state.elements.get(key)?.elementId,
      degradeAt: (key) => state.elements.get(key)?.degradeAmount ?? 0,
      focusOn: (x, z) => focusOn(x, z, false),
      fitTo: (w, d) => fitTo(w, d, false),
      setTint: (coord, tint, blend) => terrain.setTint(coord, tint, blend),
      // Section 21.3: a home the storm takes drops into its ruin as the water or the wind reaches it; a landmark
      // the water reaches past the line shows its damage then.
      houseLost: (coord) => {
        elements.setBuildingRuinedVisual(coord);
        flooded.push(`${coord.q},${coord.r}`);
        floodMarks.show(flooded);
      },
      landmarks: levelMap.monuments.map((m) => `${m.q},${m.r}`),
      landmarkDamaged: (coord, level) => monuments.setDamage(coord, level),
      defenceFailed: (coord) => {
        // Section 25.1: a broken seawall or dam stays on the board, drawn broken.
        if (state.elements.get(`${coord.q},${coord.r}`)?.broken) elements.setBrokenVisual(coord);
        else elements.destroy(coord);
        playSound("hazard_breach");
      },
      defenceWorn: (coord, degrade) => elements.setDegradeVisual(coord, degrade),
      defenceAnswers: (coord, elementId) => {
        const world = axialToWorld(coord, 1.0);
        buildFlourish.play(world.x, terrain.heightAt(coord), world.z, performance.now());
        reactions.trigger(elementId, world.x, terrain.heightAt(coord), world.z);
      },
      // Section 31.4: in the Tutorial each defence says its name as the storm reaches it.
      defenceName: (elementId) => (panjim?.tutorial ? (CARD_NAME[elementId] ?? null) : null),
      standingNature: (key) => !!state.elements.get(key)?.fromStart,
      label: (coord, text, tone, brief) => {
        const el = document.createElement("div");
        el.className = `storm-word ${tone}${brief ? " named" : ""}`;
        el.textContent = text;
        container.appendChild(el);
        const word = { el, coord };
        stormWords.push(word);
        placeStormWords();
        window.setTimeout(() => {
          el.remove();
          stormWords.splice(stormWords.indexOf(word), 1);
        }, 3300);
      },
      screenFlash: () => {
        stormFlash.classList.remove("on");
        void stormFlash.offsetWidth;
        stormFlash.classList.add("on");
      },
      reducedMotion: () => storm.isReducedMotion,
      ambience: (wind, sea, rain) => stormSound.levels(wind, sea, rain),
      sound: (cue) => {
        if (cue === "thunder") stormSound.thunder();
        else if (cue === "absorbed") playSound("chime");
        else if (cue === "overwhelmed") playSound("hazard_overwhelmed");
        else if (cue === "end") {
          stormSound.quiet();
          // Section 36.3: the storm is over, the music comes back (and plays on under the result cards).
          music.stormEnd();
        }
      }
    });
    return stormDirector;
  }

  function panjimFxBegin(kind: string): void {
    void kind;
    // Section 36.3: the music fades out over the storm's lead in; the storm's own sound takes over.
    music.stormBegin();
    // Section 37.8 (review): a set move held for the pointer is stale once a storm begins; the storm frames itself.
    pendingCameraMove = null;
    stormImpactActive = true;
    storm.setIntensity(1);
    mapLabels.setVisible(false);
    buildPopover.hide();
    // Everyone goes indoors: walkers, boats and the background creatures.
    ambientLife?.setPaused(true);
    reactions.setAmbientPaused(true);
  }

  function panjimFxZone(
    zone: import("@core/zones").ZoneOutcome,
    outcome: import("@core/zones").ChallengeOutcome,
    slow: boolean,
    durationMs: number,
    onHouseLost: () => void = () => {}
  ): void {
    const zones = panjim?.run.zones;
    if (!zones) return;
    const keys = zones.keys(zone.zoneId);
    const coords = keys.map((key) => {
      const [q, r] = key.split(",").map(Number);
      return { q, r };
    });
    // The camera goes to the zone. Closer, and slower, for the biggest save.
    let cx = 0;
    let cz = 0;
    for (const coord of coords) {
      const world = axialToWorld(coord, 1.0);
      cx += world.x;
      cz += world.z;
    }
    if (coords.length > 0) focusOn(cx / coords.length, cz / coords.length, false);
    if (slow) fitTo(18, 12, false);
    // The hazard's reach over the zone: how much got past its defence.
    const share = zone.incoming > 0 ? zone.leak / zone.incoming : 0;
    const kind: HazardKind = zone.hazard === "flood" ? "flood" : "storm";
    if (share > 0.05) {
      // Section 34b.14: a river flood never draws on the sea.
      for (const coord of coords) if (!(kind === "flood" && state.placed.get(`${coord.q},${coord.r}`)?.terrainId === "coast")) hazardOverlay.show(kind, coord, surfaceAt(coord), 0.3 + share * 1.2, performance.now());
    }
    // The defences answer one at a time: a ring and their creatures, in turn.
    const defenders = keys.filter((key) => {
      const def = ELEMENT_BY_ID.get(state.elements.get(key)?.elementId ?? "");
      // Section 41.2: the one rule for what answers this water (a seawall and the river in the storm that brings both).
      return !!def && answersHazard(def, zone.hazard, zone.storm);
    });
    const gap = Math.min(220, (durationMs * 0.8) / Math.max(1, defenders.length));
    defenders.forEach((key, i) => {
      later(() => {
        const [q, r] = key.split(",").map(Number);
        const world = axialToWorld({ q, r }, 1.0);
        buildFlourish.play(world.x, terrain.heightAt({ q, r }), world.z, performance.now());
        const inst = state.elements.get(key);
        if (inst && i < 6) reactions.trigger(inst.elementId, world.x, terrain.heightAt({ q, r }), world.z);
        if (inst) elements.setDegradeVisual({ q, r }, inst.degradeAmount);
      }, i * gap);
    });
    for (const key of zone.failed) {
      const [q, r] = key.split(",").map(Number);
      // Section 25.1: a broken seawall or dam stays on the board, drawn broken.
      if (state.elements.get(key)?.broken) elements.setBrokenVisual({ q, r });
      else elements.destroy({ q, r });
      playSound("hazard_breach");
    }
    // The houses lost here go one at a time, most exposed first (the order
    // the resolver lost them in), each ticking the Houses saved counter down.
    const lostHere = outcome.damagedHouses.filter((key) => zones.zoneOf(key) === zone.zoneId);
    const houseGap = lostHere.length > 0 ? (durationMs * 0.85) / lostHere.length : 0;
    lostHere.forEach((key, i) => {
      later(() => {
        const [q, r] = key.split(",").map(Number);
        elements.setBuildingDamagedVisual({ q, r });
        onHouseLost();
      }, i * houseGap);
    });
    playSound(zone.held ? "build" : "hazard_overwhelmed");
    runTracker.recordHazard({
      totalDamage: zone.leak,
      damagedTiles: zone.housesDamaged,
      destroyed: zone.failed.length,
      overwhelmed: zone.overwhelmed.length
    });
  }

  function panjimFxEnd(): void {
    // A storm staged without the storm director has no "end" cue: the music comes back here (no change after the finale).
    music.stormEnd();
    ambientLife?.setPaused(false);
    reactions.setAmbientPaused(false);
    stormImpactActive = false;
    storm.setIntensity(0);
    mapLabels.setVisible(true);
    const focus = axialToWorld(levelMap.focus, 1.0);
    focusOn(focus.x, focus.z, false);
    fitTo(openingFit.width, openingFit.depth, false);
    refreshHud();
  }

  /** After a rewind or a resume: every element mesh rebuilt from the game state, with its growth, wear and damage. */
  function redrawPanjimBoard(): void {
    elements.reset();
    hazardOverlay.reset();
    forecastOutline.clear();
    for (const [key, inst] of state.elements) {
      const [q, r] = key.split(",").map(Number);
      const coord = { q, r };
      const def = ELEMENT_BY_ID.get(inst.elementId);
      if (!def) continue;
      // GROWTH_DISABLED_V1: growth and maturity reserved for a future version
      const growth = growsOnClock(def) ? state.maturityFraction(inst, def) : undefined;
      elements.place(coord, inst.elementId, terrain.heightAt(coord), { animate: false, growth });
      // A home a storm took is a ruin for the rest of the run (Section 21.3), after a rewind or a resume too.
      if (def.kind === "building" && inst.degradeAmount >= 1) elements.setBuildingRuinedVisual(coord);
      else if (inst.broken) elements.setBrokenVisual(coord);
      else if (inst.degradeAmount > 0) elements.setDegradeVisual(coord, inst.degradeAmount);
    }
    // The landmarks as the storms so far left them (Section 21.3).
    if (panjim) {
      const records = [...panjim.run.stormRecords.values()];
      for (const m of levelMap.monuments) monuments.setDamage({ q: m.q, r: m.r }, landmarkDamageSoFar(records, `${m.q},${m.r}`), true);
    }
    syncPanjimVisuals();
    refreshPreview();
  }

  // --- Build / defend popover --------------------------------------------------

  /**
   * Small tag shown beside an element's name in its popover row. `category`
   * only exists on defense-kind elements — falling through to it for
   * anything else (as an earlier version of this ternary did) silently
   * printed "undefined" for Yacht's cosmetic kind once that was added
   * (STEP_PROMPT_economy_food_yacht.md item 4), since it has no category.
   */
  function kindLabel(def: ElementDef): string | undefined {
    if (def.kind === "building" || def.kind === "cosmetic") return def.kind;
    return def.category;
  }

  /**
   * STEP_PROMPT_manual_only_mode.md Part C: the tile-info popover's own
   * "Remove" button, and — consolidated, not duplicated — the same logic
   * `__destroyForTest` below now calls into instead of repeating. Does
   * exactly what a catastrophic engineered-defense failure's own destroy
   * path does render-side (`elements.destroy()`) and state-side
   * (`state.elements.delete()`), plus the UI cleanup a manual removal also
   * needs: refresh the HUD (the tile's gone from `emptyTileCount`, any
   * meter it contributed to shifts) and close the popover so it doesn't
   * linger showing info for a tile that's now empty. No coin refund —
   * matches the current sandbox/testing framing; flagged in PROGRESS.md as
   * a placeholder policy for `STEP_PROMPT_balance_tuning.md` to revisit.
   */
  function removeElement(coord: AxialCoord): void {
    const key = `${coord.q},${coord.r}`;
    const removed = state.elements.get(key);
    elements.destroy(coord);
    state.elements.delete(key);
    // Give back the per-element tally (but not the Coin — see this
    // function's no-refund note below), so a "build 3 Mangroves" objective
    // can't be satisfied by cycling one tile three times.
    if (removed) runTracker.recordRemoval(removed.elementId);
    refreshHud();
    refreshPreview(); // STEP_PROMPT_pacing_telegraph_preview.md Section 3: removing a defense can change what an active preview would show, same as building one does
    buildPopover.hide();
  }

  /**
   * Section 3's "one tile, one element": a tile that already has something
   * built on it shows that element's info (name, category, effects) instead
   * of ever offering a second build menu — the UI should never let a player
   * attempt (or appear to attempt) building a second thing on an occupied tile.
   */
  function openTilePopover(coord: AxialCoord): void {
    // The coach's "click any tile" step waits on this. Set before the early
    // returns below so it also counts for a tile whose menu turns out to be
    // empty — the player did the thing they were asked to do, and telling
    // them otherwise because they happened to pick open sea would be wrong.
    //
    // The coach is normally driven from `refreshHud`, which a click does NOT
    // reach — opening a popover changes no game state. Without this nudge the
    // step would sit there telling the player to click a tile they had just
    // clicked, until they happened to build something.
    if (!hasOpenedTileMenu) {
      hasOpenedTileMenu = true;
      if (tutorialCoach && !tutorialCoach.isFinished) {
        tutorialCoach.update({
          standingByElement: standingCounts().byElement,
          turn: state.turn,
          hazardsSurvived: runTracker.snapshot().hazardsSurvived,
          hasOpenedTileMenu
        });
      }
    }

    const key = `${coord.q},${coord.r}`;
    const worldTop = surfaceAt(coord);
    const { x: wx, z: wz } = axialToWorld(coord, 1.0);
    const screen = worldToScreen(wx, worldTop + 0.3, wz);

    // Section 51.2: the north bank of the Mandovi is out of play: a click there does nothing.
    if (state.placed.get(key)?.northBank) return;
    // The east edge (Section 19.2) and the creek corner (30.1) are scenery: no build menu, one line saying so.
    if (state.isScenery(key)) {
      const east = levelMap.unplayableEastFrom !== undefined && coord.q + coord.r / 2 >= levelMap.unplayableEastFrom;
      // Section 30.1: the creek corner east of Merces is out of the game too (and out of the storms).
      const corner = state.placed.get(key)?.dry === true;
      buildPopover.showNote(screen.x, screen.y, corner ? "Outside Panjim: this creek corner is not part of this game" : east ? "Outside Panjim, not part of this game" : "North of the Mandovi: not part of this game");
      return;
    }

    // A monument's tile offers no build menu — it says what the building is.
    // That is the whole interaction those sixteen tiles have, and it is also
    // the only place in the game that teaches a player the board has real
    // places on it that they did not put there.
    const monument = monuments.at(coord);
    if (monument) {
      buildPopover.showInfo(screen.x, screen.y, {
        name: monument.name,
        kindLabel: "landmark",
        effects: {},
        note: "A Panjim landmark, placed from OpenStreetMap. It cannot be built on or removed."
      });
      // Selected: its name card stays up while its popover is open.
      selectedMonument = monument.name;
      mapLabels.setFocus(hoveredMonument ?? selectedMonument);
      return;
    }

    // Section 48.4: a creek tile opens one card, Dredge and clean, while the creek is choked; once clean it takes no tap.
    if (panjim && state.creek?.keys.has(key)) {
      if (state.creek.clean || !panjim.run.canDredge()) return;
      const controller = panjim;
      buildPopover.showDredgeCard(screen.x, screen.y, controller.dredgeKeeps(), () => void controller.dredge(), {
        avoid: [".panjim-clock", ".get-ready", ".maya-bubble:not([hidden])", ".maya-figure-wrap", ".creek-chip", ".map-corner", ".hud-chrome"],
        blocked: controller.isBusy,
        onHover: (on) => controller.dredgeHover(on)
      });
      return;
    }

    const built = state.elements.get(key);
    // Section 25.1: a broken seawall or dam opens the build menu: a new build replaces it.
    if (built && !built.broken) {
      const def = ELEMENT_BY_ID.get(built.elementId);
      if (!def) return;
      const spawned = reactions.trigger(built.elementId, wx, worldTop, wz);
      // Panjim 2050: whatever came to see is spotted for the Field Guide. Free.
      panjim?.spotted(spawned);
      // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
      const economy = !panjim || panjim.run.economyEnabled;
      buildPopover.showInfo(screen.x, screen.y, {
        // Section 34b.5: on Panjim, the build card's name ("Small dam", not "Small Dam").
        name: panjim ? (CARD_NAME[def.id] ?? def.name) : def.name,
        // No NBS / ENGINEERED / BUILDING tags on Panjim (Section 13).
        kindLabel: panjim ? undefined : kindLabel(def),
        // With coins off, what a thing earns is not shown: no money anywhere. Section 30.11 bug 6: on Panjim a
        // defence shows its biodiversity only (no carbon or resilience), and its rule line below.
        effects: panjim
          ? CARD_LINES[def.id]
            ? { biodiversity: cardBiodiversity(def.id) }
            : {}
          : economy
            ? def.effects
            : Object.fromEntries(Object.entries(def.effects).filter(([key]) => key !== "money")),
        removeLabel: panjim ? "Demolish (uses this year's build)" : undefined,
        removeNote: panjim && def.kind !== "building" ? TILE_NOTES.oneBuild : undefined,
        // Section 22.4 (owner decision): a ruined home stays ruined; no Repair on it, and the note says why.
        note:
          panjim && def.kind === "building" && built.degradeAmount >= 1
            ? "Ruined in a storm. In this game a ruined home stays ruined for the rest of the run: repair works on defenses only."
            : panjim && def.kind === "building"
              ? TILE_NOTES.home
            : panjim && isCracked(def, built, state.turn)
              ? `${crackedNote(def)}. In this game a seawall or small dam cracks at 10 years old.`
              : panjim && CARD_LINES[def.id]
                ? `In this game: ${(panjim.tutorial ? TUTORIAL_CARD_LINES : CARD_LINES)[def.id][0]}`
                : undefined,
        extraActions:
          panjim && panjim.run.needsRepair(coord)
            ? [
                {
                  label: economy ? `Repair (uses this year's build, ${panjim.run.repairCoin(coord)}c)` : "Repair (uses this year's build)",
                  disabled: economy && state.coin < panjim.run.repairCoin(coord),
                  onClick: () => {
                    panjim.repair(coord);
                    buildPopover.hide();
                  }
                }
              ]
            : undefined,
        // The city's homes cannot be demolished on Panaji (core/actionRun.ts `canDemolish`).
        onRemove: panjim && !panjim.run.canDemolish(coord) ? undefined : () => {
          if (!panjim) {
            removeElement(coord);
            return;
          }
          const removed = state.elements.get(key);
          // Section 41.3: a defence that stood before the run was never counted as built, so its removal is not counted either.
          if (panjim.demolish(coord) && removed && !removed.fromStart) runTracker.recordRemoval(removed.elementId);
          buildPopover.hide();
        }
      });
      return;
    }

    // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
    const hideCost = panjim !== null && !panjim.run.economyEnabled;
    const popoverOptions: PopoverOption[] = state
      .buildableAt(coord)
      .map((d) => {
        const values = { name: d.name, what: buildWhat(d.id, panjim !== null), cost: d.buildCost, time: "", coin: Math.round(state.coin) };
        const tip = hideCost ? tooltipText("buildFree", values) : tooltipText(state.coin >= d.buildCost ? "build" : "buildUnaffordable", values);
        return { id: d.id, name: d.name, buildCost: d.buildCost, kindLabel: kindLabel(d), tip };
      });
    if (popoverOptions.length === 0) {
      // Section 34: a click on ground that takes no build said nothing, and players read it as a lost click.
      // Section 34b.7: open sea says so in its own words.
      // Section 37.7: a river tile at the mouth (beside the sea) says why, as the home and landmark cards do.
      const terrainId = state.placed.get(key)?.terrainId;
      const atMouth = terrainId === "river" && [0, 1, 2, 3, 4, 5].some((dir) => state.placed.get(axialKey(neighbor(coord, dir)))?.terrainId === "coast");
      if (panjim) buildPopover.showNote(screen.x, screen.y, terrainId === "coast" ? TILE_NOTES.sea : atMouth ? TILE_NOTES.riverMouth : TILE_NOTES.nothing);
      return;
    }
    const mode = panjim ? { hideCost } : undefined;

    // Panjim (Section 13): cards beside the tile, each with the model's number.
    // The controller draws the element and ends the year: one build is one
    // year. Not when this build brought a storm: nothing of Maya's starts over it.
    if (panjim) {
      const controller = panjim;
      buildPopover.showCards(
        screen.x,
        screen.y,
        controller.buildCards(coord),
        (id) => {
          if (!controller.build(coord, id)) return;
          guide?.built(key, id);
          // The Tutorial's Maya has her own lines for each build (Section 15): no fact pops over them. Section 39.4: while
          // the guided start runs, the fact waits for it to end.
          if (!controller.stormComing && !controller.tutorial) {
            if (guide?.active) guideFacts.push(id);
            else nuggetPopup?.show(id);
          }
          playBuildSound(id);
        },
        // The year chip first (never covered), then the rest of the HUD.
        {
          avoid: [".panjim-clock", ".get-ready", ".tutorial-panel", ".maya-bubble:not([hidden])", ".maya-figure-wrap", ".maya-badge:not([hidden])", ".map-corner", ".hud-chrome", ".empty-prompt", ".era-banner:not([hidden])"],
          onHover: (id) => controller.cardHover(coord, id),
          avoidPoints: controller.riskPoints(),
          // Section 34b.1: the cards keep off the pulsing tiles and the forecast arrows.
          pulsePoints: objectivePulse.tiles.map((key) => {
            const [q, r] = key.split(",").map(Number);
            const { x, z } = axialToWorld({ q, r }, 1.0);
            return worldToScreen(x, terrain.heightAt({ q, r }) + 0.4, z);
          }),
          arrowPoints: coneOverlay.arrowPoints.map((p) => worldToScreen(p.x, p.y, p.z))
        }
      );
      controller.cardsOpened(coord);
      guideMenuKey = key;
      return;
    }

    buildPopover.show(screen.x, screen.y, popoverOptions, state.coin, (id) => {
      if (!state.build(coord, id)) return;
      telemetry.action("build", 1);
      placeElement(coord, id, true);
      playBuildSound(id);
      // STEP_PROMPT_pacing_telegraph_preview.md: checkHazardSchedule() now
      // runs BEFORE refreshHud() (was the other way around) — it's what
      // updates the telegraph state (tint, cloud layer, pending severity)
      // for this turn, so the HUD should reflect that immediately, not one
      // build-cycle stale.
      checkHazardSchedule();
      refreshHud();
      refreshPreview(); // STEP_PROMPT_pacing_telegraph_preview.md Section 3: covers a "panel-*" preview source too — refreshHud() above only re-syncs the HUD's own "hud-*" sources
      // Most objectives (build N of a thing, reach a meter, bank Coin) are
      // satisfied by a build, not by surviving a hazard — so completion has
      // to be checked here too, not only in the post-hazard aftermath.
      // refreshHud() above already re-evaluated them; this just reads the
      // verdict. Skipped while a hazard is mid-flight (checkHazardSchedule
      // may have queued an arrival beat): letting a build win the level a
      // few hundred ms before the storm that was already inbound lands
      // would look like the game ignored it.
      if (timers.size === 0 && refreshObjectives()) finishRun(true);
      // STEP_PROMPT_manual_only_mode.md: no automatic era-end check anymore
      // — nothing resets the board on its own, ever. The board only ever
      // resets via the manual "Reset Board" control.
    }, mode);
  }

  // --- Input ---------------------------------------------------------------------
  //
  // STEP_PROMPT_remove_claiming.md: every tile is already active — a click on
  // any tile opens its popover directly (a build menu if empty, an info card
  // if something's already standing there; see openTilePopover), no
  // intermediate claim step. Dismissal (NEXT_STEPS.md's A1): BuildPopover's
  // own full-viewport backdrop does the heavy lifting — while a popover is
  // open, it physically sits above the canvas (and the HUD) and intercepts
  // every click, so this canvas listener can no longer even fire for a
  // "click elsewhere while a popover is open" case; the `isOpen` check below
  // is a harmless leftover safety net, not the real mechanism anymore.

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  /**
   * Section 50.1: the creek's click area is its channel (render/creekVisual.ts `contains`), on the plane of its water.
   * Returns the bed tile nearest the point under the ray, or null when the ray is not over the channel.
   */
  const creekPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const creekPoint = new THREE.Vector3();
  function creekOpenAt(ray: THREE.Raycaster): AxialCoord | null {
    if (!creekVisual || !state.creek) return null;
    creekPlane.constant = -creekVisual.waterY;
    if (!ray.ray.intersectPlane(creekPlane, creekPoint)) return null;
    if (!creekVisual.contains(creekPoint.x, creekPoint.z)) return null;
    const [q, r] = state.creek.order[creekVisual.nearestTile(creekPoint.x, creekPoint.z)].split(",").map(Number);
    return { q, r };
  }

  /*
   * Monument name cards (Section 3): a mouse resting on a monument's tile
   * brings up its card in the label layer, and a click keeps it up. Mouse
   * only: on touch the tap that selects it does the same job. The raycast
   * runs at most every HOVER_PICK_MS, not on every pointer event.
   */
  const HOVER_PICK_MS = 120;
  let hoveredMonument: string | null = null;
  let selectedMonument: string | null = null;
  let lastHoverPick = -Infinity;
  /** Where the mouse rests on the board (normalised device coords), or null when it is off the board. */
  let hoverAt: THREE.Vector2 | null = null;
  /** Set when the mouse or the camera has moved since the last pick. */
  let hoverDirty = false;
  let lastHoverCamera = "";
  const hoverTargets = [...terrain.raycastTargets, ...monuments.group.children];
  // Section 14 (Panaji): a light outline on the tile under the pointer, when a build is possible there.
  const tileHover = panjim ? new TileHover() : null;
  /** Section 34: the keyboard's tile cursor is showing; the pointer's hover leaves it alone until the mouse moves. */
  let keyboardCursor = false;
  if (tileHover) scene.add(tileHover.mesh);
  const pickHover = (now: number): void => {
    lastHoverPick = now;
    hoverDirty = false;
    if (!hoverAt) return;
    raycaster.setFromCamera(hoverAt, camera);
    // The monument building itself counts, not only its tile (a tall one hides its own tile).
    const hit = raycaster.intersectObjects(hoverTargets)[0];
    let name: string | null = null;
    if (hit && hit.instanceId !== undefined) {
      const monument = monuments.atHit(hit.object, hit.instanceId);
      const coord = monument ? null : terrain.coordForHit(hit.object, hit.instanceId);
      name = monument?.name ?? (coord ? (monuments.at(coord)?.name ?? null) : null);
    }
    hoveredMonument = name;
    mapLabels.setFocus(hoveredMonument ?? selectedMonument);
    if (tileHover && !keyboardCursor) {
      // Section 50.1: the pointer anywhere over the creek's channel brightens its whole outline, and no tile.
      const overCreek = !name && !!panjim?.run.canDredge() && creekOpenAt(raycaster) !== null;
      creekVisual?.setHovered(overCreek && !panjim?.isBusy && !overlayOpen());
      const raw = hit && hit.instanceId !== undefined && !name && !overCreek ? terrain.coordForHit(hit.object, hit.instanceId) : null;
      const coord = raw && creekVisual && state.creek?.keys.has(`${raw.q},${raw.r}`) ? null : raw;
      const buildable = coord && !panjim?.isBusy && !overlayOpen() && state.buildableAt(coord).length > 0;
      tileHover.show(buildable ? coord : null, coord ? terrain.heightAt(coord) : 0);
      buildableOverlay?.setHovered(coord && !panjim?.isBusy && !overlayOpen() ? `${coord.q},${coord.r}` : null);
      // Section 16 B6: a pointer over a tile that can be built on (never the north bank or the east edge: they are scenery).
      renderer.domElement.style.cursor = buildable || (overCreek && !panjim?.isBusy && !overlayOpen()) ? "pointer" : "";
    }
  };
  renderer.domElement.addEventListener("pointermove", (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.buttons !== 0) return;
    if (keyboardCursor) {
      keyboardCursor = false;
      tileHover?.setKeyboard(false);
    }
    const rect = renderer.domElement.getBoundingClientRect();
    hoverAt = (hoverAt ?? new THREE.Vector2()).set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    hoverDirty = true;
  });
  // Section 34: the map by keyboard (a keyboard player could reach every card and dialog but no tile). The board
  // takes focus with Tab; the arrow keys move a cursor from tile to tile (the hover outline, the camera following),
  // Enter or Space opens it as a click would. Its tile is said aloud for a screen reader.
  if (panjim && tileHover) {
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "Map of the city. Arrow keys move between tiles, O jumps to the objective's tiles, Enter opens the tile, Up and Down pick a card.");
    // Section 34c.2: the keyboard follows the screen, top right to bottom left: ? and ☰ on the HUD card, then the map,
    // then Maya. The card goes before the board in the page (its z-index keeps it drawn over the board).
    const card = container.querySelector<HTMLElement>(".panjim-clock");
    if (card) container.insertBefore(card, canvas);
    const said = document.createElement("div");
    said.className = "visually-hidden";
    said.setAttribute("aria-live", "polite");
    container.appendChild(said);
    let cursor: AxialCoord | null = null;
    /** Section 37.6: the tile the last O went to ("q,r"): O goes on from there, else starts from the middle of the view. */
    let oCursor: string | null = null;
    const DIRS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const showCursor = (follow: boolean): void => {
      if (!cursor) return;
      keyboardCursor = true;
      creekVisual?.setHovered(false);
      tileHover.setKeyboard(true);
      tileHover.show(cursor, terrain.heightAt(cursor));
      const world = axialToWorld(cursor, 1.0);
      // The camera glides after the cursor (never a jump, and never on focus alone).
      if (follow) focusOn(world.x, world.z, false);
      const tile = state.placed.get(`${cursor.q},${cursor.r}`);
      const name = monuments.at(cursor)?.name ?? TERRAIN_BY_ID.get(tile?.terrainId ?? "")?.name ?? "Tile";
      said.textContent = `${name}${state.buildableAt(cursor).length > 0 ? ", you can build here" : ""}`;
    };
    // A mouse press never focuses the board (it would show the cursor and take focus back after a card closes):
    // the keyboard alone brings focus here, with Tab.
    canvas.addEventListener("mousedown", (event) => event.preventDefault());
    canvas.addEventListener("focus", () => {
      if (!canvas.matches(":focus-visible")) return;
      if (!cursor) {
        const pick = panjim.run.objective?.picks.find((p) => state.canBuild({ q: Number(p.key.split(",")[0]), r: Number(p.key.split(",")[1]) }, p.elementId));
        cursor = pick ? { q: Number(pick.key.split(",")[0]), r: Number(pick.key.split(",")[1]) } : { ...levelMap.focus };
      }
      showCursor(false);
    });
    canvas.addEventListener("blur", () => {
      if (buildPopover.isOpen) return;
      keyboardCursor = false;
      tileHover.setKeyboard(false);
      tileHover.show(null);
    });
    canvas.addEventListener("keydown", (event: KeyboardEvent) => {
      if (!cursor || panjim.isBusy || overlayOpen()) return;
      const dir = DIRS[event.key];
      if (dir) {
        event.preventDefault();
        // The neighbour that lies most in the arrow's direction on screen (the camera looks north, up is -z).
        const here = axialToWorld(cursor, 1.0);
        let best: { coord: AxialCoord; score: number } | null = null;
        for (let side = 0; side < 6; side++) {
          const n = neighbor(cursor, side);
          if (!state.placed.has(`${n.q},${n.r}`)) continue;
          const w = axialToWorld(n, 1.0);
          const dx = w.x - here.x;
          const dz = w.z - here.z;
          const score = (dx * dir[0] + dz * dir[1]) / Math.hypot(dx, dz);
          if (score > 0.3 && (!best || score > best.score)) best = { coord: n, score };
        }
        if (best) {
          cursor = best.coord;
          showCursor(true);
        }
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openTilePopover(cursor);
      } else if ((event.key === "o" || event.key === "O") && !event.ctrlKey && !event.metaKey && !event.altKey) {
        // Section 34: a keyboard player took 10 to 30 arrow presses to reach a pulsing tile; O jumps to the next one:
        // the tiles pulsing on the board now (the objective's, Get ahead's, the Tutorial's), whatever chose them.
        // Section 37.6: exactly those tiles, in order, the first O from the one nearest the middle of the view.
        event.preventDefault();
        const here = `${cursor.q},${cursor.r}`;
        const nextKey = nextPulseTile(objectivePulse.tiles, here === oCursor ? here : null, focusPoint());
        if (!nextKey) {
          said.textContent = "No tile left for the objective.";
          return;
        }
        oCursor = nextKey;
        const [nq, nr] = nextKey.split(",").map(Number);
        cursor = { q: nq, r: nr };
        showCursor(false);
        // Section 34b.3: one of the camera's set moves, clear of the HUD card and Maya.
        moveCameraClear([cursor], undefined, true);
      }
    });
  }
  renderer.domElement.addEventListener("pointerleave", () => {
    hoverAt = null;
    creekVisual?.setHovered(false);
    tileHover?.show(null);
    renderer.domElement.style.cursor = "";
    hoveredMonument = null;
    mapLabels.setFocus(selectedMonument);
  });
  // A popover closing, however it closes, lets its monument's card go.
  buildPopover.onHide = () => {
    selectedMonument = null;
    mapLabels.setFocus(hoveredMonument);
  };
  /**
   * Called every frame. Picks at most every HOVER_PICK_MS, but never drops
   * the last move: a pick that was held back runs on a later frame. A camera
   * moving under a still mouse (wheel, keys, glide) also counts as a move.
   */
  const updateHover = (now: number): void => {
    if (!hoverAt) return;
    const e = camera.matrixWorld.elements;
    const cameraKey = `${e[12].toFixed(3)},${e[13].toFixed(3)},${e[14].toFixed(3)}`;
    if (cameraKey !== lastHoverCamera) {
      lastHoverCamera = cameraKey;
      hoverDirty = true;
    }
    if (hoverDirty && now - lastHoverPick >= HOVER_PICK_MS) pickHover(now);
  };

  renderer.domElement.addEventListener("click", (event: MouseEvent) => {
    if (wasDrag()) return; // a pan, not a click — don't also open a popover at the drag's end point
    if (buildPopover.isOpen) return; // shouldn't be reachable — the backdrop intercepts this click first
    openTileAt(event.clientX, event.clientY);
  });
  /** The tile (or creature) under a screen point, opened as a click on it would. */
  function openTileAt(clientX: number, clientY: number): void {
    if (panjim?.isBusy) return; // a time-lapse is playing; the click skips it instead
    if (sessionFinished) return; // the run is over and the shell is showing its results screen — the board is read-only now

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    // Panjim 2050: a tap on a creature itself spots it for the Field Guide
    // and opens nothing else.
    if (panjim) {
      const species = reactions.speciesAt(raycaster) ?? wildlife?.speciesAt(raycaster) ?? null;
      if (species) {
        panjim.spotted([species]);
        return;
      }
    }
    // A monument building counts as its tile: a tall one hides the tile it stands on.
    const hits = raycaster.intersectObjects(hoverTargets);
    const monumentHit = hits.length > 0 && hits[0].instanceId !== undefined ? monuments.atHit(hits[0].object, hits[0].instanceId) : null;
    // Section 50.1: a click anywhere on the creek's channel is a click on the creek (its card opens at the bed tile
    // nearest the click); a creek bed tile clicked outside the channel is its bank, and opens nothing.
    const creekTile = monumentHit ? null : creekOpenAt(raycaster);
    if (creekTile) {
      openTilePopover(creekTile);
      return;
    }
    if (hits.length === 0 || hits[0].instanceId === undefined) return;

    const coord = monumentHit?.coord ?? terrain.coordForHit(hits[0].object, hits[0].instanceId);
    if (!coord) return;
    if (creekVisual && state.creek?.keys.has(`${coord.q},${coord.r}`)) return;

    // Section 34b.2: a click on the map with her bubble open still opens the tile, as if the bubble were not there (the
    // menu's cards ignore clicks for their first moment, so it never builds). Section 34b (owner, 28 October): her
    // bubble steps aside while the menu is open and comes back when it closes (the frame loop's setTucked).
    openTilePopover(coord);
  }

  // "Leave Panjim?" on Esc (Section 12). Panjim only: the Tutorial keeps its behaviour.
  const leaveConfirm = panjim ? new LeaveConfirm(container) : null;
  // The one modal manager (Section 16 B5): every layer over the board, topmost first. Esc and a press
  // outside close the topmost only; "Leave Panjim?" opens only with nothing open.
  const shown = (selector: string) => (): boolean => document.querySelector(selector) !== null;
  const modals = new ModalStack([
    { name: "leave", isOpen: () => leaveConfirm?.isOpen ?? false },
    { name: "sources", isOpen: shown(".sources-backdrop") },
    { name: "result-cards", isOpen: shown(".result-cards:not([hidden])") },
    { name: "replay", isOpen: shown(".replay-card:not([hidden])") },
    { name: "field-guide", isOpen: () => panjim?.fieldGuide.isOpen ?? false },
    {
      name: "help",
      isOpen: () => hud.helpOpen,
      close: () => {
        hud.hideHelp();
        container.querySelector<HTMLElement>(".help-button")?.focus({ preventScroll: true });
      }
    },
    { name: "menu", isOpen: () => panjim?.panels.anyOpen ?? false },
    { name: "build", isOpen: () => buildPopover.isOpen, close: () => buildPopover.hide() },
    { name: "brief", isOpen: () => objectivesPanel.briefOpen }
  ]);
  if (panjim) panjim.panels.isTopmost = () => modals.isTopmost("menu");
  stormLayersOpen = (): boolean => modals.someOpen(STORM_WAITS_FOR);
  // Section 22.3: the zoom keys only zoom the board, never while a card, the start popup or a menu is over it (the
  // build menu aside: it follows its tile).
  setZoomKeysBlocked(() => {
    const top = modals.topmost();
    return top !== null && top.name !== "build";
  });
  const keydownAbort = new AbortController();
  // Section 34: a menu left open through a resize no longer pointed at its tile (and could be cut off): it closes.
  window.addEventListener("resize", () => buildPopover.hide(), { signal: keydownAbort.signal });
  document.addEventListener(
    "keydown",
    (event: KeyboardEvent) => {
      // A layer that answers its own Esc (the confirm, the cards, the Field Guide, ☰, Sources) already has.
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // Otherwise Esc closes the topmost layer and nothing else; a layer that holds it (the start popup) keeps it.
      if (modals.escape() !== "none") return;
      if (sessionFinished) return;
      // Section 34b.8: on Panjim and the Tutorial, with nothing else open, Esc closes Maya's line if she is speaking,
      // and otherwise does nothing (at a festival a stray key landed on "Leave Panjim?"; Leave is in ☰ only).
      if (panjim) {
        // Section 39.4: not a guided step's line (it has Skip the help instead).
        if (panjim.maya.speaking && !panjim.maya.currentLine?.sticky) panjim.maya.dismiss();
        return;
      }
      // The old levels: with nothing open, Esc is the "get me out of here" key.
      options.onExit();
    },
    { signal: keydownAbort.signal }
  );
  if (leaveConfirm && panjim) {
    /** ☰'s own Leave and Start again also work over the start popup (☰ sits above it): the one way out of it. */
    const blocked = (fromMenu: boolean): boolean => panjim.isBusy || (fromMenu ? !(modals.topmost() === null || modals.isTopmost("brief")) : modals.anyOpen());
    askLeave = (fromMenu = false): void => {
      // Only with nothing else open (Section 16 B5); ☰'s own Leave closes the menu first.
      if (blocked(fromMenu)) return;
      void leaveConfirm.ask(panjim.leaveNote(), { title: panjim.tutorial ? "Leave the Tutorial?" : "Leave Panjim?" }).then((leave) => {
        if (leave) options.onExit();
      });
    };
    askRestart = (fromMenu = false): void => {
      if (blocked(fromMenu)) return;
      const text = panjim.tutorial ? "The Tutorial starts again from its first year." : "Panjim starts again from its first year.";
      void leaveConfirm.ask(text, { title: "Start again?", confirm: "Start again" }).then((again) => {
        if (!again) return;
        (options.onRestart ?? options.onExit)();
      });
    };
  }

  /**
   * Section 48.1: what throws a shadow. Every opaque mesh of the buildings, defenses, landmarks, the town's trees and
   * gardens, and the land itself (so Altinho's terraces shade the ground below). Overlays and see through layers never
   * do. Checked twice a second, so builds, storms and resets need no wiring of their own.
   */
  let shadowCastersAt = -Infinity;
  const shadowCasterGroups = (): THREE.Object3D[] => [elements.group, monuments.group, terrain.group, boardSkirt.group, ...(townDecor ? [townDecor.group] : [])];
  function markShadowCasters(): void {
    for (const group of shadowCasterGroups()) {
      group.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        const material = mesh.material as THREE.Material | THREE.Material[];
        const opaque = Array.isArray(material) ? material.every((m) => !m.transparent) : !material.transparent;
        mesh.castShadow = opaque && mesh.visible;
        mesh.receiveShadow = true;
      });
    }
  }

  // Section 49.1: every program compiled off the page's thread before the board's first frame, with the shadow casters
  // marked (a mesh's shadow flags are part of its program) and the quality already applied by the controller. The
  // loop runs meanwhile, holding the canvas, so the name card and How to play stay live; the state shows only if the
  // player reaches the board first.
  if (goldenHour) markShadowCasters();
  // Section 49.6: `?fps=1`, the frame time readout.
  const fpsReadout = fpsReadoutOn() ? new FpsReadout(container) : null;
  const gettingReady = new GettingReady(container, panjim && !panjim.tutorial ? "Getting Panjim ready" : "Getting the board ready", { now: true });
  performance.mark("wayin:s5-prepare");
  void prepareScene().then(() => {
    performance.mark("wayin:s6-prepared");
    gettingReady.done();
    telemetry.emit("board_ready", { ms: Math.round(performance.now() - sessionStartMs) });
  });

  performance.mark("wayin:s4-before-start");
  start((nowMs) => {
    // Before the element tick, so the sway this frame uses this frame's wind
    // rather than the previous one's.
    storm.tick(nowMs, focusPoint());
    setShake(storm.shakeX, storm.shakeZ);
    elements.setWind(storm.windStrength, stormDirector?.windDirection);
    // Section 34b.14: the rain leans with the storm's wind.
    storm.setWindDirection(stormDirector?.windDirection);
    townDecor?.setWind(storm.windStrength, nowMs, stormDirector?.windDirection);

    terrain.tick(nowMs);
    elements.tick(nowMs);
    reactions.tick(nowMs);
    hazardOverlay.tick(nowMs);
    cloudLayer.tick(nowMs);
    waveFront.tick(nowMs);
    buildFlourish.tick(nowMs);
    buildPuff?.tick(nowMs, renderer.domElement.height);
    if (wildlife) {
      // Its sources follow the board, read once a second (they change only with a build or a storm).
      if (nowMs - wildlifeSourcesAt > 1000) {
        wildlifeSourcesAt = nowMs;
        const mangroves: { x: number; y: number; z: number }[] = [];
        const khazanPonds: { x: number; y: number; z: number; radius: number }[] = [];
        const khazans: { x: number; y: number; z: number }[] = [];
        for (const placed of elements.placedElements()) {
          if (placed.elementId === "khazan") khazans.push({ x: placed.x, y: placed.y, z: placed.z });
          if (placed.elementId === "mangrove") mangroves.push({ x: placed.x, y: placed.y + 0.02, z: placed.z });
          // The khazan's pond is its west half (render/defenceGeometry.ts; a khazan is never turned).
          else if (placed.elementId === "khazan") khazanPonds.push({ x: placed.x - 0.3, y: placed.y + 0.035, z: placed.z, radius: 0.24 });
        }
        // Section 48.4: a clean St Inez creek draws egrets and kingfishers, as a mangrove does (every third tile).
        if (creekVisual && state.creek?.clean) creekVisual.centres.forEach((c, i) => i % 3 === 1 && mangroves.push({ x: c.x, y: 0.32, z: c.z }));
        const waters: { x: number; y: number; z: number }[] = [];
        for (const tile of dolphinWaterTilesOnce()) if (!state.elements.has(tile.key)) waters.push(tile.point);
        wildlife.setSources({ mangroves, khazanPonds, waters });
        khazanPeople?.setKhazans(khazans);
      }
      wildlife.setCalm(!(panjim?.isBusy ?? false) && !stormDirector?.playing && !document.querySelector(".result-cards:not([hidden])"));
      if (!wildlifeManual.on) wildlife.tick(nowMs);
    }
    if (khazanPeople) {
      khazanPeople.setHidden(Boolean(stormDirector?.playing));
      khazanPeople.setStill(puffMotion.reduced);
      khazanPeople.tick(nowMs);
    }
    panjim?.frame();
    waterSurface?.tick(nowMs);
    if (creekVisual && state.creek) {
      // Not while the moment plays: the creek follows the run (an undo or a replay puts it back as it was).
      if (!creekPlaying) {
        creekVisual.setProgress(state.creek.clean ? 1 : 0);
        creekChip?.set(state.creek.clean ? "clean" : "choked");
      }
      creekVisual.tick(nowMs);
      creekChip?.setVisible(!stormDirector?.playing && !objectivesPanel.briefOpen && !document.querySelector(".result-cards:not([hidden])"));
      creekMarks = { keys: state.creek.keys, clean: state.creek.clean };
      // Section 50.1: the creek's one outline, while it can be dredged and nothing covers the board (as the buildable
      // tiles); it goes after the dredge.
      creekVisual.setOutlineVisible(!creekPlaying && !!panjim?.run.canDredge() && !stormDirector?.playing && !document.querySelector(".result-cards:not([hidden])"));
      // A card or menu over the board takes the pointer: the outline goes back to its calm brightness.
      if (overlayOpen()) creekVisual.setHovered(false);
    }
    if (buildableOverlay) {
      const show = !stormDirector?.playing && !document.querySelector(".result-cards:not([hidden])");
      buildableOverlay.setVisible(show);
      // Section 49.1: the families are worked out again only when the board changed (a build, a removal, the dredge, a
      // storm breaking a defense), not on a timer.
      if (show) {
        const next = panjim?.run.nextChallenge() ?? null;
        const signature = `${boardSignature(state, creekMarks)}|${next?.id ?? ""}`;
        if (signature !== buildableSignature) {
          buildableSignature = signature;
          // Section 49.6: the tiles in the next storm's path keep the full colour; the rest are calmer.
          const path = next ? new Set(panjim!.run.forecastCone(next)?.bands.keys() ?? []) : new Set<string>();
          // Section 50.1: the creek is marked by its own one outline (render/creekVisual.ts), never tile by tile.
          const families = buildFamilies(state, creekMarks);
          if (creekVisual && state.creek) for (const key of state.creek.keys) families.delete(key);
          buildableOverlay.update(families, path);
        }
      }
    }
    if (goldenHour && nowMs - shadowCastersAt > 500) {
      shadowCastersAt = nowMs;
      markShadowCasters();
    }
    stormDirector?.tick(nowMs);
    placeStormWords();
    forecastOutline.tick(nowMs);
    heatOverlay.tick(nowMs);
    ghostWater.tick(nowMs);
    coneOverlay.tick(nowMs);
    // Section 30.7: the faint storm track stays all phase, but not while a storm plays.
    if (stormDirector?.playing) coneOverlay.trail.visible = false;
    objectivePulse.mesh.visible = !stormDirector?.playing;
    objectivePulse.still = puffMotion.reduced;
    objectivePulse.tick(nowMs);
    areaOutline.tick(nowMs);
    // Section 22.2: zoomed out (the camera past the opening view's distance), the labels a little smaller again.
    const far = cameraDistance() > LABELS_FAR_DISTANCE;
    if (far !== labelsFar) {
      labelsFar = far;
      container.classList.toggle("labels-far", far);
      mapPins.remeasure();
    }
    mapPins.update(nowMs);
    if (ambientLife && graphics.life) {
      ambientLife.setWind(storm.windStrength);
      ambientLife.tick(nowMs);
    }
    if (cycloneIcon.visible) cycloneIcon.rotation.z = nowMs * 0.003;

    // Place names have to be re-projected every frame, because the camera now
    // glides rather than snapping (see scene.ts) — updating them only on
    // pointer events would leave them trailing behind the board mid-glide.
    const rect = renderer.domElement.getBoundingClientRect();
    updateHover(nowMs);
    // The risk sequence gives way the moment the player opens a menu.
    if (riskIntro.isRunning && overlayOpen()) riskIntro.cancel("menu");
    riskIntro.frame(nowMs);
    // Section 34b (owner, 28 October): Maya's bubble steps aside while a build menu or tile card is open, except for
    // the Tutorial's coaching lines, which are about that very menu (the cards, the glowing one) and stand clear of it.
    // Section 39.4: nor for the guided start's lines, which are about the menu too.
    panjim?.maya.setTucked(buildPopover.isOpen && !panjim.maya.currentLine?.id.startsWith("tutorial:") && !guide?.active);
    if (guide?.active) {
      guide.menu(buildPopover.isOpen && container.querySelector(".build-popover .build-card") ? guideMenuKey : null);
      guide.frame();
    }
    // Section 34b.3: a camera move held while a build menu or tile card was open, made as it closes; Section 37.5: and
    // while the pointer was moving on the board, once it has been still for 1.5 s (or left the board).
    if (pendingCameraMove && !buildPopover.isOpen && !pointerChoosing(nowMs) && !stormDirector?.playing) {
      const move = pendingCameraMove;
      pendingCameraMove = null;
      move();
    }
    mapLabels.update(
      (coord) => {
        // Anchored to the tile's top surface, so a label sits on the land
        // rather than floating at sea level over a raised tile; on a
        // monument's tile, to the top of the building (for any label on that
        // tile: on Panaji no locality shares a monument's tile), so a card
        // sits above the building it names rather than over it.
        const { x, z } = axialToWorld(coord, 1.0);
        const top = monuments.topAt(coord);
        const screen = worldToScreen(x, top !== null ? top + 0.08 : terrain.heightAt(coord) + 0.25, z);
        return { x: screen.x, y: screen.y, depth: 0 };
      },
      rect.width,
      rect.height,
      cameraDistance(),
      arrowHeadBoxes()
    );
  });

  /**
   * Dev-only scenario helpers (Section 10: a hidden, non-UI debug overlay is
   * explicitly sanctioned for testing). Not part of the real UI — no button,
   * no visible affordance. Triggered only via URL params.
   *
   * Unchanged in behaviour, but now scoped to the live session rather than
   * the module, so they always address the level currently being played
   * instead of whichever one happened to load first. `dispose()` clears
   * them, so a stale handle can never drive a torn-down board.
   */

  /**
   * Everything that happens when an element lands on a tile, in one place.
   *
   * Three callers used to do this themselves — the build popover, the dev
   * auto-build and the `__buildForTest` hook — and they had drifted: only the
   * popover animated, so a browser test could place a hundred things and never
   * exercise the animation it was supposed to be checking. Sharing one
   * function means the hook drives the real code path, which is the only way a
   * test of it is worth anything.
   *
   * Does NOT advance the turn or check the schedule. Those are consequences of
   * a PLAYER's build, and the dev paths deliberately skip them (see
   * `__checkHazardScheduleForTest`).
   */
  function placeElement(coord: AxialCoord, elementId: string, animate: boolean): void {
    runTracker.recordBuild(elementId, ELEMENT_BY_ID.get(elementId)?.buildCost ?? 0);
    const topY = terrain.heightAt(coord);
    // Panjim 2050 with growth on: a growing defence is planted young and grows on the clock.
    const inst = state.elements.get(`${coord.q},${coord.r}`);
    const def = ELEMENT_BY_ID.get(elementId);
    // GROWTH_DISABLED_V1: growth and maturity reserved for a future version
    const growth = panjim && inst && def && growsOnClock(def) ? state.maturityFraction(inst, def) : undefined;
    elements.place(coord, elementId, topY, { animate, growth });
    if (animate) {
      // The ground half of the placement animation — see BuildFlourish. Every
      // element gets it, so a click always visibly registers wherever on the
      // board it landed.
      const world = axialToWorld(coord, 1.0);
      buildFlourish.play(world.x, topY, world.z, performance.now());
      buildPuff?.play(elementId, world.x, topY, world.z, performance.now());
      // Section 48.6: the tile flashes as the defense goes down (the build moment, about 1 s).
      if (panjim) {
        terrain.setTint(coord, BUILD_FLASH, 0.6);
        later(() => terrain.setTint(coord, null), 260);
      }
      // Section 30.5: a planted mangrove sends its bird up once the year has passed. Section 48.6: every nature based
      // defense does (the ones that add to biodiversity).
      if ((def?.effects.biodiversity ?? 0) > 0) wildlife?.birdFrom({ x: world.x, y: topY + 0.02, z: world.z });
      // The tile is taken now: no build outline on it until the pointer moves again.
      tileHover?.show(null);
    }
  }

  /** Prefers an element type not yet built anywhere, so a dev screenshot shows variety rather than one type repeated. */
  function devAutoBuild(kind: "building" | "defense"): void {
    const builtTypes = new Set<string>();
    for (const key of state.claimed) {
      const [q, r] = key.split(",").map(Number);
      const coord = { q, r };
      const buildable = state.buildableAt(coord).filter((o) => o.kind === kind);
      const affordable = buildable.filter((o) => o.buildCost <= state.coin);
      if (affordable.length === 0) continue;
      const pick = affordable.find((o) => !builtTypes.has(o.id)) ?? affordable[0];
      if (state.build(coord, pick.id)) {
        placeElement(coord, pick.id, true);
        builtTypes.add(pick.id);
      }
    }
    refreshHud();
  }

  const testHooks: Record<string, unknown> = {
    // The local telemetry log (see @core/telemetry). Read-only by convention.
    __telemetry: telemetry.events,
    // Frame cost counters for tools/phaseShots.ts (see scene.ts `frameStats`).
    __frameStatsForTest: frameStats,
    // Section 49.1: how many shader programs are alive (tools/section49/freezeTrace.ts).
    __programsForTest: () => renderer.info.programs?.length ?? -1,
    __coneForTest: coneOverlay,
    __areaOutlineForTest: areaOutline,
    // Panjim 2050 only: the live controller and its screenshot scenarios.
    __panjimForTest: panjim,
    // Section 50.1: the creek's one outline (visible, hovered, opacity), for tools/section50/creekShots.ts.
    __creekForTest: creekVisual ? { get outlineState() { return creekVisual.outlineState; } } : null,
    // Section 39.4: the guided start's step ("none" when it is not running) and its Skip.
    __guideForTest: { step: () => (guide?.active ? guide.step : "none"), skip: () => guide?.skip() },
    __audioForTest: audioStateForTest,
    __stormForTest: {
      /** Holds the storm at a storm time (null lets it run). */
      freeze: (seconds: number | null) => stormDirector?.freezeAt(seconds),
      /** Every tile the water layer could draw (sea, river, wetland and land). */
      allKeys: () => {
        const field = stormDirector?.currentField;
        return field ? [...field.tiles.keys()] : [];
      },
      time: () => stormDirector?.time ?? null,
      /** Section 34b.6: the storm time its water first reaches land (a sea tile is always wet), and how long it plays. */
      firstWave: () => {
        const field = stormDirector?.currentField;
        if (!field) return null;
        let first = Infinity;
        for (const tile of field.tiles.values()) {
          if (tile.terrainId === "coast") continue;
          if (tile.surgePeak > 0) first = Math.min(first, tile.surgeArrival);
          if (tile.floodPeak > 0) first = Math.min(first, tile.floodArrival);
          if (tile.backwaterPeak > 0) first = Math.min(first, tile.backwaterArrival);
        }
        return { first, duration: field.duration };
      },
      playing: () => stormDirector?.playing ?? false,
      /** The depth the water layer drew on a tile, and the core's depth there at the same storm time. */
      compare: (key: string) => {
        const drawn = stormWater.depthDrawn(key);
        const field = stormDirector?.currentField;
        if (!drawn || !field) return null;
        return { drawn: drawn.depth, core: combinedDepthAt(field, key, drawn.t), t: drawn.t };
      },
      wetKeys: () => {
        const field = stormDirector?.currentField;
        return field ? [...field.tiles.values()].filter((tile) => tile.surgePeak > 0 || tile.floodPeak > 0 || tile.backwaterPeak > 0).map((tile) => tile.key) : [];
      },
      script: () => stormDirector?.currentScript ?? null
    },
    /** Glides the camera to a tile, for the QA tools (nothing opens). */
    __focusTileForTest: (q: number, r: number) => {
      const world = axialToWorld({ q, r }, 1.0);
      focusOn(world.x, world.z, true);
    },
    /** Opens a tile's popover (build menu or info card) as a click would, for the QA tools. */
    __openTileForTest: (q: number, r: number) => {
      const world = axialToWorld({ q, r }, 1.0);
      focusOn(world.x, world.z, true);
      openTilePopover({ q, r });
      return buildPopover.isOpen;
    },
    __panjimScenarioForTest: async (name: string): Promise<boolean> => {
      if (!panjim) return false;
      // "build-<terrain>": builds one thing on that terrain near the city,
      // then opens the build menu on the next free tile of the same terrain,
      // so a screenshot shows the build and what else the tile offers.
      // "tip-<key>": opens the tooltip of the HUD control carrying that key.
      if (name.startsWith("tip-")) {
        const el = container.querySelector<HTMLElement>(`[data-tip="${name.slice(4)}"]`);
        if (!el) return false;
        tooltips.show(el);
        return true;
      }
      // "menu-<terrain>": opens the build menu on a free tile of that terrain
      // near the city and shows the first option's tooltip.
      const menu = /^menu-(beach|estuary|river|coast)$/.exec(name);
      if (menu) {
        const element = { beach: "dune", estuary: "mangrove", river: "small_dam", coast: "breakwater" }[menu[1]]!;
        const tile = panjim.firstBuildable(element, levelMap.focus);
        if (!tile) return false;
        const world = axialToWorld(tile, 1.0);
        focusOn(world.x, world.z, true);
        await new Promise((resolve) => window.setTimeout(resolve, 600));
        openTilePopover(tile);
        const option = container.querySelector<HTMLElement>(".build-popover .build-option");
        if (option) tooltips.show(option);
        return true;
      }
      const build = /^build-(beach|estuary|river|coast)$/.exec(name);
      if (!build) return panjim.scenario(name);
      const element = { beach: "dune", estuary: "mangrove", river: "small_dam", coast: "breakwater" }[build[1]]!;
      const first = panjim.firstBuildable(element, levelMap.focus);
      if (!first) return false;
      const world = axialToWorld(first, 1.0);
      focusOn(world.x, world.z, true);
      panjim.build(first, element);
      await panjim.idle();
      const next = panjim.firstBuildable(element, first);
      if (next) {
        await new Promise((resolve) => window.setTimeout(resolve, 600));
        openTilePopover(next);
      }
      return true;
    },
    // Lets tools/verify_readability.ts (and any future script needing exact
    // camera framing) pan straight to a world coordinate via the scene's own
    // `focusOn`, instead of reverse-engineering the pan-drag pixel math.
    __focusOnForTest: focusOn,
    // Exposes the real THREE.Camera so a verification script can read back
    // its actual position after a simulated pinch/pan/wheel gesture.
    __cameraForTest: camera,
    // Section 33b.5: the last pan a phase's opening view took to keep the forecast clear of the HUD card and Maya (null: none).
    __keepClearForTest: () => lastKeepClear,
    // Section 22.3: the camera's distance (displayed and still settling) and its limits, for the zoom checks.
    __zoomForTest: { distance: cameraDistance, target: zoomTargetDistance, limits: zoomLimits, zoomBy },
    // Forces the cloud layer visible without waiting for a real telegraph
    // window (turns only advance via build()).
    __cloudLayerForTest: cloudLayer,
    // Reads back how many preview ghost tiles are currently showing (via
    // `.["previewByKey"].size`) without reverse-engineering the render mesh.
    __hazardOverlayForTest: hazardOverlay,
    // Reads back the wave-front's live in-scene state without needing
    // precisely-timed screenshots to catch it mid-sweep.
    __waveFrontForTest: waveFront,
    __elementsForTest: elements,
    __tileHoverForTest: () => tileHover,
    __wildlifeForTest: () => wildlife,
    /** Section 30 QA: the objective's pulsing tiles, the storm's faint trail and the khazan people. */
    __objectivePulseForTest: objectivePulse,
    __coneOverlayForTest: coneOverlay,
    __khazanPeopleForTest: () => khazanPeople,
    /** Steps the wildlife's clock by `ms` in 50 ms ticks, and keeps it stepped by hand from then on (QA frames at exact moment times). */
    __wildlifeStepForTest: (ms: number): void => {
      if (!wildlife) return;
      if (!wildlifeManual.on) {
        wildlifeManual.on = true;
        wildlifeManual.clock = performance.now();
        wildlife.tick(wildlifeManual.clock);
      }
      for (let t = 0; t < ms; t += 50) {
        wildlifeManual.clock += 50;
        wildlife.tick(wildlifeManual.clock);
      }
    },
    /** Holds the defences' and puffs' shader clock (seconds on their clock), or null to let it run: frames of a build at exact ages. */
    __freezeShaderTimeForTest: (seconds: number | null): void => {
      elements.frozenShaderSeconds = seconds;
      if (buildPuff) buildPuff.frozenShaderSeconds = seconds;
    },
    /** Section 14 shots: draws an element on a tile (no game state changes), popping in when `animate`. */
    __placeVisualForTest: (q: number, r: number, elementId: string, animate = false): void => {
      elements.place({ q, r }, elementId, terrain.heightAt({ q, r }), { animate });
    },
    __heatForTest: heatOverlay,
    /** Section 48: the scene, for the golden hour checks (what draws where, frame times by quality). */
    __sceneForTest: () => ({ scene, renderer, sun, camera }),
    __ambientLifeForTest: () => ambientLife,
    // The town plan as drawn: how many road tiles, and whether any holds a building.
    __townForTest: () =>
      town
        ? {
            roads: town.roads.size,
            bridges: town.bridges.size,
            links: town.links.length,
            buildings: town.buildings.size,
            gardens: town.gardens.size,
            buildingsOnRoads: [...town.roads].filter((key) => state.elements.has(key)).length,
            decorMeshes: townDecor?.group.children.map((child) => child.name) ?? []
          }
        : null,
    __tooltipsForTest: tooltips,
    // Every HUD control that should carry a tooltip but does not (ui/tooltip.ts HUD_SELECTORS).
    __missingTooltipsForTest: (): string[] => missingTooltips(container),
    __reactionsForTest: reactions,
    __nuggetPopupForTest: nuggetPopup,
    __labelsForTest: mapLabels,
    /** Section 21.3: the homes drawn as ruins, and the landmarks' damage (1 damaged, 2 destroyed), for the QA tools. */
    __ruinsForTest: () => ({
      ruined: elements.ruinedCount,
      landmarks: levelMap.monuments.map((m) => ({ id: m.id, name: m.name, kind: m.kind, q: m.q, r: m.r, damage: monuments.damageOf({ q: m.q, r: m.r }) })).filter((m) => m.damage > 0)
    }),
    /** A tile's ground height, for the QA tools that frame a landmark close up. */
    __tileHeightForTest: (q: number, r: number): number => terrain.heightAt({ q, r }),
    /** A tile's top surface on screen, in client pixels (for tests that hover a tile). */
    __projectTileForTest: (q: number, r: number): { x: number; y: number } => {
      const { x, z } = axialToWorld({ q, r }, 1.0);
      const screen = worldToScreen(x, terrain.heightAt({ q, r }), z);
      const rect = renderer.domElement.getBoundingClientRect();
      return { x: rect.left + screen.x, y: rect.top + screen.y };
    },
    __riskIntroForTest: riskIntro,
    // Builds a specific element at a specific coord (rather than
    // reverse-engineering screen-pixel clicks through the popover).
    __buildForTest: (q: number, r: number, elementId: string, animate = true): boolean => {
      const coord = { q, r };
      if (!state.build(coord, elementId)) return false;
      // Animated by default, so a browser test drives the same path a click
      // does. Callers that are setting up a board rather than testing the
      // placement can pass false.
      placeElement(coord, elementId, animate);
      refreshHud();
      return true;
    },
    // Deliberately separate from __buildForTest: several existing tests rely
    // on a scripted build sequence NOT touching the schedule, so it cannot
    // accidentally trigger a random-severity hazard mid-setup.
    __checkHazardScheduleForTest: checkHazardSchedule,
    __triggerHazardForTest: {
      cyclone: (severity: number) => triggerCyclone(severity),
      flood: (severity: number) => triggerFlood(severity)
    },
    __lastHazardResultForTest: () => (lastHazardResult ? Object.fromEntries(lastHazardResult.tileDamage) : null),
    __destroyForTest: (q: number, r: number): void => removeElement({ q, r }),
    __resetBoardForTest: (): void => resetBoard(),
    // Reads a tile's raw ElementInstance (floodBufferFilled in particular) so
    // a script can confirm a reservoir is drawing down before any
    // percentage-absorption math runs.
    __elementStateForTest: (q: number, r: number) => state.elements.get(`${q},${r}`) ?? null,
    // New with the campaign: lets a script read objective progress and force
    // an ending without playing a level by hand.
    __objectivesForTest: () => evaluateObjectives(level.objectives, state, runTracker.snapshot()),
    __finishRunForTest: (completed: boolean) => finishRun(completed),
    __levelForTest: () => level,
    // Monuments are instanced inside the WebGL scene, so a browser test has no
    // DOM to count. This reports how many of each kind were actually built.
    __monumentsForTest: (): Record<string, number> => {
      const counts: Record<string, number> = {};
      for (const child of monuments.group.children) {
        const mesh = child as THREE.InstancedMesh;
        // The plazas under the buildings and the names painted on them are not monuments.
        if (!mesh.isInstancedMesh || mesh.name === "monument-plazas") continue;
        counts[mesh.name.replace(/^monument-/, "")] = mesh.count;
      }
      return counts;
    }
  };
  // Section 34b.10: only for the QA tools (a development build, or ?qa=1); the live site has none of them.
  if (qaHooks) {
    for (const [name, hook] of Object.entries(testHooks)) {
      (window as unknown as Record<string, unknown>)[name] = hook;
    }
  }

  // Dev-only URL params, unchanged in spirit: still no visible affordance
  // without an explicit param. coinboost first, since autobuild/autodefend
  // below spend Coin and a boost given after them would arrive too late.
  const coinBoost = params.get("coinboost");
  if (coinBoost) {
    state.coin += Number(coinBoost);
    refreshHud();
  }
  const resilienceBoost = params.get("resilienceboost");
  if (resilienceBoost) {
    // Every other resilience-modifying path clamps at 0; this dev-only one
    // matches that invariant so a negative boost cannot show a negative gauge.
    state.resilience = Math.max(0, state.resilience + Number(resilienceBoost));
    refreshHud();
  }
  if (params.has("autobuild")) devAutoBuild("building");
  if (params.has("autodefend")) devAutoBuild("defense");
  const floodParam = params.get("flood");
  if (floodParam) triggerFlood(Number(floodParam));
  const cycloneParam = params.get("cyclone");
  if (cycloneParam) triggerCyclone(Number(cycloneParam));

  /**
   * Tears the session down. Called by the app shell before starting the
   * next level, and on quit.
   *
   * Idempotent, because the shell can legitimately reach it twice — a
   * player who quits while the results screen is already up, for one. The
   * ordering matters more than it looks: pending timers are cleared BEFORE
   * the scene is disposed, so a hazard reveal scheduled 400ms ago cannot
   * fire into a released WebGL context.
   */
  let disposed = false;
  function dispose(): void {
    if (disposed) return;
    disposed = true;
    // Section 36: first, so nothing thrown below can leave the music playing over the menu (after the guard: a
    // second dispose must not close the next session's music).
    if (panjim) music.close();

    for (const id of timers) window.clearTimeout(id);
    timers.clear();

    keydownAbort.abort();
    leaveConfirm?.dispose();
    mapPins.dispose();
    areaOutline.dispose();
    guide?.dispose();
    objectivesPanel.dispose();
    panjim?.dispose();
    stormReport.dispose();
    mapLabels.dispose();
    riskIntro.dispose();
    mapAttribution?.dispose();
    mapLayerControl?.dispose();
    overlayTexture?.dispose();
    mapCornerObserver?.disconnect();
    mapCorner?.remove();
    closeSources();
    // Puts the sky and sun back before the scene goes. Without it a
    // session disposed mid-storm would be the last thing to touch those
    // values, and `createScene`'s own disposal does not restore them.
    stormDirector?.finish();
    storm.dispose();
    stormSound.dispose();
    stormWater.dispose();
    stormSky.dispose();
    buildFlourish.dispose();
    buildPuff?.dispose();
    wildlife?.dispose();
    stopIdle();
    khazanPeople?.dispose();
    objectivePulse.dispose();
    tileHover?.dispose();
    forecastOutline.dispose();
    heatOverlay.dispose();
    coneOverlay.dispose();
    townDecor?.dispose();
    waterSurface?.dispose();
    creekVisual?.dispose();
    fpsReadout?.dispose();
    creekChip?.dispose();
    ghostWater.dispose();
    floodMarks.dispose();
    buildableOverlay?.dispose();
    ambientLife?.dispose();
    tooltips.dispose();
    // Section 34: before the renderer goes, so it drops the listeners it put on the materials shared across sessions.
    releaseSharedReactionMaterials();
    releaseSharedMonumentMaterials();
    releaseRuinGeometries();
    releaseTownGeometries();
    releaseOverlayPlaceholder();
    disposeScene();

    // The session owns every DOM node it appended to `container` (HUD,
    // popovers, panels). The shell empties that container itself; clearing
    // the test hooks here is what stops a disposed session from being
    // reachable, and stops it pinning the whole scene graph through a
    // global reference.
    for (const name of Object.keys(testHooks)) {
      delete (window as unknown as Record<string, unknown>)[name];
    }
  }

  return { dispose };
}
