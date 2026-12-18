import * as THREE from "three";
import { wheelNotches, zoomedDistance, zoomTowardTarget } from "./zoomMath";
import { PALETTE } from "./palette";
import { qaHooksOn } from "@services/features";

export interface KhazanScene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  sun: THREE.DirectionalLight;
  /** Section 48.1: shadows on at Medium and High, off at Low. */
  setShadowQuality: (quality: "low" | "medium" | "high") => void;
  start: (onFrame?: (nowMs: number) => void) => void;
  /**
   * Section 49.1: compiles every material in the scene for the lights and shadows now set, a slice at a time, without
   * holding the page (and with KHR_parallel_shader_compile, off its thread). Frames are not drawn until it resolves:
   * the canvas keeps its last picture. Resolves at once after `dispose`.
   */
  prepare: () => Promise<void>;
  /** True while `prepare` (or a recompile after a quality change) is still compiling. */
  isPreparing: () => boolean;
  onResize: () => void;
  /**
   * Re-centres the camera on a world (x, z) point, keeping the same distance
   * and elevation. Each map carries its own focus point, chosen to put sea,
   * sand, river and town in one frame — a map's (0, 0) is wherever its grid
   * happened to centre, which on a georeferenced map is a latitude and
   * longitude rather than anywhere worth looking at.
   *
   * Glides by default, which is what makes "look over there" read as a move
   * rather than a cut. `immediate` snaps, and the session uses it for the
   * opening frame: easing in from wherever the camera happened to be
   * initialised would look like a mistake, not an establishing shot.
   */
  focusOn: (x: number, z: number, immediate?: boolean) => void;
  /**
   * Pulls back far enough to hold a board of the given world-space size.
   *
   * The campaign used to play on one map, so a single hand-picked opening
   * distance was fine. It is not fine now: the boards run from a 63-tile
   * teaching diagram to 357 tiles of the Canacona coast, and the distance
   * that framed the old map shows about a tenth of Panaji — which defeats the
   * entire point of having drawn Panaji.
   *
   * Re-applied on resize, so rotating a phone reframes the board instead of
   * cropping it. That stops the moment the player zooms: once someone has
   * chosen their own framing, a resize must not throw it away.
   */
  fitTo: (worldWidth: number, worldDepth: number, immediate?: boolean) => void;
  /**
   * Section 33b.5: pans where the camera is gliding to, by the least it takes, so that none of `points` (world) sits
   * under one of `obstacles` (rectangles in container pixels: the HUD card, Maya) and no more of them are out of view
   * (under an obstacle or off the screen) than before. Only the target moves: the distance, the angle and the glide are unchanged. Returns the pan (world
   * units), or null (and no pan) when they are clear already or no pan of up to `maxShift` world units clears them.
   * `secondary` (Section 34c.2: town names, an objective's pins) must not sit under an obstacle either, but whether
   * they are on the screen does not count: they never cost one of `points` its place on the screen.
   */
  keepClearOf: (points: readonly { x: number; y: number; z: number }[], obstacles: readonly { x: number; y: number; w: number; h: number }[], margin?: number, maxShift?: number, secondary?: readonly { x: number; y: number; z: number }[]) => { dx: number; dz: number } | null;
  /** Section 34: a drag keeps the camera's target inside this box (the board, with a margin); null lifts it. */
  setPanBounds: (bounds: { minX: number; maxX: number; minZ: number; maxZ: number } | null) => void;
  /** Offsets the camera by a small amount without moving what it looks at — the storm's impact tremor. Pass (0, 0) to clear. */
  setShake: (x: number, z: number) => void;
  /** Where the camera is currently looking, so effects anchored to the view (the rain volume) can follow it. */
  focusPoint: () => { x: number; z: number };
  /** How far back the camera is sitting, in world units. Lets view-dependent UI — the place labels — know how zoomed in the player is. */
  cameraDistance: () => number;
  /** Section 48.4: glide to a view (target x, z and distance). */
  glideTo: (x: number, z: number, distance: number) => void;
  /** Section 22.3: zooms by notches (about 15% each, positive away), toward the ground under a client point if given. */
  zoomBy: (notches: number, clientX?: number, clientY?: number) => void;
  /** What Home (or 0) does: the session returns the camera to the opening view. */
  setHome: (fn: (() => void) | null) => void;
  /** True while the zoom keys should do nothing (a card or menu is open over the board). */
  setZoomKeysBlocked: (fn: (() => boolean) | null) => void;
  /** The camera's nearest and furthest distances. */
  zoomLimits: { min: number; max: number };
  /** Where a zoom in progress is gliding to (the distance once it settles). */
  zoomTargetDistance: () => number;
  /** True if the pointer moved more than a few px between its last down/up — a pan, not a click. Callers should skip click actions when this is true. */
  wasDrag: () => boolean;
  /** Per-frame cost counters, read by the performance reports (see `start`). */
  frameStats: { frames: number; updateMs: number; renderMs: number; calls: number; triangles: number };
  /**
   * Tears the scene down completely: stops the render loop, detaches every
   * listener (including the ones on `window`, which outlive the canvas and
   * are the ones that actually leak), drops GPU resources and removes the
   * canvas from the DOM.
   *
   * Needed now that the app starts and stops a scene per level rather than
   * building one at boot and keeping it forever. Without it, every level
   * transition would leave behind a live animation loop, a WebGL context
   * (browsers cap those at ~16 before dropping the oldest) and a set of
   * window listeners still panning a camera nothing renders.
   */
  dispose: () => void;
}

const CAM_DISTANCE_DEFAULT = 18;
/** Section 48.1: where the sun stands from what the camera looks at: west, low, a little south. */
// Section 49.6: lower (about 14 degrees over the sea, was 21) and warmer, so the long shadows inland show.
const SUN_OFFSET = new THREE.Vector3(-30, 8, 10);
const CAM_DISTANCE_MIN = 8;
/**
 * How far the player can pull back. Raised from 40 for the real-world maps,
 * then from 58 when Panaji grew to reach Merces: at 90 the whole 61-by-55-unit
 * board fits on a landscape screen with room to spare, so the zoom-out control
 * always ends with the entire map in view.
 */
const CAM_DISTANCE_MAX = 90;
/**
 * The furthest the camera is placed when it frames a board for you — on
 * opening a level, and on a resize before you have zoomed.
 *
 * Separate from `CAM_DISTANCE_MAX`, which is how far you may pull back
 * yourself. They were the same number (58) while every board fitted on screen
 * at it. Panaji, running from Miramar to Merces, is about 61 by 55 units: a
 * frame that held all of it would open the level on a map too small to read,
 * and capping the manual zoom there would mean never seeing the whole city at
 * once. So the game opens at a readable distance on the map's focus point, and
 * lets the player pull back until all of it is in view.
 */
const CAM_DISTANCE_OPENING_MAX = 44;
const CAM_ELEVATION_DEG = 58; // slight top-down, not hard isometric
const DRAG_THRESHOLD_PX = 5;
// STEP_PROMPT_mobile_responsive.md Section 2: converts a frame-to-frame
// two-finger touch distance delta (in CSS px) into `distance` units. The
// wheel (and a trackpad pinch, sent as a ctrl wheel) zooms by ratio instead
// (Section 22.3, zoomMath.ts); this touch path keeps its own scale, not
// because touch pinch has its own separate zoom
// range (it reuses CAM_DISTANCE_MIN/MAX below, unchanged). PLACEHOLDER,
// same "flag it, tune by feel" convention as every other pacing number
// in this codebase.
const PINCH_ZOOM_SPEED = 0.045;
/**
 * Fraction of the remaining distance the camera closes per 60 Hz frame.
 *
 * 0.18 settles a move in roughly a fifth of a second: fast enough that a pan
 * still feels like dragging the world directly rather than towing it, slow
 * enough to turn a wheel notch into a glide. Frame-rate compensated in
 * `settleCamera`, so this number means the same thing at 60 and 144 Hz.
 */
const CAM_SMOOTHING = 0.18;

/**
 * Dorfromantik-style camera: a slight top-down perspective, pan/zoom only,
 * no free orbit (Section 6). Bucket A (NEXT_STEPS.md): the camera used to
 * be framed once at boot and never move again — this adds pointer-drag pan
 * and scroll-wheel zoom, the only two camera controls this pilot needs.
 * One directional sun, no fog, no multi-light rig.
 */
export function createScene(container: HTMLElement): KhazanScene {
  // Every listener below is registered with this signal, so `dispose()`
  // removes all of them in one call and cannot miss one as handlers are
  // added over time.
  const listenerAbort = new AbortController();
  const { signal } = listenerAbort;

  const scene = new THREE.Scene();
  // Cloned, not assigned. `PALETTE.sky` is a shared module-level Color, and
  // the storm tints the sky by mutating this one — assigning the shared
  // object directly would darken the palette itself, permanently, for every
  // later scene and every other consumer of that colour.
  scene.background = PALETTE.sky.clone();
  // No fog. A distance haze used to sit over the board and thicken as the
  // camera pulled back, which at full zoom-out washed the far half of the map
  // into a pale sheet — and on these boards the far half is real coastline
  // the player is meant to read. The whole map now stays crisp at every zoom.

  const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 200);
  const rad = THREE.MathUtils.degToRad(CAM_ELEVATION_DEG);

  /**
   * The camera runs on a desired value and a displayed value, with the
   * displayed one chasing the desired one every frame.
   *
   * Before this, a wheel tick snapped `distance` and re-derived the matrix
   * inside the event handler. That is correct and it feels bad: a mouse wheel
   * delivers discrete notches, so zooming read as a series of jumps rather
   * than a movement, and a pinch delivered them fast enough to stutter. Pan
   * had the same problem in milder form, because a pointermove at 60 Hz on a
   * 120 Hz display moves the camera on half the frames.
   *
   * Splitting the two fixes both with one mechanism, and gives `focusOn`
   * a glide for free.
   */
  let target = { x: 0, z: 0 };
  let desiredTarget = { x: 0, z: 0 };
  let panBounds: { minX: number; maxX: number; minZ: number; maxZ: number } | null = null;
  /** Section 34: keeps the camera's target over the board (with a margin), whatever moved it. */
  function clampTarget(): void {
    if (panBounds) desiredTarget = { x: Math.min(panBounds.maxX, Math.max(panBounds.minX, desiredTarget.x)), z: Math.min(panBounds.maxZ, Math.max(panBounds.minZ, desiredTarget.z)) };
  }
  let distance = CAM_DISTANCE_DEFAULT;
  let desiredDistance = CAM_DISTANCE_DEFAULT;

  // The camera never yaws (Section 6: no rotation), so its ground-plane
  // right/forward axes are always world +X / -Z regardless of target —
  // panning is just a direct offset in those two constant directions.
  /**
   * A small positional tremor added on top of the camera's resting place,
   * driven by the storm at the moment of impact. Kept separate from `target`
   * so it never contaminates where the camera is actually looking — a shake
   * folded into the pan target would drift the view a little further every
   * frame it ran.
   */
  let shakeX = 0;
  let shakeZ = 0;

  function updateTransform(): void {
    camera.position.set(
      target.x + shakeX,
      Math.sin(rad) * distance,
      target.z + shakeZ + Math.cos(rad) * distance
    );
    camera.lookAt(target.x, 0, target.z);
  }

  function setShake(x: number, z: number): void {
    if (x === shakeX && z === shakeZ) return;
    shakeX = x;
    shakeZ = z;
    // Applied immediately rather than waiting for `settleCamera`, which stops
    // recomputing the matrix once the camera has come to rest — exactly the
    // state a shake needs to move it out of.
    updateTransform();
  }

  /**
   * Moves the displayed camera toward the desired one. Returns true while
   * there is still ground to cover, so the render loop only recomputes the
   * matrix when something is actually moving.
   *
   * The smoothing is frame-rate compensated: a fixed per-frame lerp factor
   * would make the camera glide at one speed on a 60 Hz display and nearly
   * twice that on a 120 Hz one. Raising the retention factor to the power of
   * (dt / reference frame) keeps the time constant the same on both.
   */
  function settleCamera(deltaMs: number): boolean {
    const dx = desiredTarget.x - target.x;
    const dz = desiredTarget.z - target.z;
    const dd = desiredDistance - distance;

    // Below this, the remaining error is far under a pixel at any zoom level.
    // Snapping instead of easing forever is what stops the camera recomputing
    // its matrix on every frame for the rest of the session.
    if (Math.abs(dx) < 0.0005 && Math.abs(dz) < 0.0005 && Math.abs(dd) < 0.0005) {
      if (dx !== 0 || dz !== 0 || dd !== 0) {
        target = { x: desiredTarget.x, z: desiredTarget.z };
        distance = desiredDistance;
        updateTransform();
      }
      return false;
    }

    const step = 1 - Math.pow(1 - CAM_SMOOTHING, Math.min(4, deltaMs / 16.667));
    target = { x: target.x + dx * step, z: target.z + dz * step };
    distance += dd * step;
    updateTransform();
    return true;
  }

  function focusOn(x: number, z: number, immediate = false): void {
    desiredTarget = { x, z };
    if (immediate) {
      target = { x, z };
      updateTransform();
    }
  }
  focusOn(0, 0, true);

  /**
   * The board this camera was asked to frame, kept so a resize can reframe it.
   * Null until `fitTo` is called.
   */
  let fitBounds: { width: number; depth: number } | null = null;
  /**
   * Set the first time the player zooms. After that a resize leaves the zoom
   * alone: someone who has chosen their own framing should keep it when they
   * rotate their phone, not have the game overrule them.
   */
  let userAdjustedZoom = false;

  /**
   * How far back the camera has to sit to hold a board of this size.
   *
   * Two constraints, and the binding one wins:
   *
   *   - Width. The horizontal field of view is derived from the vertical one
   *     and the current aspect, so this answer changes with the window shape,
   *     which is exactly why the result is recomputed on resize.
   *   - Depth. The camera looks down at `CAM_ELEVATION_DEG`, so a given
   *     vertical angle covers MORE ground than it would head-on — foreshortened
   *     by sin(elevation). Leaving that term out makes the opening frame of
   *     every tall map about 15% too tight, with the bottom row cut off.
   */
  function distanceToFit(worldWidth: number, worldDepth: number): number {
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);

    const forWidth = worldWidth / (2 * Math.tan(horizontalFov / 2));
    const forDepth = (worldDepth * Math.sin(rad)) / (2 * Math.tan(verticalFov / 2));

    // Breathing room, so the outermost tiles are neither flush against the
    // screen edge nor underneath the HUD's corner panels — which occupy real
    // estate at all four corners and would otherwise cover the board's own
    // corners exactly.
    return THREE.MathUtils.clamp(Math.max(forWidth, forDepth) * 1.18, CAM_DISTANCE_MIN, CAM_DISTANCE_OPENING_MAX);
  }

  function keepClearOf(points: readonly { x: number; y: number; z: number }[], obstacles: readonly { x: number; y: number; w: number; h: number }[], margin = 12, maxShift = 12, secondary: readonly { x: number; y: number; z: number }[] = []): { dx: number; dz: number } | null {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (points.length === 0 || w === 0 || h === 0) return null;
    const probe = camera.clone();
    const v = new THREE.Vector3();
    /** How many points sit under an obstacle and how many are off the screen, with the camera looking at (tx, tz). */
    const count = (tx: number, tz: number): { hidden: number; off: number } => {
      probe.position.set(tx, Math.sin(rad) * desiredDistance, tz + Math.cos(rad) * desiredDistance);
      probe.lookAt(tx, 0, tz);
      probe.updateMatrixWorld();
      let hidden = 0;
      let off = 0;
      for (const [i, p] of [...points, ...secondary].entries()) {
        v.set(p.x, p.y, p.z).project(probe);
        const x = ((v.x + 1) / 2) * w;
        const y = ((1 - v.y) / 2) * h;
        // Under an obstacle first (Section 34c.2: a name at the top edge over the card is hidden by the card, not off
        // the screen); then off the screen.
        if (x >= 0 && y >= 0 && x <= w && y <= h && obstacles.some((o) => x > o.x - margin && x < o.x + o.w + margin && y > o.y - margin && y < o.y + o.h + margin)) hidden++;
        else if (i < points.length && (x < margin || y < margin || x > w - margin || y > h - margin)) off++;
      }
      return { hidden, off };
    };
    const start = count(desiredTarget.x, desiredTarget.z);
    if (start.hidden === 0) return null;
    // The eight ways the target can go, a quarter unit at a time: the nearest spot that clears them wins. First a spot
    // that pushes none of them off the screen; failing that, one where under the card and off the screen together hide
    // no more than before (a point under the card near the edge may then go off it).
    const step = 0.25;
    // With secondary points only the first: a hidden name may not be traded for a point going off the screen.
    for (const allowed of secondary.length ? [start.off] : [start.off, start.off + start.hidden]) {
      for (let k = 1; k * step <= maxShift; k++) {
        for (const [dx, dz] of [[-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const d = (k * step) / Math.hypot(dx, dz);
          const at = count(desiredTarget.x + dx * d, desiredTarget.z + dz * d);
          if (at.hidden === 0 && at.off <= allowed) {
            desiredTarget = { x: desiredTarget.x + dx * d, z: desiredTarget.z + dz * d };
            return { dx: dx * d, dz: dz * d };
          }
        }
      }
    }
    return null;
  }

  function fitTo(worldWidth: number, worldDepth: number, immediate = false): void {
    fitBounds = { width: worldWidth, depth: worldDepth };
    desiredDistance = distanceToFit(worldWidth, worldDepth);
    if (immediate) {
      distance = desiredDistance;
      updateTransform();
    }
  }

  // preserveDrawingBuffer: readPixels-based readability verification
  // (tools/verify_readability.ts) needs the completed frame still present
  // in the default framebuffer when it reads it from outside the render
  // loop — without this the browser is free to clear/swap it away.
  // Section 49.1: kept only with the QA hooks on (`?qa=1`, a development build). A kept buffer costs a copy of the
  // whole canvas every frame, which on some GPUs (Intel under Direct3D 11) is a real share of the frame; a held frame
  // (`prepare`) stays on screen without it, since nothing new is drawn.
  // Section 51: no antialias (it cannot be turned on later without a new context, so it stays off), and pixel ratio 1
  // until the session's quality says more (Low first: core/quality.ts).
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: qaHooksOn(), powerPreference: "default" });
  // Section 49.1: three.js asks the driver for each new program's error log on its first use, which makes the page
  // wait for that program to finish compiling. On Direct3D 11 (Chrome on Windows) that wait, program after program,
  // can take the tab away for a long time. The game's shaders are fixed, so the check runs in development only.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.setPixelRatio(1);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // Section 48.1, golden hour: a low warm sun from over the sea (the west, -x, and a little south), so every house
  // and tree throws a long shadow inland; a warm sky above and a cool bounce below; ACES tone mapping.
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.enabled = false;
  const sun = new THREE.DirectionalLight(0xffb878, 3.4);
  sun.position.copy(SUN_OFFSET);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  scene.add(sun.target);

  // Section 49.6: a little less fill, so the shadows read.
  const ambient = new THREE.HemisphereLight(0xffe2c4, 0x3b4a6b, 0.72);
  scene.add(ambient);

  /**
   * Section 48.1: shadows on at Medium and High quality, off at Low. The shadow camera follows where the view looks
   * and covers what is on screen, so its resolution goes where the player is looking.
   */
  function setShadowQuality(quality: "low" | "medium" | "high"): void {
    const on = quality !== "low";
    const size = quality === "high" ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    sun.castShadow = on;
    if (renderer.shadowMap.enabled !== on) {
      renderer.shadowMap.enabled = on;
      // Materials compiled without shadows need recompiling.
      scene.traverse((object) => {
        const material = (object as THREE.Mesh).material;
        if (Array.isArray(material)) material.forEach((m) => (m.needsUpdate = true));
        else if (material) material.needsUpdate = true;
      });
      // Section 49.1: compiled a slice at a time, with the board held still meanwhile (Auto stepping to Low used to
      // recompile every program inside one frame).
      if (started) void prepare();
    }
  }

  /** Section 49.1: how many compiles are running; frames are held while any is. */
  let preparing = 0;
  let disposed = false;
  let started = false;
  function prepare(): Promise<void> {
    if (disposed) return Promise.resolve();
    preparing++;
    const done = (): void => {
      preparing = Math.max(0, preparing - 1);
    };
    return compileInSlices()
      .then(() => warmUpInSlices())
      .then(done, done);
  }

  /**
   * Section 51: the board's first frame, drawn a few meshes at a time before the board is shown. Each mesh's buffers
   * and textures go to the GPU, and any program the driver still finishes on first use is finished, on draws clipped
   * to one pixel of the canvas (the same programs as the real frames: a render target would change them), handing the
   * page back every `SLICE_MS`. Without it, the first real frame did all of it at once (a task of about a second on
   * software GL). The frames are held meanwhile (`isPreparing`).
   */
  async function warmUpInSlices(): Promise<void> {
    const SLICE_MS = 24;
    // Its own camera layer, so the game's own showing and hiding of meshes (its frame logic runs meanwhile) is left
    // alone. The lights join the layer, so the programs are the real frames' (three gathers lights by layer too).
    const LAYER = 31;
    const meshes: THREE.Object3D[] = [];
    const lights: THREE.Object3D[] = [];
    scene.traverse((object) => {
      const o = object as THREE.Mesh & { isPoints?: boolean; isLine?: boolean; isSprite?: boolean; isLight?: boolean };
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) meshes.push(object);
      else if (o.isLight) lights.push(object);
    });
    for (const light of lights) light.layers.enable(LAYER);
    const cameraMask = camera.layers.mask;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    try {
      let i = 0;
      while (i < meshes.length) {
        if (disposed || renderer.getContext().isContextLost()) return;
        const start = performance.now();
        camera.layers.set(LAYER);
        renderer.setScissorTest(true);
        renderer.setScissor(0, 0, 1, 1);
        do {
          // Only this mesh on the layer: each draw is its own, never the ones before it again.
          meshes[i].layers.enable(LAYER);
          renderer.render(scene, camera);
          meshes[i].layers.disable(LAYER);
          i++;
        } while (i < meshes.length && performance.now() - start < SLICE_MS);
        // The page back between slices, the camera as the game has it (the frames are held meanwhile).
        camera.layers.mask = cameraMask;
        renderer.setScissorTest(false);
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    } catch {
      // A lost context: the next frame draws what it can, as before.
    } finally {
      for (const mesh of meshes) mesh.layers.disable(LAYER);
      for (const light of lights) light.layers.disable(LAYER);
      camera.layers.mask = cameraMask;
      renderer.setScissorTest(false);
      renderer.setScissor(0, 0, size.x, size.y);
    }
  }

  /**
   * Section 49.1: compiles the scene one mesh at a time, handing the page back every `SLICE_MS`, so no task runs long
   * even where the browser compiles on the page's thread (no KHR_parallel_shader_compile); then waits, without
   * blocking, until the driver says every program is ready. The lights are gathered once and given to each compile
   * through a stand in scene (three's `compile` would otherwise walk the whole scene for them on every call).
   */
  async function compileInSlices(): Promise<void> {
    const SLICE_MS = 24;
    const lights: THREE.Object3D[] = [];
    const meshes: THREE.Object3D[] = [];
    scene.traverseVisible((object) => {
      if ((object as THREE.Light).isLight) lights.push(object);
    });
    scene.traverse((object) => {
      const o = object as THREE.Mesh & { isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) meshes.push(object);
    });
    const rig = new THREE.Scene();
    rig.fog = scene.fog;
    rig.environment = scene.environment;
    rig.traverseVisible = (callback: (object: THREE.Object3D) => void): void => lights.forEach(callback);
    const materials = new Set<THREE.Material>();
    let sliceStart = performance.now();
    for (const mesh of meshes) {
      if (disposed) return;
      const material = (mesh as THREE.Mesh).material;
      if (!material) continue;
      try {
        // A mesh compiled as its own "scene", lit by the rig; a child comes again on its own turn (three finds a
        // program already made in its cache).
        renderer.compile(mesh, camera, rig);
      } catch {
        // A lost context: the next frame compiles what it needs, as before.
        return;
      }
      for (const m of Array.isArray(material) ? material : [material]) materials.add(m);
      if (performance.now() - sliceStart > SLICE_MS) {
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        sliceStart = performance.now();
      }
    }
    // Wait for the driver: only where it compiles in parallel does this take any time.
    if (renderer.extensions.get("KHR_parallel_shader_compile") === null) return;
    const pending = [...materials];
    // Section 49.8: a lost context never reports a program ready, and a stuck driver might not either: stop waiting
    // then (after 10 s at most), so the board is never held back for good.
    const giveUp = performance.now() + 10_000;
    while (pending.length > 0 && !disposed && !renderer.getContext().isContextLost() && performance.now() < giveUp) {
      for (let i = pending.length - 1; i >= 0; i--) {
        const program = (renderer.properties.get(pending[i]) as { currentProgram?: { isReady: () => boolean } }).currentProgram;
        if (!program || program.isReady()) pending.splice(i, 1);
      }
      if (pending.length > 0) await new Promise<void>((resolve) => setTimeout(resolve, 10));
    }
  }

  function followShadow(): void {
    if (!sun.castShadow) {
      sun.position.set(target.x + SUN_OFFSET.x, SUN_OFFSET.y, target.z + SUN_OFFSET.z);
      sun.target.position.set(target.x, 0, target.z);
      return;
    }
    // Half the width of what the camera sees at its distance, a little more.
    const half = Math.max(10, distance * 0.62);
    const cam = sun.shadow.camera;
    if (cam.right !== half) {
      cam.left = -half;
      cam.right = half;
      cam.top = half;
      cam.bottom = -half;
      cam.near = 0.5;
      cam.far = SUN_OFFSET.length() + half * 2;
      cam.updateProjectionMatrix();
    }
    // Snap to shadow texels, so the shadows do not shimmer as the camera glides.
    const texel = (half * 2) / sun.shadow.mapSize.x;
    const tx = Math.round(target.x / texel) * texel;
    const tz = Math.round(target.z / texel) * texel;
    sun.target.position.set(tx, 0, tz);
    sun.position.set(tx + SUN_OFFSET.x, SUN_OFFSET.y, tz + SUN_OFFSET.z);
  }

  // --- Pan (pointer drag) + zoom (wheel, or pinch on touch) -------------------

  let pointerDown: { x: number; y: number } | null = null;
  let didDrag = false;

  // STEP_PROMPT_mobile_responsive.md Section 2: tracks every currently-
  // down touch pointer by id (mouse/pen never enter this map — Pointer
  // Events give each simultaneous touch contact its own pointerId, which
  // is exactly what a two-finger gesture needs and a single `pointerDown`
  // anchor can't represent). `pinchLastDistance` is the previous frame's
  // inter-finger distance, not the gesture's starting distance — zoom
  // tracks the frame-to-frame delta, the same incremental model the wheel
  // handler already uses per scroll tick.
  const activeTouches = new Map<number, { x: number; y: number }>();
  let pinchLastDistance: number | null = null;

  function touchPairDistance(): number {
    const pts = [...activeTouches.values()];
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  renderer.domElement.addEventListener("pointerdown", (e: PointerEvent) => {
    if (e.pointerType === "touch") {
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size === 2) {
        // A second finger touching down mid-pan hands off to pinch mode
        // cleanly: drop the pan anchor so the existing single-pointer
        // move logic can't also fire and cause a jump, and treat this
        // moment as definitely not a tap — a two-finger touch (even one
        // that never moves) is never a valid single-tile selection.
        pointerDown = null;
        didDrag = true;
        pinchLastDistance = touchPairDistance();
        return;
      }
      if (activeTouches.size > 2) return; // a third+ finger is ignored entirely
    }
    if (e.button !== 0) return;
    pointerDown = { x: e.clientX, y: e.clientY };
    didDrag = false;
    // Grabbing the board cancels any glide in progress (Maya's camera focus,
    // a staged storm's move): the player's hand always wins over the script.
    desiredTarget = { x: target.x, z: target.z };
  }, { signal });

  window.addEventListener("pointermove", (e: PointerEvent) => {
    if (e.pointerType === "touch" && activeTouches.has(e.pointerId)) {
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size === 2 && pinchLastDistance !== null) {
        const dist = touchPairDistance();
        // Fingers spreading apart (dist growing) should zoom in, i.e.
        // shrink `distance` — the same sign convention the wheel handler
        // uses (scrolling up/deltaY<0 also shrinks distance).
        desiredDistance = THREE.MathUtils.clamp(
          desiredDistance - (dist - pinchLastDistance) * PINCH_ZOOM_SPEED,
          CAM_DISTANCE_MIN,
          CAM_DISTANCE_MAX
        );
        userAdjustedZoom = true;
        pinchLastDistance = dist;
        return;
      }
    }

    if (!pointerDown || e.buttons !== 1) return;
    const dx = e.clientX - pointerDown.x;
    const dy = e.clientY - pointerDown.y;
    if (!didDrag && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    didDrag = true;

    // Pan speed scales with distance (and viewport height) so a given drag
    // covers the same *apparent* screen distance regardless of zoom level.
    // Measured against `desiredDistance`, not the displayed one: mid-glide
    // the two differ, and using the displayed value would make a drag that
    // overlaps a zoom travel the wrong amount.
    const panScale = desiredDistance / Math.max(1, container.clientHeight);
    desiredTarget = { x: desiredTarget.x - dx * panScale, z: desiredTarget.z - dy * panScale };
    // Section 34: a wild drag could carry the board off the screen (only Home brought it back).
    clampTarget();
    pointerDown = { x: e.clientX, y: e.clientY };
  }, { signal });

  function endTouch(e: PointerEvent): void {
    if (e.pointerType !== "touch") return;
    activeTouches.delete(e.pointerId);
    // Lifting one finger of a pinch back to one doesn't resume panning —
    // simpler and sufficient for this pass, per the step prompt's own
    // allowance not to over-build gesture continuity nothing asked for.
    // A fresh single-finger press starts a new pan normally.
    if (activeTouches.size < 2) pinchLastDistance = null;
  }
  window.addEventListener("pointerup", (e: PointerEvent) => {
    endTouch(e);
    pointerDown = null;
  }, { signal });
  window.addEventListener("pointercancel", (e: PointerEvent) => {
    endTouch(e);
    pointerDown = null;
  }, { signal });

  /**
   * The ground point under a screen pixel (client coordinates), seen from the
   * camera as it is drawn now; null when the ray misses the ground.
   */
  const groundRay = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function groundAt(clientX: number, clientY: number): { x: number; z: number } | null {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -(((clientY - rect.top) / rect.height) * 2 - 1));
    groundRay.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    return groundRay.ray.intersectPlane(groundPlane, hit) ? { x: hit.x, z: hit.z } : null;
  }

  /**
   * Section 22.3: zooms by `notches` (about 15% of the distance each; positive
   * is away), toward the ground under the pointer when one is given, stopping
   * at the limits. Glides like any camera move (`settleCamera`).
   */
  function zoomBy(notches: number, clientX?: number, clientY?: number): void {
    const next = zoomedDistance(desiredDistance, notches, CAM_DISTANCE_MIN, CAM_DISTANCE_MAX);
    if (next === desiredDistance) return;
    if (clientX !== undefined && clientY !== undefined) {
      const pointer = groundAt(clientX, clientY);
      // From the camera as drawn: the pointer's ground point stays under the pointer once the glide settles.
      // A pan still gliding (or Home's glide) carries on: only the zoom's own shift is added to where it was going.
      if (pointer) {
        const anchored = zoomTowardTarget(target, pointer, distance, next);
        desiredTarget = { x: desiredTarget.x + (anchored.x - target.x), z: desiredTarget.z + (anchored.z - target.z) };
        // Section 34: zooming out hard at a corner carried the board into that corner (only Home brought it back).
        clampTarget();
      }
    }
    desiredDistance = next;
    userAdjustedZoom = true;
  }

  // The wheel, and a trackpad pinch (the browser sends it as a wheel event with ctrlKey): by ratio, toward the pointer.
  renderer.domElement.addEventListener(
    "wheel",
    (e: WheelEvent) => {
      e.preventDefault();
      zoomBy(wheelNotches(e.deltaY, e.deltaMode), e.clientX, e.clientY);
    },
    { passive: false, signal }
  );

  // Section 22.3: + or = nearer, - further, a notch a press; held, a smooth zoom; Home or 0 the opening view.
  let keyZoom = 0;
  let keyZoomSince = 0;
  const isTypingTarget = (target: EventTarget | null): boolean => target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
  window.addEventListener(
    "keydown",
    (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || isTypingTarget(e.target)) return;
      // Not while a card or menu is open over the board (the session says which): Home scrolls a card there.
      if (keysBlocked?.()) return;
      const dir = e.key === "+" || e.key === "=" ? -1 : e.key === "-" || e.key === "_" ? 1 : 0;
      if (dir !== 0) {
        e.preventDefault();
        // The press is one notch; holding it (the key's repeats) zooms on smoothly from the render loop.
        if (!e.repeat || keyZoom !== dir) {
          zoomBy(dir);
          keyZoom = dir;
          keyZoomSince = performance.now();
        }
        return;
      }
      if ((e.key === "Home" || e.key === "0") && onHome) {
        e.preventDefault();
        // The opening view again, and a resize reframes it as it did before the player zoomed.
        userAdjustedZoom = false;
        keyZoom = 0;
        onHome();
      }
    },
    { signal }
  );
  window.addEventListener(
    "keyup",
    (e: KeyboardEvent) => {
      if (["+", "=", "-", "_"].includes(e.key)) keyZoom = 0;
    },
    { signal }
  );
  window.addEventListener("blur", () => (keyZoom = 0), { signal });
  /** Held + or -: after the first notch, about two notches a second more, frame by frame. */
  function holdZoom(deltaMs: number): void {
    if (keyZoom === 0 || performance.now() - keyZoomSince < 260) return;
    zoomBy(keyZoom * (deltaMs / 450));
  }
  let onHome: (() => void) | null = null;
  let keysBlocked: (() => boolean) | null = null;

  function wasDrag(): boolean {
    return didDrag;
  }

  function onResize(): void {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    // The distance that framed the board in landscape crops it in portrait,
    // because the horizontal field of view is derived from the aspect. Only
    // reframes while the player has left the zoom alone — see
    // `userAdjustedZoom`.
    if (fitBounds && !userAdjustedZoom) {
      desiredDistance = distanceToFit(fitBounds.width, fitBounds.depth);
    }
  }
  window.addEventListener("resize", onResize, { signal });

  /**
   * Running totals for the performance reports in tools/phaseShots.ts: CPU
   * time spent in the per-frame update and in `renderer.render` (which, on a
   * real GPU, is mostly command submission), plus the last frame's draw calls
   * and triangles. Software GL makes frames per second meaningless in CI;
   * these numbers are what changes when the scene gets heavier.
   */
  const frameStats = { frames: 0, updateMs: 0, renderMs: 0, calls: 0, triangles: 0 };

  function start(onFrame?: (nowMs: number) => void): void {
    started = true;
    let lastFrameMs: number | null = null;
    renderer.setAnimationLoop((nowMs: number) => {
      // Clamped so a backgrounded tab resuming after thirty seconds eases the
      // camera in over a few frames instead of teleporting it.
      const deltaMs = lastFrameMs === null ? 16.667 : Math.min(100, nowMs - lastFrameMs);
      lastFrameMs = nowMs;
      holdZoom(deltaMs);
      settleCamera(deltaMs);
      const cpuStart = performance.now();
      onFrame?.(nowMs);
      followShadow();
      frameStats.updateMs += performance.now() - cpuStart;
      // Section 49.1: while programs compile, nothing is drawn, so the canvas keeps its last picture.
      if (preparing > 0) return;
      const renderStart = performance.now();
      renderer.render(scene, camera);
      frameStats.renderMs += performance.now() - renderStart;
      frameStats.frames++;
      frameStats.calls = renderer.info.render.calls;
      frameStats.triangles = renderer.info.render.triangles;
    });
  }

  function dispose(): void {
    // Order matters: stop the loop before releasing anything it renders,
    // so a frame already in flight cannot touch a disposed resource.
    renderer.setAnimationLoop(null);
    disposed = true;
    preparing = 0;
    listenerAbort.abort();

    // Three does not free GPU memory when a mesh leaves the graph — the
    // geometry and material hold buffers until told otherwise. Walk what
    // is still attached and release it, rather than trusting GC.
    scene.traverse((object) => {
      const mesh = object as Partial<THREE.Mesh>;
      mesh.geometry?.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((m) => m.dispose());
      else material?.dispose();
    });
    scene.clear();

    // Drops the WebGL context itself. Browsers allow only a handful of
    // live contexts per page and silently kill the oldest past the cap,
    // so a per-level scene must hand its own back.
    renderer.dispose();
    // Section 49.1: hand the context back now, not when the canvas is collected, so a game started next never shares
    // the GPU with the one before it.
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }

  function focusPoint(): { x: number; z: number } {
    return { x: target.x, z: target.z };
  }

  function cameraDistance(): number {
    return distance;
  }

  /** Section 48.4: glide back to a view kept earlier (the dredging moment returns the camera where the player had it). */
  function glideTo(x: number, z: number, toDistance: number): void {
    desiredTarget = { x, z };
    desiredDistance = toDistance;
  }

  return {
    scene,
    camera,
    renderer,
    sun,
    setShadowQuality,
    start,
    prepare,
    isPreparing: () => preparing > 0,
    onResize,
    focusOn,
    fitTo,
    keepClearOf,
    setPanBounds: (bounds: { minX: number; maxX: number; minZ: number; maxZ: number } | null) => {
      panBounds = bounds;
    },
    frameStats,
    setShake,
    focusPoint,
    cameraDistance,
    glideTo,
    zoomBy,
    setHome: (fn: (() => void) | null) => {
      onHome = fn;
    },
    setZoomKeysBlocked: (fn: (() => boolean) | null) => {
      keysBlocked = fn;
    },
    zoomLimits: { min: CAM_DISTANCE_MIN, max: CAM_DISTANCE_MAX },
    zoomTargetDistance: () => desiredDistance,
    wasDrag,
    dispose
  };
}
