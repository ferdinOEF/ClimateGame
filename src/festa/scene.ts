import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CreekLife } from "./creekLife";
import { CreekCreatures } from "./creekCreatures";
import { FestaShow } from "./festaShow";
import { cameraLimits, limitDistance, type CameraLimits, type Rect } from "./cameraLimits";
import { mangroveCrown, mangroveRoots, palmCrown, palmTrunk } from "./plants";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { KHAZAN_OPEN_FIELD, TILE_RADIUS, buildingRandom, footprintOf, playableTiles, segmentDistance, wallLines, type ActionKind, type FestaSceneData } from "@core/festa/board";

/**
 * Section 42.3: the Festa do Povo edition's realistic board, ported from the bundle's viewer
 * (tools/festa/pipeline/viewer/main.js) in its sunset light, the locked look. Every house, block, tree and person is
 * placed from scene.json, so every render is the same. The game drives it: hover and select tiles, show a build on its
 * tile, raise a flood from the core's depth field, keep or clear the Festa crowd, and take a picture of the view.
 */

export interface FestaSceneOptions {
  scene: FestaSceneData;
  heights: Float32Array;
  groundUrl: string;
  /** ?lite=1: no shadows, half the trees and half the crowd. */
  lite: boolean;
}

const EX = 1.6; // vertical exaggeration, as the viewer
/** Section 44.2: the farthest the camera may ever zoom out; keepOnBoard holds it closer where the board ends. */
const MAX_DISTANCE = 1350;
/** The game view's direction (from the target towards the camera) and distance: the locked screen 4's framing. */
const GAME_DIR = new THREE.Vector3(-0.48, 0.72, 0.5).normalize();
const GAME_DISTANCE = 660;
/** Section 45.7: a camera glide's length (1.2 to 1.6 s), eased in and out. */
export const GLIDE_MS = 1400;
/** Section 43.8: the outline colours of free buildable tiles, by the action there. */
const OUTLINE = { creek: "#3d8ff0", bank: "#18c79a", khazan: "#ffd23f" } as const;
const HR = TILE_RADIUS;
/** Section 44.9: ground below this (metres) by the creek is mud bank; flood water over it draws muddy teal. */
const MUD_TOP = 1.0;
/** Section 45.9: a khazan's field before the flood reaches it (low, muddy) and full of stored water. */
const KHAZAN_EMPTY = new THREE.Color("#6b5636");
const KHAZAN_FULL = new THREE.Color("#2f6a6a");
/** Section 44.4: a planted bank's clumps stand on ground between these heights (metres): the mud and the water's edge. */
const PLANT_LOW = -1.2;
const PLANT_HIGH = 1.0;

type Item = Record<number, unknown> & unknown[];

export class FestaScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  private readonly scene = new THREE.Scene();
  private readonly data: FestaSceneData;
  private readonly heights: Float32Array;
  private readonly SX: number;
  private readonly SZ: number;
  private readonly lite: boolean;
  private dirty = true;
  private frame = 0;
  private disposed = false;
  private animations: ((now: number) => boolean)[] = [];
  private readonly builds = new Map<number, THREE.Object3D>();
  private hoverMesh: THREE.Mesh | null = null;
  private selectMesh: THREE.Group | null = null;
  private floodMesh: THREE.Mesh | null = null;
  private crowd: THREE.Group | null = null;
  /** Section 45.8: the stage (on the creek side of the Festa ground, facing into the plaza) and the show. */
  private stagePos = new THREE.Vector2();
  private stageFacing = new THREE.Vector2();
  private walkPath: [THREE.Vector2, THREE.Vector2] = [new THREE.Vector2(), new THREE.Vector2()];
  private show: FestaShow | null = null;
  /** Section 45.8: one frame of the dancing crowd (set by setCrowd while the Festa is dry). */
  private crowdTick: ((now: number) => void) | null = null;
  private lastDraw = 0;
  /** Section 45.9: each built khazan's pond, pouring sheets and gate (where the flood reaches it), and how full it is. */
  private khazanFill = new Map<number, { pond: THREE.Mesh; pours: THREE.Mesh[]; gate: [number, number]; fill: number }>();
  private pourTex: THREE.CanvasTexture | null = null;
  private pourMat: THREE.MeshBasicMaterial | null = null;
  private pourGeo: THREE.BufferGeometry | null = null;
  /** Section 45.9: the water rising up the walls of the homes a flood reaches (one instanced mesh), or null. */
  private homeWater: THREE.InstancedMesh | null = null;
  private crowdHidden: Uint8Array | null = null;
  private readonly ripple: THREE.Texture;
  /** Section 43.6: the creek's murky film, and each desilted stretch's clear water and fish. */
  private creekLife!: CreekLife;
  private creatures!: CreekCreatures;
  private readonly abort = new AbortController();
  /** Called after each frame drawn, with how long the frame took (ms), for the frame time report. */
  onFrame: ((ms: number) => void) | null = null;

  /** Section 44.1: the playable tiles (playableTiles, the game's own rule), by index. */
  private readonly playable: number[];
  /** Section 44.3: each bank tile's wall line on the bank top (wallLines, the game's own rule). */
  private readonly walls: [number, number][][][];
  /** Section 44.5: the playable banks with standing mangroves (a wall there cuts them down). */
  private readonly standingTiles: Set<number>;

  constructor(private readonly host: HTMLElement, opts: FestaSceneOptions, ground: THREE.Texture) {
    this.data = opts.scene;
    this.heights = opts.heights;
    this.lite = opts.lite;
    this.playable = playableTiles(opts.scene).flatMap((on, i) => (on ? [i] : []));
    this.walls = wallLines(opts.scene);
    this.standingTiles = new Set((opts.scene.mangroveStanding ?? []).filter((i) => this.playable.includes(i)));
    const { W, H, PX, PZ } = this.data;
    this.SX = W * PX;
    this.SZ = H * PZ;
    const renderer = new THREE.WebGLRenderer({ antialias: !opts.lite, preserveDrawingBuffer: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lite ? 1 : 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = !opts.lite;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "festa-canvas";
    host.appendChild(renderer.domElement);
    this.renderer = renderer;

    const C = this.data.fest.centre;
    this.camera = new THREE.PerspectiveCamera(34, host.clientWidth / Math.max(1, host.clientHeight), 2, 9000);
    this.camera.position.set(C[0] - 520, 640, C[1] + 760);
    this.camera.far = 6000;
    this.controls = new OrbitControls(this.camera, renderer.domElement);
    this.controls.target.set(C[0] + 160, 0, C[1] - 60);
    this.controls.enableDamping = false;
    this.controls.screenSpacePanning = false;
    // Section 44.2: the camera stays on the board (cameraLimits.ts). The target stays inside the playable tiles' extent
    // plus a margin; the camera between 35 and 70 degrees above the ground and within 60 degrees of the game view's turn;
    // and it zooms out only as far as keeps the four screen corners on the board's ground where it is.
    const pl = this.playable.map((i) => this.data.tiles[i]);
    const playableRect = { x0: Math.min(...pl.map((t) => t[0])), x1: Math.max(...pl.map((t) => t[0])), z0: Math.min(...pl.map((t) => t[1])), z1: Math.max(...pl.map((t) => t[1])) };
    this.limits = cameraLimits(playableRect, Math.atan2(GAME_DIR.x, GAME_DIR.z), MAX_DISTANCE);
    this.boardRect = { x0: 0, x1: this.data.W * this.data.PX, z0: 0, z1: this.data.H * this.data.PZ };
    this.controls.minDistance = this.limits.minDistance;
    this.controls.maxDistance = this.limits.maxDistance;
    this.controls.minPolarAngle = this.limits.minPolar;
    this.controls.maxPolarAngle = this.limits.maxPolar;
    this.controls.minAzimuthAngle = this.limits.minAzimuth;
    this.controls.maxAzimuthAngle = this.limits.maxAzimuth;
    this.controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
    this.controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
    this.controls.zoomToCursor = true;
    this.controls.addEventListener("change", () => {
      this.keepOnBoard();
      this.dirty = true;
    });
    this.controls.update();
    // Section 45.7: a drag, wheel or tile click during a glide ends it at once, where it is (capture: before the
    // controls and the app see the event, so the click is picked with the camera that is on screen)
    const stop = () => this.stopGlide();
    renderer.domElement.addEventListener("pointerdown", stop, { capture: true, signal: this.abort.signal });
    renderer.domElement.addEventListener("wheel", stop, { capture: true, passive: true, signal: this.abort.signal });
    this.controls.addEventListener("start", stop);

    this.ripple = this.makeRipple();
    this.buildWorld(ground);
    window.addEventListener("resize", () => this.resize(), { signal: this.abort.signal });
    const loop = (now: number) => {
      if (this.disposed) return;
      this.frame = requestAnimationFrame(loop);
      this.animations = this.animations.filter((a) => a(now));
      if (this.animations.length) this.dirty = true;
      if (this.creekLife.active) {
        this.creekLife.tick(now);
        this.dirty = true;
      }
      // Section 45.8: while the Festa is dry it dances (and its lights sweep and twinkle), and while a flood is on
      // screen it moves: draw every frame then, at most 30 a second in lite; still screens keep the dirty flag
      // Section 45.9: the flood's ripples move (its normal map scrolls) and the water pouring into khazans falls
      if (this.floodMesh) {
        const nm = (this.floodMesh.material as THREE.MeshPhysicalMaterial).normalMap;
        nm?.offset.set((now / 1000) * 0.018, (now / 1000) * 0.011);
        if (this.pourTex) this.pourTex.offset.y = (now / 1000) * 1.6;
      }
      // Section 45.12: the creatures move whenever the board is on screen
      const live = (this.show?.isOn ?? false) || this.floodMesh !== null || (this.life && this.creatures.active);
      if (live) {
        if (this.lite && now - this.lastDraw < 32) return;
        this.creatures.tick(now);
        this.crowdTick?.(now);
        this.show?.tick(now);
        this.dirty = true;
      }
      if (!this.dirty) return;
      this.lastDraw = now;
      this.dirty = false;
      const t0 = performance.now();
      this.renderer.render(this.scene, this.camera);
      this.onFrame?.(performance.now() - t0);
    };
    this.frame = requestAnimationFrame(loop);
  }

  /** Section 45.10: the shown flood's depth at a point, metres (0 with no flood). */
  private depthAt(x: number, z: number): number {
    const d = this.floodDepth;
    if (!d) return 0;
    const { W, H, PX, PZ } = this.data;
    return d[Math.min(H - 1, Math.max(0, Math.round(z / PZ))) * W + Math.min(W - 1, Math.max(0, Math.round(x / PX)))];
  }

  private floodDepth: Float32Array | null = null;
  private life = false;

  /** Section 45.12: the creatures move only on the screens where the game is played; elsewhere the board stands still. */
  setLife(on: boolean): void {
    if (on === this.life) return;
    this.life = on;
    this.dirty = true;
  }

  /** Ground height at a point, metres (before the exaggeration). */
  hAt(x: number, z: number): number {
    const { W, H, PX, PZ } = this.data;
    const gx = Math.min(W - 1, Math.max(0, Math.round(x / PX)));
    const gz = Math.min(H - 1, Math.max(0, Math.round(z / PZ)));
    return this.heights[gz * W + gx];
  }

  /** Asks for a frame (for callers that changed something the scene cannot see). */
  invalidate(): void {
    this.dirty = true;
  }

  resize(): void {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    // Section 44.2: a wider or shorter window sees more ground: back inside the board
    this.keepOnBoard();
    this.dirty = true;
  }

  /** Draws every frame for this long (ms), for the frame time measurement. */
  spin(ms: number): void {
    const end = performance.now() + ms;
    this.animations.push((now) => now < end);
  }

  private makeRipple(): THREE.Texture {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const img = g.createImageData(256, 256);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const nx = Math.sin(x * 0.22 + Math.sin(y * 0.1) * 2) * 0.5 + Math.sin((x + y) * 0.14) * 0.3 + (rnd() - 0.5) * 0.25;
        const ny = Math.cos(y * 0.18 + Math.sin(x * 0.08) * 2) * 0.5 + Math.cos((x - y) * 0.12) * 0.3 + (rnd() - 0.5) * 0.25;
        const i = (y * 256 + x) * 4;
        img.data[i] = 128 + nx * 50;
        img.data[i + 1] = 128 + ny * 50;
        img.data[i + 2] = 255;
        img.data[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(this.SX / 140, this.SZ / 140);
    return t;
  }

  private inst<T>(geometry: THREE.BufferGeometry, material: THREE.Material, items: T[], fn: (it: T, d: THREE.Object3D) => string | void, parent: THREE.Object3D = this.scene): THREE.InstancedMesh {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const m = new THREE.InstancedMesh(geometry, material, Math.max(1, items.length));
    m.count = items.length;
    items.forEach((it, i) => {
      dummy.position.set(0, 0, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      const c = fn(it, dummy);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      if (c) m.setColorAt(i, col.set(c));
    });
    m.castShadow = !this.lite;
    m.receiveShadow = !this.lite;
    parent.add(m);
    return m;
  }

  private buildWorld(gtex: THREE.Texture): void {
    const { scene, data, heights, SX, SZ } = this;
    const { W, H } = data;
    const hAt = (x: number, z: number) => this.hAt(x, z);
    // sky: a gradient dome, navy above, violet, coral and a thin amber band at the horizon; it lights the water too
    const SKY = ["#33468f", "#8a64ad", "#f0907c", "#ffc77e"];
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { a: { value: new THREE.Color(SKY[0]) }, b: { value: new THREE.Color(SKY[1]) }, c: { value: new THREE.Color(SKY[2]) }, d: { value: new THREE.Color(SKY[3]) }, e: { value: new THREE.Color("#ffc77e") } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "uniform vec3 a,b,c,d,e; varying vec3 vP; void main(){ float y = vP.y; vec3 col = y > 0.35 ? mix(b, a, clamp((y-0.35)/0.5,0.,1.)) : y > 0.08 ? mix(c, b, (y-0.08)/0.27) : (y > 0.0 ? mix(d, c, clamp(y/0.08,0.,1.)) : mix(d, e, clamp(-y/0.06,0.,1.))); gl_FragColor = vec4(col,1.0); }"
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(8500, 32, 16), skyMat);
    const skyScene = new THREE.Scene();
    skyScene.add(skyDome.clone());
    // Section 43.9: below the horizon the sky keeps its amber, so no pale pink wedge shows behind the bridge
    scene.background = new THREE.Color("#ffc77e");
    scene.fog = new THREE.Fog(new THREE.Color("#9b7fa6"), 2600, 9000);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(skyScene, 0.04).texture;
    pmrem.dispose();
    scene.environmentIntensity = 0.55;
    skyDome.position.set(SX / 2, 0, SZ / 2);
    scene.add(skyDome);

    scene.add(new THREE.HemisphereLight("#d4b2e0", "#3e2c3c", 1.25));
    const F = data.fest;
    const sun = new THREE.DirectionalLight("#ffa070", 2.9);
    sun.target.position.set(F.centre[0], 0, F.centre[1]);
    sun.position.set(F.centre[0] - 900, 420, F.centre[1] - 120);
    sun.castShadow = !this.lite;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -420;
    sc.right = 420;
    sc.top = 420;
    sc.bottom = -420;
    sc.near = 10;
    sc.far = 3000;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.6;
    scene.add(sun, sun.target);

    // ground
    const geo = new THREE.PlaneGeometry(SX, SZ, W - 1, H - 1);
    geo.rotateX(-Math.PI / 2);
    geo.translate(SX / 2, 0, SZ / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, heights[i] * EX);
    geo.computeVertexNormals();
    gtex.colorSpace = THREE.SRGBColorSpace;
    gtex.anisotropy = 8;
    const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: gtex, roughness: 0.95 }));
    ground.receiveShadow = !this.lite;
    scene.add(ground);
    // diorama skirt so the board edge looks solid
    {
      const skirtM = new THREE.MeshStandardMaterial({ color: "#5a4636", roughness: 1, side: THREE.DoubleSide });
      const base = -12 * EX;
      const sides = [[0, 0, SX, 0], [SX, 0, SX, SZ], [SX, SZ, 0, SZ], [0, SZ, 0, 0]];
      for (const [x0, z0, x1, z1] of sides) {
        const n = 200;
        const v: number[] = [];
        const idx: number[] = [];
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const x = x0 + (x1 - x0) * t;
          const z = z0 + (z1 - z0) * t;
          const top = Math.max(hAt(Math.min(SX - 1, x), Math.min(SZ - 1, z)), -0.05) * EX;
          v.push(x, top, z, x, base, z);
          if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        scene.add(new THREE.Mesh(g, skirtM));
      }
    }
    // water
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(SX, SZ),
      new THREE.MeshPhysicalMaterial({ color: "#3b5d8c", roughness: 0.06, metalness: 0.05, normalMap: this.ripple, normalScale: new THREE.Vector2(0.32, 0.32), transparent: true, opacity: 0.96, envMapIntensity: 1.6, clearcoat: 0.6, clearcoatRoughness: 0.1 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(SX / 2, -0.05 * EX, SZ / 2);
    water.receiveShadow = !this.lite;
    scene.add(water);
    this.creekLife = new CreekLife(data.creek, -0.05 * EX, this.lite);
    scene.add(this.creekLife.root);
    // Section 45.12: life on the creek (birds, fish, crabs, mudskippers, crocodiles at the bend)
    {
      const field = KHAZAN_OPEN_FIELD.map((i) => data.tiles[i]);
      this.creatures = new CreekCreatures({
        lite: this.lite,
        EX,
        waterY: -0.05 * EX,
        hAt: (x, z) => this.hAt(x, z),
        creek: data.creek,
        banks: this.playable.filter((i) => data.tiles[i][2] === "bank").map((i) => ({ tile: i, x: data.tiles[i][0], z: data.tiles[i][1], radius: HR })),
        standing: this.standingTiles,
        bend: [field.reduce((a, t) => a + t[0], 0) / field.length, field.reduce((a, t) => a + t[1], 0) / field.length]
      });
      scene.add(this.creatures.root);
    }

    this.buildBuildings();
    this.buildNature();
    this.buildStreets();
    this.buildFesta();
    this.buildBridge();
    this.buildCreekBridges();
    this.buildGrid();
  }

  private buildBuildings(): void {
    const { data } = this;
    const flat = data.buildings.filter((b) => b[6] === "flat").map((b) => [...b] as unknown as Item & { setback?: boolean });
    const hip = data.buildings.filter((b) => b[6] === "hip").map((b) => [...b] as unknown as Item & { roof?: string; annex?: boolean });
    const HS = (b: Item, k: number) => buildingRandom(b as unknown as { 0: number; 1: number }, k);
    const pick = <T,>(arr: T[], r: number) => arr[Math.floor(r * arr.length) % arr.length];
    const HOUSE_WALLS = ["#e9c46a", "#d9a441", "#6fa3c7", "#f2efe6", "#e07a5f", "#9cc5a1", "#c9b7e0", "#f4e3b2", "#5b8fc9", "#e8b4a0", "#b7d36b", "#f6f1e3", "#d98f6f", "#8fc1b5"];
    const HOUSE_ROOFS = ["#9c4a32", "#b0582f", "#8e4029", "#c0673d", "#7d3a26", "#a85a3c", "#6f6a66", "#8a8178", "#b8734f"];
    const raw = data.buildings.filter((b) => b[6] === "hip");
    hip.forEach((b, i) => {
      const r = HS(b, 1);
      const st = r < 0.2 ? 1 : r < 0.85 ? 2 : 3; // storeys: mostly two, some one, a few three
      b[4] = st * 3.3 + 0.6 + HS(b, 2) * 0.8;
      const fp = footprintOf(raw[i]); // the same footprint the flood rules read
      b[2] = fp.w;
      b[3] = fp.d;
      b[7] = pick(HOUSE_WALLS, HS(b, 5));
      b[8] = pick(HOUSE_ROOFS, HS(b, 6));
      const rr = HS(b, 7);
      b.roof = rr < 0.5 ? "hip" : rr < 0.82 ? "gable" : "flat";
      b.annex = HS(b, 8) < 0.3;
    });
    const OFFICE_WALLS = ["#f2c38f", "#9fc6dd", "#a9d3b0", "#e9a99b", "#f3dd8a", "#f1e4c8", "#c7b8e0", "#e6e3dc", "#8fb9c9", "#f0b6a2", "#d9e3a0", "#f6f1e7"];
    for (const b of flat) {
      const r = HS(b, 11);
      b[4] = r < 0.3 ? 7 + HS(b, 12) * 4 : r < 0.85 ? 12 + HS(b, 12) * 9 : 23 + HS(b, 12) * 10; // low, mid and a few tall blocks
      if (b[10] !== "glass") b[7] = pick(OFFICE_WALLS, HS(b, 13));
      if (b[10] === "office") b[10] = pick(["office", "strip", "balc", "band"], HS(b, 14));
      b.setback = b[10] !== "glass" && b[10] !== "podium" && (b[4] as number) > 11 && HS(b, 15) < 0.35;
    }
    let lit = 3;
    const litRnd = () => ((lit = (lit * 16807) % 2147483647) / 2147483647);
    const tex = (draw: (g: CanvasRenderingContext2D) => void, rx = 2, ry = 2) => {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      draw(c.getContext("2d")!);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      return t;
    };
    const LIT = 0.5;
    type Win = (lit: boolean) => THREE.Texture;
    const winGrid: Win = (on) => tex((g) => { g.fillStyle = on ? "#000" : "#fff"; g.fillRect(0, 0, 64, 64); for (let y = 4; y < 64; y += 16) for (let x = 4; x < 64; x += 12) { g.fillStyle = on ? (litRnd() < LIT ? "#ffcf7a" : "#000") : "#4f5b66"; g.fillRect(x, y, 6, 8); } });
    const winBand: Win = (on) => tex((g) => { g.fillStyle = on ? "#000" : "#fff"; g.fillRect(0, 0, 64, 64); for (let y = 6; y < 64; y += 16) { g.fillStyle = on ? (litRnd() < LIT ? "#ffd58a" : "#120d05") : "#3d5866"; g.fillRect(0, y, 64, 7); } }, 1, 2);
    const winGlass: Win = (on) => tex((g) => { g.fillStyle = on ? "#1a1206" : "#2f6670"; g.fillRect(0, 0, 64, 64); g.fillStyle = on ? "#000" : "#d8e4e6"; for (let x = 0; x < 64; x += 16) g.fillRect(x, 0, 2, 64); for (let y = 0; y < 64; y += 16) g.fillRect(0, y, 64, 2); if (on) for (let y = 2; y < 64; y += 16) for (let x = 2; x < 64; x += 16) if (litRnd() < LIT) { g.fillStyle = "#ffcf80"; g.fillRect(x, y, 14, 14); } }, 2, 2);
    const winStrip: Win = (on) => tex((g) => { g.fillStyle = on ? "#000" : "#fff"; g.fillRect(0, 0, 64, 64); for (let x = 5; x < 64; x += 16) { g.fillStyle = on ? (litRnd() < LIT ? "#ffd58a" : "#120d05") : "#46606c"; g.fillRect(x, 2, 7, 60); } }, 2, 1);
    const winBalc: Win = (on) => tex((g) => { g.fillStyle = on ? "#000" : "#fff"; g.fillRect(0, 0, 64, 64); for (let y = 4; y < 64; y += 16) { for (let x = 4; x < 64; x += 20) { g.fillStyle = on ? (litRnd() < LIT ? "#ffcf7a" : "#000") : "#3f5560"; g.fillRect(x, y, 12, 9); } if (!on) { g.fillStyle = "#c9c2b6"; g.fillRect(0, y + 10, 64, 3); } } });
    const winHouse: Win = (on) => tex((g) => { g.fillStyle = on ? "#000" : "#fff"; g.fillRect(0, 0, 64, 64); for (const y of [8, 38]) for (const x of [8, 28, 48]) { if (on) { g.fillStyle = litRnd() < 0.6 ? "#ffc36e" : "#000"; g.fillRect(x, y, 9, 16); continue; } g.fillStyle = "#ffffff"; g.fillRect(x - 2, y - 2, 13, 20); g.fillStyle = "#2b3a44"; g.fillRect(x, y, 9, 16); g.fillStyle = ["#2f7d6b", "#3c6ea0", "#8a3b2c"][(x + y) % 3]; g.fillRect(x - 4, y, 3, 16); g.fillRect(x + 10, y, 3, 16); } }, 1, 1);
    const box = new THREE.BoxGeometry(1, 1, 1);
    box.translate(0, 0.5, 0);
    const wallMat = (t: Win) => new THREE.MeshStandardMaterial({ roughness: 0.85, map: t(false), emissive: "#ffffff", emissiveMap: t(true), emissiveIntensity: 0.45 });
    const S = (k: string) => flat.filter((b) => b[10] === k);
    const n = (v: unknown) => v as number;
    const placeBox = (sxF: number, szF: number, hF: (b: Item) => number, y0F: (b: Item) => number = () => 0) => (b: Item, d: THREE.Object3D) => {
      d.position.set(n(b[0]), n(b[9]) * EX + y0F(b), n(b[1]));
      d.rotation.set(0, n(b[5]), 0);
      d.scale.set(n(b[2]) * sxF, hF(b), n(b[3]) * szF);
      return b[7] as string;
    };
    this.inst(box, wallMat(winHouse), hip, placeBox(1, 1, (b) => n(b[4])));
    this.inst(box, wallMat(winGrid), S("office"), placeBox(1, 1, (b) => n(b[4])));
    this.inst(box, wallMat(winBand), S("band"), placeBox(1, 1, (b) => n(b[4])));
    this.inst(box, wallMat(winStrip), S("strip"), placeBox(1, 1, (b) => n(b[4])));
    this.inst(box, wallMat(winBalc), S("balc"), placeBox(1, 1, (b) => n(b[4])));
    const setb = flat.filter((b) => b.setback);
    this.inst(box, wallMat(winGrid), setb, (b, d) => { d.position.set(n(b[0]), n(b[9]) * EX + n(b[4]), n(b[1])); d.rotation.set(0, n(b[5]), 0); d.scale.set(n(b[2]) * 0.66, 6.6, n(b[3]) * 0.66); return b[7] as string; });
    const glassMat = new THREE.MeshPhysicalMaterial({ roughness: 0.15, metalness: 0.35, map: winGlass(false), emissive: "#ffffff", emissiveMap: winGlass(true), emissiveIntensity: 0.7, envMapIntensity: 1.4 });
    this.inst(box, glassMat, S("glass"), (b, d) => { d.position.set(n(b[0]), n(b[9]) * EX, n(b[1])); d.rotation.set(0, n(b[5]), 0); d.scale.set(n(b[2]), n(b[4]), n(b[3])); });
    // podium and tower (the podium's footprint is the one the flood rules read: footprintOf)
    this.inst(box, wallMat(winBand), S("podium"), (b, d) => { d.position.set(n(b[0]), n(b[9]) * EX, n(b[1])); d.rotation.set(0, n(b[5]), 0); d.scale.set(n(b[2]) * 1.12, 7.5, n(b[3]) * 1.12); return b[7] as string; });
    this.inst(box, wallMat(winGrid), S("podium"), placeBox(0.72, 0.72, (b) => n(b[4]) + 4, () => 7.5));
    const roofGeo = new THREE.ConeGeometry(0.75, 1, 4, 1);
    roofGeo.rotateY(Math.PI / 4);
    roofGeo.translate(0, 0.5, 0);
    const white = new THREE.MeshStandardMaterial({ color: "#f3efe6", roughness: 0.7 });
    const local = (b: Item, d: THREE.Object3D, lx: number, ly: number, lz: number, sx: number, sy: number, sz: number, ry = 0) => {
      const c = Math.cos(n(b[5]));
      const s = Math.sin(n(b[5]));
      d.position.set(n(b[0]) + lx * c + lz * s, n(b[9]) * EX + ly, n(b[1]) - lx * s + lz * c);
      d.rotation.set(0, n(b[5]) + ry, 0);
      d.scale.set(sx, sy, sz);
    };
    const roofMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
    this.inst(roofGeo, roofMat, hip.filter((b) => b.roof === "hip"), (b, d) => { local(b, d, 0, n(b[4]), 0, n(b[2]) * 1.02, Math.min(n(b[2]), n(b[3])) * 0.36, n(b[3]) * 1.02); return b[8] as string; });
    const gable = new THREE.BufferGeometry();
    gable.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, -0.5, 0.5, 0, -0.5, 0, 1, -0.5, -0.5, 0, 0.5, 0, 1, 0.5, 0.5, 0, 0.5, -0.5, 0, -0.5, 0, 1, -0.5, 0, 1, 0.5, -0.5, 0, -0.5, 0, 1, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, 0, 1, 0.5, 0.5, 0, -0.5, 0, 1, 0.5, 0, 1, -0.5], 3));
    gable.computeVertexNormals();
    this.inst(gable, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), hip.filter((b) => b.roof === "gable"), (b, d) => { const along = n(b[3]) > n(b[2]); local(b, d, 0, n(b[4]), 0, (along ? n(b[2]) : n(b[3])) * 1.08, Math.min(n(b[2]), n(b[3])) * 0.42, (along ? n(b[3]) : n(b[2])) * 1.06, along ? 0 : Math.PI / 2); return b[8] as string; });
    this.inst(box, new THREE.MeshStandardMaterial({ color: "#d9cfbe", roughness: 0.9 }), hip.filter((b) => b.roof === "flat"), (b, d) => local(b, d, 0, n(b[4]), 0, n(b[2]) * 1.03, 0.9, n(b[3]) * 1.03));
    const ann = hip.filter((b) => b.annex);
    this.inst(box, wallMat(winHouse), ann, (b, d) => { local(b, d, n(b[2]) * 0.62, 0, n(b[3]) * 0.1, n(b[2]) * 0.55, n(b[4]) * 0.62, n(b[3]) * 0.7); return pick(HOUSE_WALLS, HS(b, 9)); });
    this.inst(roofGeo, roofMat, ann, (b, d) => { local(b, d, n(b[2]) * 0.62, n(b[4]) * 0.62, n(b[3]) * 0.1, n(b[2]) * 0.58, n(b[2]) * 0.2, n(b[3]) * 0.74); return b[8] as string; });
    // white cornice under the roof, and the balcão: a balcony slab with a railing on the street face
    this.inst(box, white, hip, (b, d) => local(b, d, 0, n(b[4]) - 0.35, 0, n(b[2]) * 1.05, 0.35, n(b[3]) * 1.05));
    const balc = hip.filter((b) => n(b[4]) > 6 && HS(b, 10) < 0.6);
    this.inst(box, white, balc, (b, d) => local(b, d, 0, n(b[4]) * 0.52, n(b[3]) / 2 + 0.55, n(b[2]) * 0.6, 0.22, 1.1));
    this.inst(box, new THREE.MeshStandardMaterial({ color: "#2a2d30", roughness: 0.5, metalness: 0.4 }), balc, (b, d) => local(b, d, 0, n(b[4]) * 0.52 + 0.22, n(b[3]) / 2 + 1.08, n(b[2]) * 0.6, 0.85, 0.06));
    const tops = flat.map((b) => (b[10] === "podium" ? [b[0], b[1], n(b[2]) * 0.72, n(b[3]) * 0.72, n(b[4]) + 11.5, b[5], b[6], b[7], b[8], b[9], b[10]] : b.setback ? [b[0], b[1], n(b[2]) * 0.66, n(b[3]) * 0.66, n(b[4]) + 6.6, b[5], b[6], b[7], b[8], b[9], b[10]] : b) as Item);
    this.inst(box, new THREE.MeshStandardMaterial({ roughness: 0.9 }), tops, (b, d) => { d.position.set(n(b[0]), n(b[9]) * EX + n(b[4]), n(b[1])); d.rotation.set(0, n(b[5]), 0); d.scale.set(n(b[2]) * 0.94, 0.6, n(b[3]) * 0.94); return b[8] as string; });
    this.inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#cfd2d4", roughness: 0.7 }), tops, (b, d) => { d.position.set(n(b[0]) + n(b[2]) * 0.2, n(b[9]) * EX + n(b[4]) + 1.6, n(b[1]) - n(b[3]) * 0.15); d.rotation.set(0, n(b[5]), 0); d.scale.set(4, 2.6, 4); });
    // Patto landmarks: the State Central Library (glass behind white fins) and the State Museum, the former EDC complex
    const landmarks = (this.data as unknown as { landmarks?: [number, number, number, number, number, number, string, number][] }).landmarks ?? [];
    for (const [x, z, w, dd, ht, rot, name, gh] of landmarks) {
      const grp = new THREE.Group();
      grp.position.set(x, gh * EX, z);
      grp.rotation.y = rot;
      if (name === "library") {
        const body = new THREE.Mesh(box, glassMat);
        body.scale.set(w, ht, dd);
        grp.add(body);
        const fin = new THREE.BoxGeometry(0.7, ht + 1.5, 1.2);
        fin.translate(0, (ht + 1.5) / 2, 0);
        const count = Math.floor(w / 6) * 2;
        const fins = new THREE.InstancedMesh(fin, white, count);
        let k = 0;
        const dm = new THREE.Object3D();
        for (let i = 0; i < Math.floor(w / 6); i++)
          for (const sgn of [-1, 1]) {
            dm.position.set(-w / 2 + 3 + i * 6, 0, sgn * (dd / 2 + 0.6));
            dm.updateMatrix();
            fins.setMatrixAt(k++, dm.matrix);
          }
        grp.add(fins);
        const cap = new THREE.Mesh(box, white);
        cap.scale.set(w + 6, 1.4, dd + 6);
        cap.position.y = ht;
        grp.add(cap);
        const base = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: "#d9d2c3" }));
        base.scale.set(w + 10, 1.2, dd + 10);
        grp.add(base);
      } else {
        const m = wallMat(winBand);
        m.color.set("#e6d8bf");
        const a = new THREE.Mesh(box, m);
        a.scale.set(w, ht, dd * 0.42);
        a.position.z = -dd * 0.29;
        grp.add(a);
        const b = new THREE.Mesh(box, m);
        b.scale.set(w, ht, dd * 0.42);
        b.position.z = dd * 0.29;
        grp.add(b);
        const c = new THREE.Mesh(box, white);
        c.scale.set(w * 0.3, ht + 3, dd);
        grp.add(c);
      }
      grp.traverse((o) => { o.castShadow = !this.lite && !o.userData.noShadow; o.receiveShadow = !this.lite && !o.userData.noShadow; });
      this.scene.add(grp);
    }
  }

  /** Section 44.4: the one mangrove material set, shared by the standing fringe and every planted bank. */
  private mangroveMats: { crown: THREE.MeshStandardMaterial; root: THREE.MeshStandardMaterial } | null = null;
  /** The standing fringe's crown and root meshes and the clumps in each (for 44.5's cut). */
  private standingMangroves: { mesh: THREE.InstancedMesh; items: [number, number, number][] }[] = [];
  /** Section 45.5: the street and garden trees, palms and scrub (instanced), each with its points, so a build can hide those on its tile. */
  private treeSets: { mesh: THREE.InstancedMesh; pts: [number, number][]; saved: Map<number, THREE.Matrix4> }[] = [];
  /** Section 45.5: which tiles hide each tree instance ("set:index"); a tree comes back when no tile hides it. */
  private treeHidden = new Map<string, Set<number>>();
  private treesHiddenBy = new Map<number, string[]>();

  /**
   * Section 43.7: mangroves (the marsh, the creek fringe, the plaza bank): low, wide, dense crowns 2 to 5 m high, glossy
   * olive with lighter yellow green tips, on arching prop roots into the mud and water. Three crown shapes, varied sizes;
   * roots under every fourth one (every eighth in lite), enough to read along the water's edge. Section 44.4: a planted
   * bank is drawn by this same function, so it looks exactly like a natural one.
   */
  private drawMangroves(mangroves: [number, number, number][], parent: THREE.Object3D): { mesh: THREE.InstancedMesh; items: [number, number, number][] }[] {
    type M = [number, number, number];
    const hAt = (x: number, z: number) => this.hAt(x, z);
    this.mangroveMats ??= {
      crown: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.04, flatShading: true }),
      root: new THREE.MeshStandardMaterial({ color: "#7a5a3e", roughness: 0.9 })
    };
    const { crown: crownMat, root: rootMat } = this.mangroveMats;
    const TINT = ["#ffffff", "#e8efd6", "#d7e2c0", "#f3efd8", "#cfdcb6"];
    const size = (m: M) => {
      const k = Math.abs(Math.sin(m[0] * 12.9898 + m[1] * 78.233)) % 1;
      const H = 1.9 + Math.min(3, m[2]) * 0.85 + k * 0.6; // 2 to 5 m to the crown's top
      return { H, W: H * (0.42 + k * 0.18), k };
    };
    const base = (m: M) => Math.max(hAt(m[0], m[1]), -0.05) * EX;
    const out: { mesh: THREE.InstancedMesh; items: M[] }[] = [];
    for (let v = 0; v < 3; v++) {
      const set = mangroves.filter((_, i) => i % 3 === v);
      if (!set.length) continue;
      const mesh = this.inst(mangroveCrown(v), crownMat, set, (m, d) => {
        const { H, W, k } = size(m);
        d.position.set(m[0], base(m) + H * 0.5, m[1]);
        d.rotation.set(0, m[0] * 3.1 + m[1], 0);
        d.scale.set(W, (H * 0.5) / 1.2, W * (0.85 + k * 0.3));
        return TINT[Math.floor(k * 997) % TINT.length];
      }, parent);
      out.push({ mesh, items: set });
      const step = this.lite ? 8 : 4;
      const rooted = set.filter((_, i) => i % step === 0);
      if (!rooted.length) continue;
      // thin roots cast no shadow (it would cost a second pass for little to see)
      const roots = this.inst(mangroveRoots(v), rootMat, rooted, (m, d) => {
        const { H, W } = size(m);
        d.position.set(m[0], base(m), m[1]);
        d.rotation.set(0, m[1] * 2.3, 0);
        d.scale.set(W * 0.95, (H * 0.52) / 0.62, W * 0.95);
      }, parent);
      roots.castShadow = false;
      out.push({ mesh: roots, items: rooted });
    }
    return out;
  }

  private buildNature(): void {
    const { data } = this;
    const hAt = (x: number, z: number) => this.hAt(x, z);
    const blob = new THREE.IcosahedronGeometry(1, 1);
    type M = [number, number, number];
    // Section 43.7: standing mangroves (the marsh, the creek fringe, the plaza bank): low, wide, dense crowns 2 to 5 m
    // high, glossy olive with lighter yellow green tips, on arching prop roots into the mud and water. Three crown shapes,
    // varied sizes; roots under every fourth one (every eighth in lite), enough to read along the water's edge.
    const mangroves = (data as unknown as { mangroves: M[] }).mangroves.filter((_, i) => !this.lite || i % 2 === 0);
    this.standingMangroves = this.drawMangroves(mangroves, this.scene);
    const scrub = (data as unknown as { scrub: M[] }).scrub;
    const scrubMesh = this.inst(blob, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), scrub, (m, d) => { d.position.set(m[0], (hAt(m[0], m[1]) + m[2] * 0.4) * EX, m[1]); d.scale.set(m[2], m[2] * 0.6, m[2]); return "#566b3a"; });
    // Street and garden trees: varied sizes, and about a third are coconut palms (the scene's own palms and one in three
    // of the rest), so no tree reads as a mangrove.
    type T = [number, number, number, number, number];
    const trees = (data as unknown as { trees: T[] }).trees.filter((_, i) => !this.lite || i % 2 === 0);
    const hash = (t: T) => Math.abs(Math.sin(t[0] * 91.7 + t[1] * 47.3)) % 1;
    const isPalm = (t: T) => t[3] === 1 || hash(t) < 0.3;
    const grow = (t: T) => 0.7 + ((hash(t) * 7.31) % 1) * 0.65;
    const canopy = trees.filter((t) => !isPalm(t));
    const palms = trees.filter(isPalm);
    const canopyMesh = this.inst(blob, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), canopy, (t, d) => { const g = grow(t); d.position.set(t[0], t[4] * EX + t[2] * g * 1.3, t[1]); d.scale.set(t[2] * g, t[2] * g * 0.8, t[2] * g); return ["#3f6b2e", "#4d7a35", "#36602a", "#56823c"][Math.floor(t[0]) % 4]; });
    const palmH = (t: T) => (6 + t[2] * 1.6) * grow(t);
    const palmYaw = (t: T) => t[0] * 1.7 + t[1] * 0.3;
    const trunkMesh = this.inst(palmTrunk(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), palms, (t, d) => { const h = palmH(t); d.position.set(t[0], t[4] * EX, t[1]); d.rotation.set(0, palmYaw(t), 0); d.scale.set(h, h, h); });
    const crownMesh = this.inst(palmCrown(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, flatShading: true }), palms, (t, d) => {
      const h = palmH(t);
      const yaw = palmYaw(t);
      d.position.set(t[0] + Math.cos(yaw) * 0.22 * h, t[4] * EX + h, t[1] - Math.sin(yaw) * 0.22 * h);
      d.rotation.set(0, yaw + hash(t) * 2, 0);
      const c = 3.2 + t[2] * 0.5 * grow(t);
      d.scale.set(c, c, c);
    });
    const pts = (a: { 0: number; 1: number }[]) => a.map((t) => [t[0], t[1]] as [number, number]);
    this.treeSets = [
      { mesh: scrubMesh, pts: pts(scrub), saved: new Map() },
      { mesh: canopyMesh, pts: pts(canopy), saved: new Map() },
      { mesh: trunkMesh, pts: pts(palms), saved: new Map() },
      { mesh: crownMesh, pts: pts(palms), saved: new Map() }
    ];
  }

  private buildStreets(): void {
    type Car = [number, number, number, string, number, number];
    const all = (this.data as unknown as { cars: Car[] }).cars;
    const carGeo = mergeGeometries([new THREE.BoxGeometry(4.3, 1.0, 1.8).translate(0, 0.75, 0), new THREE.BoxGeometry(2.4, 0.7, 1.6).translate(-0.2, 1.55, 0)]);
    const cars = all.filter((c) => !c[5]);
    const buses = all.filter((c) => c[5]);
    this.inst(carGeo, new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4 }), cars, (c, d) => { d.position.set(c[0], c[4] * EX, c[1]); d.rotation.set(0, -c[2], 0); return c[3]; });
    this.inst(new THREE.BoxGeometry(9, 3, 2.5).translate(0, 1.7, 0), new THREE.MeshStandardMaterial({ roughness: 0.5 }), buses, (c, d) => { d.position.set(c[0], c[4] * EX, c[1]); d.rotation.set(0, -c[2], 0); return ["#2f6fb5", "#e8e2d0", "#c8312a"][Math.floor(c[0]) % 3]; });
    this.inst(new THREE.SphereGeometry(0.35, 6, 4), new THREE.MeshBasicMaterial({ color: "#fff3c4" }), cars, (c, d) => { d.position.set(c[0] + Math.cos(-c[2]) * 2.3, c[4] * EX + 0.8, c[1] + Math.sin(-c[2]) * 2.3); });
  }

  private buildFesta(): void {
    const { data } = this;
    const hAt = (x: number, z: number) => this.hAt(x, z);
    const F = data.fest;
    const fy = F.h * EX;
    const T0 = F.tri.map((p) => [F.centre[0] + (p[0] - F.centre[0]) * 1.25, F.centre[1] + (p[1] - F.centre[1]) * 1.25]);
    type Stall = [number, number, number, string];
    const stalls = (data as unknown as { stalls: Stall[] }).stalls;
    const stallBody = new THREE.BoxGeometry(3.2, 2.2, 2.4);
    stallBody.translate(0, 1.1, 0);
    this.inst(stallBody, new THREE.MeshStandardMaterial({ color: "#f4efe4", roughness: 0.9 }), stalls, (s, d) => { d.position.set(s[0], fy, s[1]); d.rotation.set(0, -s[2], 0); });
    const stripe = (() => {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 8;
      const g = c.getContext("2d")!;
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? "#ffffff" : "#bbbbbb";
        g.fillRect(i * 8, 0, 8, 8);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const awn = new THREE.BoxGeometry(3.8, 0.15, 3.0);
    awn.translate(0, 2.55, 0.2);
    this.awnings = this.inst(awn, new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.6, emissive: "#331a00", emissiveIntensity: 0.5 }), stalls, (s, d) => { d.position.set(s[0], fy, s[1]); d.rotation.set(-0.12, -s[2], 0); return s[3]; });
    this.awningStalls = stalls.map((s) => [s[0], s[1], s[2]]);
    this.awningY = fy;
    // wavy stone paving of Patto Plaza under the Festa
    {
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      const g = c.getContext("2d")!;
      g.fillStyle = "#9d9a94";
      g.fillRect(0, 0, 512, 512);
      for (let y = -20; y < 550; y += 13) {
        g.beginPath();
        for (let x = 0; x <= 512; x += 4) g.lineTo(x, y + Math.sin(x * 0.04 + y * 0.1) * 7);
        g.lineWidth = 4.5;
        g.strokeStyle = y % 26 ? "#7d7a75" : "#b9b6af";
        g.stroke();
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      const shape = new THREE.Shape(T0.map((p) => new THREE.Vector2(p[0] - F.centre[0], -(p[1] - F.centre[1]))));
      const pg = new THREE.ShapeGeometry(shape);
      pg.rotateX(-Math.PI / 2);
      const uv = pg.attributes.uv;
      const pp = pg.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 25, pp.getZ(i) / 25);
      const pm = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
      pm.position.set(F.centre[0], fy + 0.08, F.centre[1]);
      pm.receiveShadow = !this.lite;
      this.scene.add(pm);
    }
    // stage. Section 45.8: on the creek side of the Festa ground (the triangle's edge nearest the creek), set in from
    // it, facing into the plaza
    {
      let best = Infinity;
      let edge = 0;
      const creekDist = (x: number, z: number) => {
        const [cx, cz] = this.nearestCreek(x, z);
        return Math.hypot(x - cx, z - cz);
      };
      for (let k = 0; k < 3; k++) {
        const a = F.tri[k];
        const b = F.tri[(k + 1) % 3];
        const d = creekDist((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        if (d < best) {
          best = d;
          edge = k;
          this.stagePos.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        }
      }
      const inward = new THREE.Vector2(F.centre[0] - this.stagePos.x, F.centre[1] - this.stagePos.y).normalize();
      this.stagePos.addScaledVector(inward, 6);
      this.stageFacing.copy(inward);
      // the stilt walker's path: in the far part of the ground (toward the corner opposite the stage), along the edge
      // farther from the creek, behind the dancers
      const opp = F.tri[(edge + 2) % 3];
      const ends = [F.tri[edge], F.tri[(edge + 1) % 3]];
      const other = ends.reduce((a, b) => (creekDist((opp[0] + b[0]) / 2, (opp[1] + b[1]) / 2) > creekDist((opp[0] + a[0]) / 2, (opp[1] + a[1]) / 2) ? b : a));
      const lerp = (p: number[], q: number[], t: number) => new THREE.Vector2(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t);
      const mid = [(opp[0] + other[0]) / 2, (opp[1] + other[1]) / 2];
      this.walkPath = [lerp(F.centre, opp, 0.55), lerp(F.centre, mid, 0.75)];
    }
    const st = [this.stagePos.x, this.stagePos.y];
    const stage = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 1.2, 7), new THREE.MeshStandardMaterial({ color: "#2a2433" }));
    deck.position.y = 0.6;
    deck.castShadow = !this.lite;
    stage.add(deck);
    const truss = new THREE.MeshStandardMaterial({ color: "#9aa0a6", metalness: 0.6, roughness: 0.4 });
    [[-5.8, -3.3], [5.8, -3.3], [-5.8, 3.3], [5.8, 3.3]].forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7, 0.35), truss); m.position.set(x, 3.5, z); stage.add(m); });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.4, 7.4), truss);
    roof.position.y = 7;
    stage.add(roof);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.2), new THREE.MeshBasicMaterial({ color: "#ff4fa3" }));
    screen.position.set(0, 4.6, -3.2);
    stage.add(screen);
    stage.position.set(st[0], fy, st[1]);
    stage.lookAt(F.centre[0], fy, F.centre[1]);
    this.scene.add(stage);
    // the red sculpture of Patto Plaza
    const arc = new THREE.Mesh(new THREE.TorusGeometry(5, 0.35, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: "#c62a22", roughness: 0.4, metalness: 0.3 }));
    arc.position.set(F.tri[0][0] - 8, fy, F.tri[0][1] + 6);
    arc.rotation.y = 0.6;
    arc.castShadow = !this.lite;
    this.scene.add(arc);
    const arc2 = arc.clone();
    arc2.scale.setScalar(0.7);
    arc2.rotation.y = 1.4;
    this.scene.add(arc2);
    // skate bowl
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(7, 5, 1.5, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#b8b5ad", side: THREE.DoubleSide, roughness: 0.6 }));
    bowl.position.set(F.tri[2][0] + 10, fy - 0.6, F.tri[2][1] - 14);
    this.scene.add(bowl);
    // bunting and string lights criss crossing the triangle
    const T = F.tri;
    const strings: [number, number][][] = [];
    for (let k = 0; k < 9; k++) {
      const a = T[k % 3];
      const b = T[(k + 1) % 3];
      const c = T[(k + 2) % 3];
      const t = (k + 1) / 10;
      strings.push([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [c[0] + (b[0] - c[0]) * (1 - t), c[1] + (b[1] - c[1]) * (1 - t)]]);
    }
    const flagGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([-0.3, 0, 0, 0.3, 0, 0, 0, -0.55, 0], 3));
    flagGeo.computeVertexNormals();
    const flags: number[][] = [];
    const bulbs: number[][] = [];
    const FLAGC = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#3a86ff", "#ff70a6"];
    strings.forEach(([a, b], si) => {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1);
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const sag = Math.sin(t * Math.PI) * 1.4;
        const p = [a[0] + (b[0] - a[0]) * t, fy + 7.5 - sag, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
        (si % 2 ? bulbs : flags).push(p);
        if (si % 2 === 0 && i % 2 === 0) bulbs.push([p[0], p[1] + 0.25, p[2], p[3]]);
      }
    });
    this.inst(flagGeo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), flags, (f, d) => { d.position.set(f[0], f[1], f[2]); d.rotation.set(0, -f[3], 0); return FLAGC[Math.floor(f[0] * 3) % 6]; });
    const bulbMesh = this.inst(new THREE.SphereGeometry(0.16, 6, 4), new THREE.MeshBasicMaterial({ color: "#ffffff" }), bulbs, (b, d) => { d.position.set(b[0], b[1], b[2]); return "#ffd27a"; });
    bulbMesh.castShadow = false;
    this.inst(new THREE.CylinderGeometry(0.12, 0.12, 8, 5).translate(0, 4, 0), truss, T, (p, d) => { d.position.set(p[0], fy, p[1]); });
    const warm: [number, number, number, number][] = [[F.centre[0], F.centre[1], 3.2, 60], [st[0], st[1], 5, 45], [T[0][0], T[0][1], 1.6, 35], [T[1][0], T[1][1], 1.6, 35], [T[2][0], T[2][1], 1.6, 35]];
    let stageLight: THREE.PointLight | null = null;
    warm.forEach(([x, z, i, d], k) => { const l = new THREE.PointLight(k === 1 ? "#ff6fb5" : "#ffc46b", i * 120, d * 2, 1.6); l.position.set(x, fy + 6, z); this.scene.add(l); if (k === 1) stageLight = l; });
    // Section 45.8: the three coloured lights hang at the stage's front edge, across it, and sweep the plaza (FestaShow)
    const across = new THREE.Vector2(-this.stageFacing.y, this.stageFacing.x);
    const spots = ["#4fc3ff", "#ff4fa3", "#ffe14f"].map((c, k) => {
      const s = new THREE.SpotLight(c, 1500, 70, 0.35, 0.6, 1.4);
      s.position.set(st[0] + this.stageFacing.x * 3.4 + across.x * (k - 1) * 4, fy + 7.2, st[1] + this.stageFacing.y * 3.4 + across.y * (k - 1) * 4);
      s.target.position.set(F.centre[0] + (k - 1) * 6, fy, F.centre[1]);
      this.scene.add(s, s.target);
      return s;
    });
    this.show = new FestaShow({
      scene: this.scene,
      lite: this.lite,
      rig: new THREE.Vector3(st[0], fy + 7.2, st[1]),
      centre: new THREE.Vector3(F.centre[0] + this.stageFacing.x * 8, fy, F.centre[1] + this.stageFacing.y * 8),
      spots,
      stageLight: stageLight!,
      bulbs: bulbMesh,
      walk: this.walkPath,
      groundY: fy
    });
    // street lamps glow along the promenade
    const lampGeo = new THREE.SphereGeometry(0.3, 6, 4);
    const lampMat = new THREE.MeshBasicMaterial({ color: "#ffe0a0" });
    const lamps = data.tiles.filter((t, k) => t[2] === "plaza" && k % 3 === 0);
    this.inst(lampGeo, lampMat, lamps, (t, d) => { d.position.set(t[0], hAt(t[0], t[1]) * EX + 5, t[1]); }).castShadow = false;
    // a poder (the bread seller) on his cycle on the promenade, facing the Festa
    const poder = new THREE.Group();
    const wheelM = new THREE.MeshStandardMaterial({ color: "#111" });
    [-0.55, 0.55].forEach((x) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 16), wheelM); w.position.set(x, 0.36, 0); poder.add(w); });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: "#1b3d8f" }));
    frame.position.y = 0.62;
    poder.add(frame);
    const rider = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.85, 6), new THREE.MeshStandardMaterial({ color: "#f2f2f2" }));
    rider.position.set(-0.1, 1.2, 0);
    poder.add(rider);
    const rh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: "#4a3020" }));
    rh.position.set(-0.08, 1.75, 0);
    poder.add(rh);
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.32, 10), new THREE.MeshStandardMaterial({ color: "#a8743e" }));
    basket.position.set(-0.85, 0.85, 0);
    poder.add(basket);
    const px = F.centre[0] - 38;
    const pz = F.centre[1] + 30;
    poder.position.set(px, hAt(px, pz) * EX, pz);
    poder.rotation.y = 0.9;
    poder.scale.setScalar(1.5);
    this.scene.add(poder);
    // Section 45.8: the crowd after the stage and the walker's path are known (no one stands on either)
    this.setCrowd(null);
  }

  /**
   * The Festa crowd and the people on the promenade. `wet` (a depth field) clears everyone standing in more than 5 cm
   * of water: a flooded Festa has no crowd. Null puts everyone back.
   */
  setCrowd(wet: Float32Array | null, festaLost = false): void {
    type P = [number, number, number, string, number, number];
    const { W, H, PX, PZ } = this.data;
    const all = (this.data as unknown as { people: P[] }).people.filter((_, i) => !this.lite || i % 2 === 0);
    const depthAt = (p: P) => (wet ? wet[Math.min(H - 1, Math.max(0, Math.round(p[1] / PZ))) * W + Math.min(W - 1, Math.max(0, Math.round(p[0] / PX)))] : 0);
    // Section 44.9: when the Festa is lost, no one dances on its ground, dry patches and all (the last card, any later view)
    const onFesta = (p: P) => festaLost && this.inFesta(p[0], p[1]);
    // Section 45.8: no one stands on the stage or in the stilt walker's way
    const [w0, w1] = this.walkPath;
    const clear = (p: P) => Math.hypot(p[0] - this.stagePos.x, p[1] - this.stagePos.y) > 7.5 && segmentDistance(p[0], p[1], w0.x, w0.y, w1.x, w1.y) > 2.4;
    const people = all.filter((p) => depthAt(p) <= 0.05 && !onFesta(p) && clear(p));
    // the Festa is dry: its lights on, the walker out; lost: the lights out, the walker gone
    this.show?.setOn(!festaLost);
    // Section 45.10: a flooded Festa's awnings sag
    this.sagAwnings(festaLost ? 1 : 0);
    // Section 45.8: the dancers, in front of the stage; everyone else stands and sways. Each out of step with the rest.
    const dancer = people.map((p) => {
      const dx = p[0] - this.stagePos.x;
      const dz = p[1] - this.stagePos.y;
      const ahead = dx * this.stageFacing.x + dz * this.stageFacing.y;
      return ahead > 3.5 && Math.hypot(dx, dz) < 26 && this.inFesta(p[0], p[1]) ? 1 : 0;
    });
    const phase = people.map((p) => (Math.abs(Math.sin(p[0] * 12.9898 + p[1] * 78.233) * 43758.5453) % 1) * Math.PI * 2);
    const tempo = people.map((p) => 4.2 + (Math.abs(Math.sin(p[0] * 3.7 + p[1] * 1.3) * 9973) % 1) * 2.2);
    const anim = { t: 0 };
    this.crowdLeave = null;
    if (this.crowd) {
      this.scene.remove(this.crowd);
      // Review: the materials and the instance buffers too, not only the shapes (a stall runs for hours)
      this.crowd.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
        if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      });
    }
    const group = new THREE.Group();
    this.crowd = group;
    this.scene.add(group);
    const SKIN = ["#5a3a28", "#3b2619", "#7a5236", "#8a6142", "#4a2f20"];
    const PANTS = ["#1f2a44", "#2b2b2b", "#4a4a52", "#30405e", "#5b4a3a", "#ececec"];
    const hAt = (x: number, z: number) => this.hAt(x, z);
    const base = new THREE.Matrix4();
    const loc = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const s = new THREE.Vector3();
    const index = new Map<P, number>(people.map((p, i) => [p, i]));
    // Section 43.3: while the crowd leaves, each person's offset (metres), heading and scale; empty when standing.
    const move = new Float32Array(people.length * 4);
    const moving = { on: false };
    const stride = { t: 0 };
    const lv = new THREE.Vector3();
    const lq = new THREE.Quaternion();
    const le = new THREE.Euler();
    const ls = new THREE.Vector3();
    const part = (p: P, dx: number, dy: number, dz: number, rx: number, rz: number, sx: number, sy: number, sz: number, out: THREE.Matrix4) => {
      const k = index.get(p)!;
      const walking = moving.on && move[k * 4 + 3] < 1;
      const still = moving.on || anim.t === 0;
      // dancing: bobbing and turning; standing: a slow sway
      const dancing = dancer[k] && !still;
      const beat = anim.t * tempo[k] + phase[k];
      const sway = walking ? 0 : dancing ? 0.12 * Math.sin(beat) : still ? (p[4] ? 0.22 * Math.sin(p[2] * 7) : 0) : 0.06 * Math.sin(anim.t * 1.3 + phase[k]);
      // Section 45.10: running from the water, each one bounces as they go
      const bob = dancing ? 0.16 * Math.abs(Math.sin(beat)) : walking ? 0.14 * Math.abs(Math.sin(stride.t * 13 + phase[k])) : 0;
      const x = p[0] + (moving.on ? move[k * 4] : 0);
      const z = p[1] + (moving.on ? move[k * 4 + 1] : 0);
      const heading = walking ? move[k * 4 + 2] : dancing ? p[2] + 0.9 * Math.sin(beat * 0.37) : p[2];
      const scale = moving.on ? Math.max(0.001, move[k * 4 + 3] < 1 ? move[k * 4 + 3] : 1) : 1;
      base.compose(v.set(x, Math.max(hAt(x, z), 0) * EX + bob, z), q.setFromEuler(e.set(0, heading, sway)), s.setScalar((p[5] / 1.75) * (moving.on && move[k * 4 + 3] < 1 ? scale : 1)));
      loc.compose(lv.set(dx, dy, dz), lq.setFromEuler(le.set(rx, 0, rz)), ls.set(sx, sy, sz));
      out.multiplyMatrices(base, loc);
    };
    /** Section 45.8: a dancer's arms (up and waving), legs (stepping), by side; null for the rest. */
    const danceArm = (p: P, sd: number) => {
      const k = index.get(p)!;
      if (!dancer[k] || moving.on || anim.t === 0) return null;
      const beat = anim.t * tempo[k] + phase[k];
      return 1.7 + 0.9 * Math.sin(beat + (sd > 0 ? 0 : 1.7));
    };
    const danceLeg = (p: P, sd: number) => {
      const k = index.get(p)!;
      if (!dancer[k] || moving.on || anim.t === 0) return null;
      return 0.3 * Math.sin(anim.t * tempo[k] + phase[k] + (sd > 0 ? Math.PI : 0));
    };
    const refills: (() => void)[] = [];
    const parts = <T,>(geometry: THREE.BufferGeometry, list: T[], fn: (it: T, m: THREE.Matrix4) => string) => {
      const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.8 }), Math.max(1, list.length));
      mesh.count = list.length;
      const m = new THREE.Matrix4();
      const c = new THREE.Color();
      list.forEach((it, i) => { const col = fn(it, m); mesh.setMatrixAt(i, m); mesh.setColorAt(i, c.set(col)); });
      refills.push(() => {
        list.forEach((it, i) => { fn(it, m); mesh.setMatrixAt(i, m); });
        mesh.instanceMatrix.needsUpdate = true;
      });
      mesh.castShadow = !this.lite;
      group.add(mesh);
    };
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    unitBox.translate(0, 0.5, 0);
    const legGeo = new THREE.CylinderGeometry(0.07, 0.06, 1, 5);
    legGeo.translate(0, -0.5, 0);
    const armGeo = new THREE.CylinderGeometry(0.05, 0.045, 1, 5);
    armGeo.translate(0, -0.5, 0);
    const L2: [P, number][] = people.flatMap((p) => [[p, -1], [p, 1]] as [P, number][]);
    parts(legGeo, L2, ([p, sd], m) => { const k = index.get(p)!; const walking = moving.on && move[k * 4 + 3] < 1; const step = walking ? 0.45 * Math.sin(stride.t * 12 + p[2] * 3 + (sd > 0 ? Math.PI : 0)) : danceLeg(p, sd) ?? (p[4] && dancer[k] ? 0.35 * Math.sin(p[2] * 5 + sd) : 0.08 * sd); part(p, 0.1 * sd, 0.86, 0, step, 0, 1, 0.86, 1, m); return PANTS[Math.floor(p[0] * 7) % PANTS.length]; });
    parts(unitBox, people, (p, m) => { part(p, 0, 0.84, 0, 0, 0, 0.36, 0.56, 0.22, m); return p[3]; });
    parts(armGeo, L2, ([p, sd], m) => { const k = index.get(p)!; const walking = moving.on && move[k * 4 + 3] < 1; const up = walking ? 2.5 + 0.45 * Math.sin(stride.t * 15 + phase[k] + (sd > 0 ? 0 : Math.PI)) : danceArm(p, sd) ?? (p[4] && dancer[k] ? 2.6 + 0.3 * Math.sin(p[2] * 3) : 0.12); part(p, 0.22 * sd, 1.36, 0, 0, up * sd, 1, 0.62, 1, m); return SKIN[Math.floor(p[0] * 13) % SKIN.length]; });
    parts(new THREE.SphereGeometry(0.12, 10, 8), people, (p, m) => { part(p, 0, 1.56, 0, 0, 0, 1, 1.1, 1, m); return SKIN[Math.floor(p[0] * 13) % SKIN.length]; });
    // Section 45.8: each frame while the Festa is dry, the dancers dance and the rest sway (every instance refilled)
    this.crowdTick = festaLost
      ? null
      : (now: number) => {
          if (moving.on || this.crowd !== group) return;
          anim.t = now / 1000 || 0.001;
          refills.forEach((f) => f());
        };
    /**
     * Section 43.3: the people in the water walk off toward dry streets (away from the creek) over `ms`, shrinking out
     * at the end of it; the rest stay. Resolves when they are gone.
     */
    this.crowdLeave = (depth: Float32Array, ms: number) => {
      // Section 45.10: as the water reaches the Festa the dancing stops, the lights flicker and go dark, the awnings sag
      this.show?.flickerOut(Math.min(1400, ms * 0.7));
      // Section 44.9: the Festa is lost, so everyone on its ground leaves, dry patches and all
      const leaving = people.map((p) => (depth[Math.min(H - 1, Math.max(0, Math.round(p[1] / PZ))) * W + Math.min(W - 1, Math.max(0, Math.round(p[0] / PX)))] > 0.05 || this.inFesta(p[0], p[1]) ? 1 : 0));
      const dirs = people.map((p) => {
        const [cx, cz] = this.nearestCreek(p[0], p[1]);
        // Section 45.10: helter skelter, every which way but mostly away from the creek
        return Math.atan2(p[0] - cx, p[1] - cz) + Math.sin(p[2] * 9 + p[0]) * 1.3;
      });
      moving.on = true;
      for (let k = 0; k < people.length; k++) {
        move[k * 4 + 2] = dirs[k];
        move[k * 4 + 3] = leaving[k] ? 0.999 : 1;
      }
      const start = performance.now();
      return new Promise<void>((resolve) => {
        this.animations.push((now) => {
          if (this.crowd !== group) {
            resolve();
            return false;
          }
          const t = Math.min(1, (now - start) / ms);
          stride.t = (now - start) / 1000;
          this.sagAwnings(Math.min(1, t * 1.6));
          for (let k = 0; k < people.length; k++) {
            if (!leaving[k]) continue;
            // a dash that zigzags: forward along the way out, side to side across it, the heading swinging with it
            const d = 38 * t * (0.75 + 0.5 * ((k * 37) % 10) / 10);
            const wob = Math.sin(stride.t * (5 + (k % 4)) + phase[k]);
            const side = 3.2 * wob * Math.min(1, t * 4);
            const a = dirs[k];
            move[k * 4] = Math.sin(a) * d + Math.cos(a) * side;
            move[k * 4 + 1] = Math.cos(a) * d - Math.sin(a) * side;
            move[k * 4 + 2] = a + 0.7 * Math.cos(stride.t * (5 + (k % 4)) + phase[k]);
            // Gone over the last quarter of the walk.
            move[k * 4 + 3] = t < 0.75 ? 0.999 : Math.max(0.001, 0.999 * (1 - (t - 0.75) / 0.25));
          }
          refills.forEach((f) => f());
          if (t >= 1) {
            resolve();
            return false;
          }
          return true;
        });
      });
    };
    this.dirty = true;
  }

  private crowdLeave: ((depth: Float32Array, ms: number) => Promise<void>) | null = null;

  /** Section 43.3: the crowd in the water walks off toward dry streets over `ms`, then is gone; the rest stay. */
  async leaveCrowd(depth: Float32Array, ms = 2000): Promise<void> {
    if (!this.crowdLeave) return;
    await this.crowdLeave(depth, ms);
    this.setCrowd(depth, true);
  }

  /**
   * Section 43.3: still water over a flooded Festa ground mirrors the stage, the stalls and the lights (three's Reflector,
   * clipped to the venue; not in ?lite=1). `depth` null takes it away.
   */
  setVenueWater(_depth: Float32Array | null): void {
    // Section 44.9: the mirror over a flooded Festa drew as a flat violet triangle cutting through a building. The
    // plaza now shows the same flood water as the streets (setFlood), under the stalls and clear of the buildings.
    if (this.venueMirror) {
      this.scene.remove(this.venueMirror);
      this.venueMirror.geometry.dispose();
      (this.venueMirror as unknown as { dispose?: () => void }).dispose?.();
      this.venueMirror = null;
    }
    this.dirty = true;
  }

  private venueMirror: Reflector | null = null;

  /** Section 44.9: inside the Festa ground's triangle, grown by 30% about its centre (the stalls stand at its edge). */
  private inFesta(x: number, z: number): boolean {
    const F = this.data.fest;
    const t = F.tri.map((p) => [F.centre[0] + (p[0] - F.centre[0]) * 1.3, F.centre[1] + (p[1] - F.centre[1]) * 1.3]);
    const side = (a: number[], b: number[]) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
    const s0 = side(t[0], t[1]);
    const s1 = side(t[1], t[2]);
    const s2 = side(t[2], t[0]);
    return (s0 >= 0 && s1 >= 0 && s2 >= 0) || (s0 <= 0 && s1 <= 0 && s2 <= 0);
  }

  private awnings: THREE.InstancedMesh | null = null;
  private awningStalls: number[][] = [];
  private awningY = 0;
  private awningSag = 0;

  /**
   * Section 45.10: the stall awnings sag (0 taut, 1 sagging): each tips down from its back edge and rolls a little to one
   * side, as wet cloth does.
   */
  private sagAwnings(t: number): void {
    const mesh = this.awnings;
    if (!mesh || t === this.awningSag) return;
    this.awningSag = t;
    const m = new THREE.Matrix4();
    const pivot = new THREE.Matrix4().makeTranslation(0, 2.55, -1.3);
    const back = new THREE.Matrix4().makeTranslation(0, -2.55, 1.3);
    const r = new THREE.Matrix4();
    const e = new THREE.Euler();
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    this.awningStalls.forEach((s, i) => {
      if (t === 0) {
        // taut: exactly as the stall was built
        mesh.setMatrixAt(i, m.compose(new THREE.Vector3(s[0], this.awningY, s[1]), q.setFromEuler(e.set(-0.12, -s[2], 0)), one));
        return;
      }
      const roll = (Math.sin(s[0] * 5.1 + s[1]) > 0 ? 1 : -1) * 0.16 * t;
      m.makeRotationY(-s[2]).setPosition(s[0], this.awningY - 0.35 * t, s[1]);
      m.multiply(pivot).multiply(r.makeRotationFromEuler(e.set(-0.12 - 0.5 * t, 0, roll))).multiply(back);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    this.dirty = true;
  }

  /**
   * Section 45.10: the homes the water reached this day carry its damage: a dark stain up the walls and a broken
   * shutter or two hanging off. It stays through the day (on the result and last cards) and clears when a new day
   * starts (clearDamage).
   */
  addDamage(homes: readonly number[]): void {
    const before = this.damaged.size;
    let higher = false;
    homes.forEach((h) => {
      this.damaged.add(h);
      // the water's height on the walls (scene metres): the deepest of the footprint's corners and middle
      const fp = footprintOf(this.data.buildings[h]);
      const c = Math.cos(fp.rot);
      const sn = Math.sin(fp.rot);
      let d = this.depthAt(fp.x, fp.z);
      for (const [ox, oz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const lx = (ox * fp.w) / 2 + ox;
        const lz = (oz * fp.d) / 2 + oz;
        d = Math.max(d, this.depthAt(fp.x + lx * c + lz * sn, fp.z - lx * sn + lz * c));
      }
      if (d * EX > (this.damageMark.get(h) ?? 0)) {
        this.damageMark.set(h, d * EX);
        higher = true;
      }
    });
    if (this.damaged.size === before && this.damage && !higher) return;
    this.disposeGroup(this.damage);
    this.damage = null;
    if (!this.damaged.size) return;
    const list = [...this.damaged];
    const group = new THREE.Group();
    const stain = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#22180e", transparent: true, opacity: 0.74, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), list.length);
    const shutter = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1.7, 0.12).translate(0, -0.85, 0), new THREE.MeshStandardMaterial({ color: "#4f3a26", roughness: 0.9 }), list.length * 2);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    list.forEach((h, i) => {
      const b = this.data.buildings[h];
      const fp = footprintOf(b);
      const y = Math.max(this.hAt(fp.x, fp.z), 0) * EX;
      // the stain reaches a metre above the water's highest mark on the walls (kept from the flood that made it)
      const mark = this.damageMark.get(h) ?? 0;
      const tall = Math.min(Number(b[4]) * 0.8, Math.max(1.4, mark + 1.0));
      const big = Math.min(2.6, Math.max(1, fp.w / 9));
      stain.setMatrixAt(i, m.compose(v.set(fp.x, y - 0.05, fp.z), q.setFromEuler(e.set(0, fp.rot, 0)), sc.set(fp.w + 0.22, tall, fp.d + 0.22)));
      // two shutters on the front wall, hanging off one hinge each, at odd angles
      const c = Math.cos(fp.rot);
      const sn = Math.sin(fp.rot);
      const wy = y + Math.min(Number(b[4]) * 0.85, tall + 1.9 * big);
      [-1, 1].forEach((sd, k) => {
        const ox = sd * fp.w * 0.25;
        const oz = fp.d / 2 + 0.12;
        const tilt = (Math.sin(h * 7.3 + k * 2.1) * 0.5 + 0.5) * 0.9 + 0.25;
        shutter.setMatrixAt(i * 2 + k, m.compose(v.set(fp.x + ox * c + oz * sn, wy, fp.z - ox * sn + oz * c), q.setFromEuler(e.set(0.25, fp.rot + sd * 0.4, sd * tilt)), sc.setScalar(big)));
      });
    });
    stain.castShadow = false;
    stain.renderOrder = 1;
    shutter.castShadow = !this.lite;
    group.add(stain, shutter);
    this.damage = group;
    this.scene.add(group);
    this.dirty = true;
  }

  /** Section 45.10: a new day, no damage. */
  clearDamage(): void {
    this.damaged.clear();
    this.damageMark.clear();
    this.disposeGroup(this.damage);
    this.damage = null;
    this.dirty = true;
  }

  private damage: THREE.Group | null = null;
  private readonly damaged = new Set<number>();
  private readonly damageMark = new Map<number, number>();

  private disposeGroup(g: THREE.Object3D | null): void {
    if (!g) return;
    this.scene.remove(g);
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose();
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
  }

  /**
   * Section 44.9: flooded homes show. Each home in `homes` gets a red outline at its base and a band of flood water
   * round it, so a lost day looks lost. Null takes them away.
   */
  markFlooded(homes: readonly number[] | null): void {
    if (this.floodedMarks) {
      this.scene.remove(this.floodedMarks);
      this.floodedMarks.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose();
        if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      });
      this.floodedMarks = null;
    }
    this.dirty = true;
    if (!homes || !homes.length) return;
    const group = new THREE.Group();
    const ring = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#e0303f" }), homes.length * 4);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    let k = 0;
    // Section 45.9: the water round each home is the flood's own (homeWater, rising up its walls); here the outline
    homes.forEach((h) => {
      const fp = footprintOf(this.data.buildings[h]);
      const y = Math.max(this.hAt(fp.x, fp.z), 0) * EX;
      q.setFromAxisAngle(up, fp.rot);
      // the outline: four thin red bars round the base, just outside the walls
      const hw = fp.w / 2 + 1.6;
      const hd = fp.d / 2 + 1.6;
      const bars: [number, number, number, number][] = [[0, hd, fp.w + 3.6, 0.9], [0, -hd, fp.w + 3.6, 0.9], [hw, 0, 0.9, fp.d + 3.6], [-hw, 0, 0.9, fp.d + 3.6]];
      for (const [ox, oz, sx, sz] of bars) {
        const c = Math.cos(fp.rot);
        const sn = Math.sin(fp.rot);
        const px = fp.x + ox * c + oz * sn;
        const pz = fp.z - ox * sn + oz * c;
        ring.setMatrixAt(k++, m.compose(new THREE.Vector3(px, y + 1.3, pz), q, new THREE.Vector3(sx, 0.5, sz)));
      }
    });
    ring.instanceMatrix.needsUpdate = true;
    group.add(ring);
    // Section 45.10: debris floats on the water round each flooded home (planks and boxes), at the water's height
    const N = this.floodDepth ? (this.lite ? 3 : 5) : 0;
    const debris = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.9 }), Math.max(1, homes.length * N));
    debris.count = homes.length * N; // none on dry ground (a last card with no flood shown)
    const DEBRIS = ["#7a5a3a", "#5e4630", "#9a8a6a", "#3f5f7a", "#b04a3a"];
    const col = new THREE.Color();
    const e = new THREE.Euler();
    homes.forEach((h, i) => {
      const fp = footprintOf(this.data.buildings[h]);
      for (let j = 0; j < N; j++) {
        const r = (s: number) => Math.abs(Math.sin(h * 12.9898 + j * 78.233 + s * 37.719) * 43758.5453) % 1;
        const a = r(1) * Math.PI * 2;
        const dist = Math.max(fp.w, fp.d) / 2 + 1.5 + r(2) * 5;
        const x = fp.x + Math.sin(a) * dist;
        const z = fp.z + Math.cos(a) * dist;
        const y = (Math.max(this.hAt(x, z), 0) + this.depthAt(x, z)) * EX + 0.12;
        const plank = r(3) > 0.4;
        const big = Math.min(2.2, Math.max(1, fp.w / 10));
        debris.setMatrixAt(i * N + j, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, r(4) * Math.PI, (r(5) - 0.5) * 0.3)), plank ? new THREE.Vector3(1.8 * big, 0.16 * big, 0.38 * big) : new THREE.Vector3(0.7 * big, 0.5 * big, 0.7 * big)));
        debris.setColorAt(i * N + j, col.set(DEBRIS[Math.floor(r(6) * DEBRIS.length)]));
      }
    });
    debris.instanceMatrix.needsUpdate = true;
    group.add(debris);
    this.floodedMarks = group;
    this.scene.add(group);
  }

  private floodedMarks: THREE.Group | null = null;

  /**
   * Section 45.11: the creek's five crossings (scene.json bridges, from the OSM crop by the pipeline): each a gently
   * arched deck high enough for the flood to pass under, railings with posts, piers down to the creek bed, and a short
   * stretch of road meeting each end. Gyan Setu is a cable stayed footbridge on one pylon with a colourful deck. All the
   * boxes are one instanced mesh, the stays one set of lines; none of it takes clicks (pickTile reads the ground).
   */
  private buildCreekBridges(): void {
    type Bridge = { name: string | null; kind: "road" | "lane" | "foot" | "cable"; lanes: number; w: number; a: [number, number]; b: [number, number]; h: number; colourful: boolean };
    const bridges = (this.data as unknown as { bridges?: Bridge[] }).bridges ?? [];
    if (!bridges.length) return;
    type Box = { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; c: string };
    const boxes: Box[] = [];
    const stays: number[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const RAINBOW = ["#e63946", "#f4a261", "#e9c46a", "#2a9d8f", "#3a86ff", "#9b5de5"];
    const box = (from: THREE.Vector3, to: THREE.Vector3, w: number, t: number, c: string, side = new THREE.Vector3()) => {
      // a box from one point to another (its length along that line), w wide and t thick, its top at the line
      const d = to.clone().sub(from);
      const len = d.length();
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), d, up));
      const mid = from.clone().add(to).multiplyScalar(0.5).add(side);
      mid.y -= t / 2;
      boxes.push({ p: mid, q, s: new THREE.Vector3(w, t, len), c });
    };
    const ground = (x: number, z: number) => Math.max(this.hAt(x, z), 0) * EX;
    for (const br of bridges) {
      const [ax, az] = br.a;
      const [bx, bz] = br.b;
      const L = Math.hypot(bx - ax, bz - az);
      const ux = (bx - ax) / L;
      const uz = (bz - az) / L;
      const nx = -uz;
      const nz = ux;
      const yEnd = br.h * EX + 0.35;
      // the middle clears the biggest flood in the channel (below 3 m), however low the banks
      const yMid = Math.max(yEnd + 1.6, 3.2 * EX + (br.kind === "road" ? 1.2 : 0.6));
      const N = 10;
      const pt = (t: number) => new THREE.Vector3(ax + (bx - ax) * t, yEnd + (yMid - yEnd) * Math.sin(Math.PI * t), az + (bz - az) * t);
      const deckC = br.kind === "road" ? "#a9a6a0" : br.kind === "lane" ? "#b9b2a6" : "#c8bfae";
      const railC = br.kind === "road" ? "#d9d6cf" : br.kind === "lane" ? "#e0d8c8" : "#f1ece2";
      const thick = br.kind === "road" ? 1.2 : br.kind === "lane" ? 0.8 : 0.45;
      for (let i = 0; i < N; i++) {
        const p0 = pt(i / N);
        const p1 = pt((i + 1) / N);
        const colour = br.colourful ? RAINBOW[i % RAINBOW.length] : deckC;
        box(p0, p1, br.w, thick, colour);
        // railings on both edges, 1.1 m up, a post at each joint
        for (const sd of [-1, 1]) {
          const off = new THREE.Vector3(nx * sd * (br.w / 2 - 0.1), 1.1, nz * sd * (br.w / 2 - 0.1));
          box(p0, p1, 0.14, 0.14, br.colourful ? RAINBOW[(i + 3) % RAINBOW.length] : railC, off);
          const post = p0.clone().add(new THREE.Vector3(nx * sd * (br.w / 2 - 0.1), 0, nz * sd * (br.w / 2 - 0.1)));
          boxes.push({ p: post.setY(post.y + 0.55), q: new THREE.Quaternion(), s: new THREE.Vector3(0.14, 1.1, 0.14), c: br.colourful ? "#ffffff" : railC });
        }
        // road bridges: a dashed white line between the lanes
        if (br.lanes >= 2 && i % 2 === 0) box(p0.clone().setY(p0.y + 0.03), p1.clone().setY(p1.y + 0.03), 0.18, 0.02, "#f5f3ea");
      }
      // piers down to the creek bed (two in a row under a wide deck)
      const bed = -2.2 * EX;
      const piers = br.kind === "cable" ? [0.12, 0.88] : br.kind === "foot" ? [0.33, 0.67] : [0.25, 0.5, 0.75];
      for (const t of piers) {
        const p = pt(t);
        const top = p.y - thick;
        const rows = br.w > 7 ? [-br.w / 3, br.w / 3] : [0];
        for (const o of rows) boxes.push({ p: new THREE.Vector3(p.x + nx * o, (top + bed) / 2, p.z + nz * o), q: new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(ux, uz)), s: new THREE.Vector3(br.w > 7 ? 1.6 : 0.9, top - bed, br.kind === "road" ? 2.4 : 1.1), c: "#8f8b84" });
      }
      // Gyan Setu: one pylon at the west landing, stays fanning down to the deck
      if (br.kind === "cable") {
        const foot = pt(0.12);
        const H = 16;
        for (const sd of [-1, 1]) boxes.push({ p: new THREE.Vector3(foot.x + nx * sd * (br.w / 2 + 0.4), foot.y + H / 2 - 1, foot.z + nz * sd * (br.w / 2 + 0.4)), q: new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(ux, uz)), s: new THREE.Vector3(0.7, H, 0.7), c: "#f2f2f2" });
        boxes.push({ p: new THREE.Vector3(foot.x, foot.y + H - 1, foot.z), q: new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(ux, uz)), s: new THREE.Vector3(br.w + 1.5, 0.7, 0.7), c: "#f2f2f2" });
        for (let k = 1; k <= 7; k++) {
          const d = pt(0.12 + k * 0.11);
          for (const sd of [-1, 1]) stays.push(foot.x + nx * sd * (br.w / 2 + 0.4), foot.y + H - 1.6, foot.z + nz * sd * (br.w / 2 + 0.4), d.x + nx * sd * (br.w / 2 - 0.1), d.y + 1.1, d.z + nz * sd * (br.w / 2 - 0.1));
        }
      }
      // the roads meeting each end: a strip running on 12 m over the ground
      for (const [ex, ez, sg] of [[ax, az, -1], [bx, bz, 1]] as [number, number, number][]) {
        const steps = 4;
        for (let k = 0; k < steps; k++) {
          const x0 = ex + ux * sg * k * 3;
          const z0 = ez + uz * sg * k * 3;
          const x1 = ex + ux * sg * (k + 1) * 3;
          const z1 = ez + uz * sg * (k + 1) * 3;
          const y0 = k === 0 ? yEnd : ground(x0, z0) + 0.15;
          box(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, ground(x1, z1) + 0.15, z1), br.w, 0.3, br.kind === "road" || br.kind === "lane" ? "#6f6c68" : "#b7a98f");
        }
      }
    }
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.75 }), boxes.length);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    boxes.forEach((b, i) => {
      mesh.setMatrixAt(i, m.compose(b.p, b.q, b.s));
      mesh.setColorAt(i, c.set(b.c));
    });
    mesh.castShadow = !this.lite;
    mesh.receiveShadow = true;
    mesh.userData.bridges = true;
    this.scene.add(mesh);
    if (stays.length) this.scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(stays, 3)), new THREE.LineBasicMaterial({ color: "#f4f4f4" })));
  }

  private buildBridge(): void {
    const deckM = new THREE.MeshStandardMaterial({ color: "#c9c6bf", roughness: 0.6 });
    const land = [1350, 430];
    const far = [1294, 0];
    for (const off of [-11, 11]) {
      const len = Math.hypot(far[0] - land[0], far[1] - land[1]);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 1.6, len), deckM);
      deck.position.set((land[0] + far[0]) / 2 + off, 24, (land[1] + far[1]) / 2);
      deck.rotation.y = Math.atan2(far[0] - land[0], far[1] - land[1]);
      deck.castShadow = !this.lite;
      this.scene.add(deck);
      for (let t = 0.05; t < 1; t += 0.07) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3, 24, 3), deckM);
        pier.position.set(land[0] + (far[0] - land[0]) * t + off, 12, land[1] + (far[1] - land[1]) * t);
        this.scene.add(pier);
      }
    }
    [0.45, 0.85].forEach((t) => {
      const x = land[0] + (far[0] - land[0]) * t;
      const z = land[1] + (far[1] - land[1]) * t;
      const pyl = new THREE.Mesh(new THREE.BoxGeometry(4, 95, 4), new THREE.MeshStandardMaterial({ color: "#e9e6df" }));
      pyl.position.set(x, 47, z);
      pyl.castShadow = !this.lite;
      this.scene.add(pyl);
      const pts: THREE.Vector3[] = [];
      for (let k = -6; k <= 6; k++) {
        if (!k) continue;
        pts.push(new THREE.Vector3(x, 90, z), new THREE.Vector3(x + ((far[0] - land[0]) / 900) * k * 9, 25, z + ((far[1] - land[1]) / 900) * k * 9));
      }
      this.scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#f4f2ee" })));
    });
  }

  /**
   * The faint hex grid. Section 44.1 (owner decision): only on the playable tiles (playableTiles, the same rule as the
   * game's); every other tile has no outline at all.
   */
  private buildGrid(): void {
    const playable = playableTiles(this.data as unknown as FestaSceneData);
    const v: number[] = [];
    this.data.tiles.forEach((t, i) => {
      if (!playable[i]) return;
      for (let k = 0; k < 6; k++) {
        const a0 = (Math.PI / 180) * (60 * k - 30);
        const a1 = (Math.PI / 180) * (60 * (k + 1) - 30);
        const x0 = t[0] + HR * Math.cos(a0);
        const z0 = t[1] + HR * Math.sin(a0);
        const x1 = t[0] + HR * Math.cos(a1);
        const z1 = t[1] + HR * Math.sin(a1);
        v.push(x0, Math.max(this.hAt(x0, z0), 0) * EX + 0.6, z0, x1, Math.max(this.hAt(x1, z1), 0) * EX + 0.6, z1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    this.scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#8fe6d2", transparent: true, opacity: 0.22 })));
  }

  private hexShape(r: number): THREE.Shape {
    const sh = new THREE.Shape();
    for (let i = 0; i <= 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 30);
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      if (i) sh.lineTo(x, y);
      else sh.moveTo(x, y);
    }
    return sh;
  }

  private tileY(tile: number): number {
    const t = this.data.tiles[tile];
    return Math.max(this.hAt(t[0], t[1]), 0) * EX + 0.5;
  }

  /** The tile under a point on the canvas (client pixels), or -1. */
  pickTile(clientX: number, clientY: number): number {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const o = ray.ray.origin;
    const d = ray.ray.direction;
    if (d.y >= -1e-4) return -1;
    let y = 1.5 * EX;
    let x = 0;
    let z = 0;
    for (let k = 0; k < 4; k++) {
      const t = (y - o.y) / d.y;
      x = o.x + d.x * t;
      z = o.z + d.z * t;
      y = Math.max(this.hAt(x, z), 0) * EX;
    }
    let best = -1;
    let bestD = HR;
    this.data.tiles.forEach((tt, i) => {
      const dd = Math.hypot(tt[0] - x, tt[1] - z);
      if (dd < bestD) {
        bestD = dd;
        best = i;
      }
    });
    return best;
  }

  /** The hover outline on a buildable tile (-1 for none). */
  setHover(tile: number): void {
    if (this.hoverMesh) {
      this.scene.remove(this.hoverMesh);
      this.hoverMesh.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      this.hoverMesh = null;
    }
    if (tile >= 0) {
      const t = this.data.tiles[tile];
      const ringS = this.hexShape(HR * 1.0);
      ringS.holes.push(new THREE.Path(this.hexShape(HR * 0.9).getPoints().reverse()));
      const ring = new THREE.Mesh(new THREE.ShapeGeometry(ringS), new THREE.MeshBasicMaterial({ color: "#7ff0c8", transparent: true, opacity: 0.85, depthTest: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(t[0], this.tileY(tile) + 0.2, t[1]);
      ring.renderOrder = 5;
      // Section 43.8: hover brightens the tile
      const fill = new THREE.Mesh(new THREE.ShapeGeometry(this.hexShape(HR * 0.92)), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.28, depthTest: false, depthWrite: false }));
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = 0.002;
      fill.renderOrder = 5;
      fill.position.set(0, 0, 0);
      ring.add(fill);
      fill.rotation.set(0, 0, 0);
      this.hoverMesh = ring;
      this.scene.add(ring);
    }
    this.dirty = true;
  }

  /** The selected tile's yellow hex (screen 4), or none. */
  setSelected(tile: number): void {
    if (this.selectMesh) {
      this.scene.remove(this.selectMesh);
      this.selectMesh.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      this.selectMesh = null;
    }
    if (tile >= 0) {
      const t = this.data.tiles[tile];
      const grp = new THREE.Group();
      const outer = this.hexShape(HR * 1.12);
      outer.holes.push(new THREE.Path(this.hexShape(HR * 0.86).getPoints().reverse()));
      const dark = this.hexShape(HR * 1.18);
      dark.holes.push(new THREE.Path(this.hexShape(HR * 0.8).getPoints().reverse()));
      const back = new THREE.Mesh(new THREE.ShapeGeometry(dark), new THREE.MeshBasicMaterial({ color: "#3a2a12", transparent: true, opacity: 0.55, depthTest: false }));
      const ring = new THREE.Mesh(new THREE.ShapeGeometry(outer), new THREE.MeshBasicMaterial({ color: "#ffd23f", depthTest: false }));
      const fill = new THREE.Mesh(new THREE.ShapeGeometry(this.hexShape(HR * 0.86)), new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: 0.3, depthTest: false, depthWrite: false }));
      // Section 43.8: the locked yellow hex with a soft glow round it
      const glows = [1.32, 1.5].map((k, i) => {
        const g = this.hexShape(HR * k);
        g.holes.push(new THREE.Path(this.hexShape(HR * 1.12).getPoints().reverse()));
        return new THREE.Mesh(new THREE.ShapeGeometry(g), new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: i ? 0.16 : 0.32, depthTest: false, depthWrite: false }));
      });
      for (const [m, order] of [[glows[1], 5], [glows[0], 5], [back, 6], [fill, 7], [ring, 8]] as [THREE.Mesh, number][]) {
        m.rotation.x = -Math.PI / 2;
        m.renderOrder = order;
        grp.add(m);
      }
      grp.position.set(t[0], this.tileY(tile) + 0.4, t[1]);
      this.selectMesh = grp;
      this.scene.add(grp);
    }
    this.dirty = true;
  }

  /** A ground point on screen, relative to the canvas (pixels), for the main screen's labels. */
  screenOfPoint(x: number, z: number): { x: number; y: number } {
    const v = new THREE.Vector3(x, Math.max(this.hAt(x, z), 0) * EX + 6, z).project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (v.z > 1) return { x: -1e4, y: -1e4 };
    return { x: ((v.x + 1) / 2) * rect.width, y: ((1 - v.y) / 2) * rect.height };
  }

  /** The tutorial's glowing tile: a pulsing yellow hex (-1 for none). */
  setGlow(tile: number): void {
    if (this.glowMesh) {
      this.scene.remove(this.glowMesh);
      this.glowMesh.geometry.dispose();
      (this.glowMesh.material as THREE.Material).dispose();
      this.glowMesh = null;
    }
    if (tile >= 0) {
      const t = this.data.tiles[tile];
      const mat = new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: 0.45, depthTest: false, depthWrite: false });
      const m = new THREE.Mesh(new THREE.ShapeGeometry(this.hexShape(HR * 0.98)), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(t[0], this.tileY(tile) + 0.3, t[1]);
      m.renderOrder = 4;
      this.glowMesh = m;
      this.scene.add(m);
      const mesh = m;
      this.animations.push((now) => {
        if (this.glowMesh !== mesh) return false;
        mat.opacity = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(now / 260));
        return true;
      });
    }
    this.dirty = true;
  }

  private glowMesh: THREE.Mesh | null = null;
  private outlines: THREE.InstancedMesh | null = null;

  /**
   * Section 43.8: a soft outline on every free buildable tile, in its action's colour (the creek strip's middle blue,
   * its sides jade, khazan land yellow), pulsing gently. Null or empty clears them.
   */
  setBuildable(items: { tile: number; kind: keyof typeof OUTLINE }[] | null): void {
    if (this.outlines) {
      this.scene.remove(this.outlines);
      this.outlines.geometry.dispose();
      (this.outlines.material as THREE.Material).dispose();
      this.outlines.dispose();
      this.outlines = null;
    }
    if (items?.length) {
      const ring = this.hexShape(HR * 0.97);
      ring.holes.push(new THREE.Path(this.hexShape(HR * 0.86).getPoints().reverse()));
      const geo = new THREE.ShapeGeometry(ring);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, depthTest: false, depthWrite: false });
      const mesh = this.inst(geo, mat, items, (it, d) => {
        const t = this.data.tiles[it.tile];
        d.position.set(t[0], this.tileY(it.tile) + 0.1, t[1]);
        return OUTLINE[it.kind];
      });
      mesh.renderOrder = 3;
      mesh.frustumCulled = false;
      this.outlines = mesh;
      this.animations.push((now) => {
        if (this.outlines !== mesh) return false;
        mat.opacity = 0.34 + 0.26 * (0.5 + 0.5 * Math.sin(now / 420));
        return true;
      });
    }
    this.dirty = true;
  }

  private readonly limits: CameraLimits;
  private readonly boardRect: Rect;

  /**
   * Section 44.2: after any camera move, the target back inside its region and the camera's angle, turn and zoom back
   * inside the limits, so the view never shows past the board's edge.
   */
  private keepOnBoard(): void {
    const t = this.controls.target;
    const r = this.limits.region;
    t.set(Math.min(r.x1, Math.max(r.x0, t.x)), 0, Math.min(r.z1, Math.max(r.z0, t.z)));
    const sph = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(t));
    const polar = Math.min(this.limits.maxPolar, Math.max(this.limits.minPolar, sph.phi));
    const azimuth = Math.min(this.limits.maxAzimuth, Math.max(this.limits.minAzimuth, sph.theta));
    const wanted = Math.min(this.limits.maxDistance, Math.max(this.limits.minDistance, sph.radius));
    limitDistance(this.camera, t, wanted, polar, azimuth, this.boardRect);
  }

  /** Looks down at a point from `distance` metres, from the game view's side. */
  lookAt(x: number, z: number, distance: number): void {
    this.stopGlide();
    const dir = GAME_DIR;
    this.controls.target.set(x, 0, z);
    this.camera.position.set(x + dir.x * distance, dir.y * distance, z + dir.z * distance);
    this.controls.update();
    this.keepOnBoard();
    this.dirty = true;
  }

  /** Section 45.7: the glide under way, or null. */
  private glide: { token: number; resolve: () => void } | null = null;
  private glideToken = 0;

  /** Whether the camera is gliding (the QA tools wait for it to stop before they click). */
  get gliding(): boolean {
    return this.glide !== null;
  }

  /** Section 45.7: ends a glide at once, where it is. */
  stopGlide(): void {
    const g = this.glide;
    if (!g) return;
    this.glide = null;
    g.resolve();
  }

  /**
   * Section 45.7: glides the camera to look down at a point from `distance` metres, along `dir` (the game view's side
   * by default), over `ms`, eased in and out. lookAt stays instant (the QA tools use it).
   */
  glideTo(target: { x: number; z: number }, distance: number, ms = GLIDE_MS, dir: THREE.Vector3 = GAME_DIR): Promise<void> {
    const t = new THREE.Vector3(target.x, 0, target.z);
    return this.glidePose(t, t.clone().addScaledVector(dir, distance), ms);
  }

  /** Section 45.7: pans to a point, keeping the player's zoom and turn. */
  panTo(x: number, z: number, ms = GLIDE_MS): Promise<void> {
    const off = this.camera.position.clone().sub(this.controls.target);
    const d = off.length();
    return this.glideTo({ x, z }, d, ms, off.normalize());
  }

  /**
   * Section 45.7: the glide itself. The end pose is first put inside the limits (keepOnBoard), then the target moves
   * in a straight line and the camera round it (distance, height angle and turn), eased in and out; every frame is
   * kept inside the limits too. A new glide replaces the one under way.
   */
  private glidePose(endTarget: THREE.Vector3, endPos: THREE.Vector3, ms: number): Promise<void> {
    this.stopGlide();
    const t0 = this.controls.target.clone();
    const p0 = this.camera.position.clone();
    // the end pose, inside the limits
    this.controls.target.copy(endTarget);
    this.camera.position.copy(endPos);
    this.controls.update();
    this.keepOnBoard();
    const t1 = this.controls.target.clone();
    const s1 = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(t1));
    this.controls.target.copy(t0);
    this.camera.position.copy(p0);
    this.controls.update();
    const s0 = new THREE.Spherical().setFromVector3(p0.clone().sub(t0));
    if (ms <= 0 || (t0.distanceTo(t1) < 0.5 && Math.abs(s0.radius - s1.radius) < 0.5 && Math.abs(s0.phi - s1.phi) < 1e-3 && Math.abs(s0.theta - s1.theta) < 1e-3)) {
      this.controls.target.copy(t1);
      this.camera.position.setFromSpherical(s1).add(t1);
      this.controls.update();
      this.dirty = true;
      return Promise.resolve();
    }
    const token = ++this.glideToken;
    const start = performance.now();
    const sph = new THREE.Spherical();
    return new Promise((resolve) => {
      this.glide = { token, resolve };
      this.animations.push((now) => {
        if (!this.glide || this.glide.token !== token) return false;
        const k = Math.min(1, (now - start) / ms);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        this.controls.target.lerpVectors(t0, t1, e);
        sph.set(s0.radius + (s1.radius - s0.radius) * e, s0.phi + (s1.phi - s0.phi) * e, s0.theta + (s1.theta - s0.theta) * e);
        this.camera.position.setFromSpherical(sph).add(this.controls.target);
        this.controls.update();
        if (k >= 1) {
          this.glide = null;
          resolve();
          return false;
        }
        return true;
      });
      this.dirty = true;
    });
  }

  /** Where a tile is on screen (client pixels), for the build card. */
  screenOf(tile: number): { x: number; y: number } {
    const t = this.data.tiles[tile];
    const v = new THREE.Vector3(t[0], this.tileY(tile), t[1]).project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height };
  }

  /** Section 44.5: the standing clumps a wall cut down, by tile: each mesh, instance and its matrix before the cut. */
  private cut = new Map<number, { mesh: THREE.InstancedMesh; i: number; m: THREE.Matrix4 }[]>();

  /**
   * Section 44.5: a wall on a bank with standing mangroves cuts them down. Every standing clump in the tile falls over
   * (away from the creek) and is gone after about 0.9 s; at once in a still picture. restoreMangroves puts them back.
   */
  private cutMangroves(tile: number, animate: boolean): void {
    if (this.cut.has(tile)) return;
    const t = this.data.tiles[tile];
    const list: { mesh: THREE.InstancedMesh; i: number; m: THREE.Matrix4 }[] = [];
    for (const { mesh, items } of this.standingMangroves) {
      items.forEach((it, i) => {
        if (!this.inHex(it[0], it[1], t[0], t[1])) return;
        const m = new THREE.Matrix4();
        mesh.getMatrixAt(i, m);
        list.push({ mesh, i, m });
      });
    }
    this.cut.set(tile, list);
    if (!list.length) return;
    const [cx, cz] = this.nearestCreek(t[0], t[1]);
    // fall away from the creek: about the horizontal axis square to the way to the creek
    const away = new THREE.Vector3(t[0] - cx, 0, t[1] - cz).normalize();
    const axis = new THREE.Vector3(away.z, 0, -away.x);
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    const tilt = new THREE.Quaternion();
    const tmp = new THREE.Matrix4();
    const set = (k: number) => {
      const meshes = new Set<THREE.InstancedMesh>();
      for (const c of list) {
        if (k >= 1) tmp.makeScale(0, 0, 0);
        else {
          c.m.decompose(pos, quat, scl);
          tilt.setFromAxisAngle(axis, k * k * 1.45);
          tmp.compose(pos.clone().addScaledVector(away, k * 1.2).setY(pos.y - k * k * 0.8), tilt.multiply(quat), scl);
        }
        c.mesh.setMatrixAt(c.i, tmp);
        meshes.add(c.mesh);
      }
      meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));
      this.dirty = true;
    };
    if (!animate) return set(1);
    const start = performance.now();
    this.animations.push((now) => {
      // the wall was taken away (or a new day) while the clumps fell: restoreMangroves has put them back
      if (this.cut.get(tile) !== list) return false;
      const k = Math.min(1, Math.max(0, now - start) / 900);
      set(k);
      return k < 1;
    });
  }

  /** Section 44.5: the standing clumps a wall cut down stand again (the build is taken away, or a new day). */
  private restoreMangroves(tile: number): void {
    const list = this.cut.get(tile);
    if (!list) return;
    this.cut.delete(tile);
    const meshes = new Set<THREE.InstancedMesh>();
    for (const c of list) {
      c.mesh.setMatrixAt(c.i, c.m);
      meshes.add(c.mesh);
    }
    meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));
    this.dirty = true;
  }

  /**
   * Section 45.5: hides the trees, palms and scrub that stand where `inside` says (a khazan's hexagon; 45.6: right over
   * a wall), for this tile's build. restoreTrees brings back those no other build hides.
   */
  private hideTrees(tile: number, inside: (x: number, z: number) => boolean): void {
    const keys: string[] = [];
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    this.treeSets.forEach((set, k) => {
      let changed = false;
      set.pts.forEach(([x, z], i) => {
        if (!inside(x, z)) return;
        const key = `${k}:${i}`;
        let by = this.treeHidden.get(key);
        if (!by) {
          by = new Set();
          this.treeHidden.set(key, by);
          const m = new THREE.Matrix4();
          set.mesh.getMatrixAt(i, m);
          set.saved.set(i, m);
          set.mesh.setMatrixAt(i, zero);
          changed = true;
        }
        by.add(tile);
        keys.push(key);
      });
      if (changed) set.mesh.instanceMatrix.needsUpdate = true;
    });
    if (keys.length) this.treesHiddenBy.set(tile, keys);
    this.dirty = true;
  }

  private restoreTrees(tile: number): void {
    const keys = this.treesHiddenBy.get(tile);
    if (!keys) return;
    this.treesHiddenBy.delete(tile);
    const touched = new Set<number>();
    for (const key of keys) {
      const by = this.treeHidden.get(key);
      if (!by) continue;
      by.delete(tile);
      if (by.size) continue;
      this.treeHidden.delete(key);
      const [k, i] = key.split(":").map(Number);
      const set = this.treeSets[k];
      const m = set.saved.get(i);
      if (m) set.mesh.setMatrixAt(i, m);
      set.saved.delete(i);
      touched.add(k);
    }
    touched.forEach((k) => (this.treeSets[k].mesh.instanceMatrix.needsUpdate = true));
    this.dirty = true;
  }

  /** Whether a point is inside the (pointy topped) hex tile centred at cx, cz. */
  private inHex(x: number, z: number, cx: number, cz: number): boolean {
    const dx = Math.abs(x - cx);
    const dz = Math.abs(z - cz);
    return dx <= (HR * Math.sqrt(3)) / 2 && dz + dx / Math.sqrt(3) <= HR;
  }

  /** Shows a build on its tile, as the viewer draws it. */
  addBuild(tile: number, kind: ActionKind, grow = true): void {
    this.removeBuild(tile);
    const t = this.data.tiles[tile];
    const grp = new THREE.Group();
    let seed = 12345 + tile * 7919;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const hAt = (x: number, z: number) => this.hAt(x, z);
    if (kind === "mangrove") {
      // Section 44.4 (owner decision): a planted bank is the same full grown mangrove clumps that stand along the creek,
      // on the tile's mud and water edge (ground between PLANT_LOW and PLANT_HIGH), as dense as the standing fringe (the
      // pipeline puts one on half the mangrove cells). In this game they work at once; real ones take years to grow.
      const { PX, PZ } = this.data;
      const pts: [number, number, number][] = [];
      for (let z = t[1] - HR; z <= t[1] + HR; z += PZ) {
        for (let x = t[0] - HR; x <= t[0] + HR; x += PX) {
          const px = x + (rnd() - 0.5) * PX;
          const pz = z + (rnd() - 0.5) * PZ;
          if (!this.inHex(px, pz, t[0], t[1])) continue;
          const g = hAt(px, pz);
          if (g < PLANT_LOW || g > PLANT_HIGH || rnd() >= 0.5) continue;
          pts.push([px, pz, 1.6 + rnd() * 1.8]);
        }
      }
      this.drawMangroves(this.lite ? pts.filter((_, i) => i % 2 === 0) : pts, grp);
    } else if (kind === "wall") {
      if (this.standingTiles.has(tile)) this.cutMangroves(tile, grow);
      // Section 44.3: a wall of red laterite blocks on the bank top (scene.json bankTop: where the mud bank meets dry
      // land), along this tile's stretch of it (wallLines, the game's own rule), each block turned to the line's own
      // direction, each a little different in colour, as laterite is cut in Goa. Section 45.6: a wall you can see:
      // six courses (about twice as high), a bit thicker, a light capping course and a dark shadow line at its foot. A
      // mortar core behind the blocks and a post at every corner, coloured by its position, so the stretches of one
      // wall and of neighbouring walls (which meet end to end) join without a gap.
      const gy = (x: number, z: number) => Math.max(hAt(x, z), 0) * EX;
      const COURSE = 0.4 * EX;
      const ROWS = 6;
      const THICK = 1.3;
      const BLOCK = 1.2;
      const TOP = COURSE * ROWS;
      const blocks: [number, number, number, number, number, number][] = [];
      const caps: [number, number, number, number, number][] = [];
      const cores: [number, number, number, number, number, number][] = [];
      const posts: [number, number, number, number][] = [];
      const segs: [number, number, number, number][] = [];
      const LAT = ["#a4462c", "#b6552f", "#8f3c27", "#c0603a", "#9b4a30"];
      const byPlace = (x: number, z: number) => Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
      for (const piece of this.walls[tile] ?? []) {
        for (let k = 0; k < piece.length; k++) {
          const [px, pz] = piece[k];
          posts.push([px, gy(px, pz), pz, byPlace(px, pz)]);
        }
        for (let k = 0; k + 1 < piece.length; k++) {
          const [ax, az] = piece[k];
          const [bx, bz] = piece[k + 1];
          const len = Math.hypot(bx - ax, bz - az);
          if (len < 0.05) continue;
          segs.push([ax, az, bx, bz]);
          const ang = Math.atan2(-(bz - az), bx - ax);
          const n = Math.max(1, Math.round(len / BLOCK));
          const mx = (ax + bx) / 2;
          const mz = (az + bz) / 2;
          cores.push([mx, Math.min(gy(ax, az), gy(bx, bz)), mz, len, ang, Math.max(gy(ax, az), gy(bx, bz)) - Math.min(gy(ax, az), gy(bx, bz))]);
          for (let row = 0; row < ROWS; row++) {
            for (let i = 0; i < n; i++) {
              // running bond: every other course shifted by half a block
              const f = Math.min(1, Math.max(0, (i + 0.5 + (row % 2 ? 0.25 : -0.25) * (n > 1 ? 1 : 0)) / n));
              const px = ax + (bx - ax) * f;
              const pz = az + (bz - az) * f;
              blocks.push([px, gy(px, pz) + row * COURSE, pz, rnd(), ang, len / n]);
            }
          }
          for (let i = 0; i < n; i++) {
            const f = (i + 0.5) / n;
            const px = ax + (bx - ax) * f;
            const pz = az + (bz - az) * f;
            caps.push([px, gy(px, pz) + TOP, pz, len / n, ang]);
          }
        }
      }
      // the mortar core: one box per stretch, full height, just inside the blocks' faces
      this.inst(new THREE.BoxGeometry(1, 1, THICK - 0.12).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#6b3423", roughness: 1 }), cores, (c, d) => {
        d.position.set(c[0], c[1], c[2]);
        d.rotation.set(0, c[4], 0);
        d.scale.set(c[3], TOP + c[5], 1);
      }, grp);
      this.inst(new THREE.BoxGeometry(1, COURSE * 0.92, THICK).translate(0, (COURSE * 0.92) / 2, 0), new THREE.MeshStandardMaterial({ roughness: 0.95 }), blocks, (b, d) => {
        d.position.set(b[0], b[1], b[2]);
        d.rotation.set(0, b[4], 0);
        // each block as long as its share of the stretch, less a thin joint (the core shows in it)
        d.scale.set(Math.max(0.2, b[5] - 0.08), 1, 1);
        return LAT[Math.floor(b[3] * LAT.length)];
      }, grp);
      // corner posts: the same at a shared corner, so neighbouring walls join
      this.inst(new THREE.BoxGeometry(THICK + 0.06, 1, THICK + 0.06).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.95 }), posts, (p, d) => {
        d.position.set(p[0], p[1] - 0.3, p[2]);
        d.rotation.set(0, p[3] * Math.PI, 0);
        d.scale.set(1, TOP + 0.3, 1);
        return LAT[Math.floor(p[3] * LAT.length)];
      }, grp);
      // the light capping course, a little wider than the wall, with a cap on every post
      const capMat = new THREE.MeshStandardMaterial({ color: "#e2c9a0", roughness: 0.85 });
      this.inst(new THREE.BoxGeometry(1, 0.32, THICK + 0.3).translate(0, 0.16, 0), capMat, caps, (c, d) => {
        d.position.set(c[0], c[1], c[2]);
        d.rotation.set(0, c[4], 0);
        d.scale.set(c[3] + 0.04, 1, 1);
      }, grp);
      this.inst(new THREE.BoxGeometry(THICK + 0.3, 0.32, THICK + 0.3).translate(0, 0.16, 0), capMat, posts, (p, d) => {
        d.position.set(p[0], p[1] + TOP, p[2]);
        d.rotation.set(0, p[3] * Math.PI, 0);
      }, grp);
      // the dark shadow line at its foot, on both sides
      const foot = this.inst(new THREE.BoxGeometry(1, 0.06, THICK + 1.6).translate(0, 0.03, 0), new THREE.MeshBasicMaterial({ color: "#2a1810", transparent: true, opacity: 0.55, depthWrite: false }), cores, (c, d) => {
        d.position.set(c[0], c[1] + 0.02, c[2]);
        d.rotation.set(0, c[4], 0);
        d.scale.set(c[3] + THICK, 1, 1);
      }, grp);
      foot.userData.noShadow = true;
      foot.renderOrder = 1;
      // no tree crown right over the wall
      const near = (x: number, z: number) => segs.some(([ax, az, bx, bz]) => segmentDistance(x, z, ax, az, bx, bz) < 4.5);
      this.hideTrees(tile, near);
    } else if (kind === "khazan") {
      // an earth bund round the field, water held inside, and a mano (sluice gate) facing the creek
      const gh = hAt(t[0], t[1]) * EX;
      const inner = new THREE.Group();
      inner.position.set(t[0], gh, t[1]);
      const ring = new THREE.Shape();
      this.hexShape(HR).getPoints().forEach((p, i) => (i ? ring.lineTo(p.x, p.y) : ring.moveTo(p.x, p.y)));
      ring.holes.push(new THREE.Path(this.hexShape(HR * 0.82).getPoints().reverse()));
      const bund = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 2.2, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.6, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: "#7c6a48", roughness: 1 }));
      bund.rotation.x = -Math.PI / 2;
      inner.add(bund);
      const pond = new THREE.Mesh(new THREE.ShapeGeometry(this.hexShape(HR * 0.84)), new THREE.MeshPhysicalMaterial({ color: "#2f6a6a", roughness: 0.08, envMapIntensity: 1.5, clearcoat: 0.5 }));
      pond.rotation.x = -Math.PI / 2;
      pond.position.y = 1.2;
      inner.add(pond);
      const gate = new THREE.Group();
      const conc = new THREE.MeshStandardMaterial({ color: "#c8c3b8", roughness: 0.8 });
      [-1.4, 1.4].forEach((x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.6, 1.6), conc); p.position.set(x, 1.8, 0); gate.add(p); });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 1.6), conc);
      beam.position.y = 3.7;
      gate.add(beam);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.25), new THREE.MeshStandardMaterial({ color: "#5a3d2a", roughness: 0.9 }));
      panel.position.y = 1.4;
      gate.add(panel);
      const [cx, cz] = this.nearestCreek(t[0], t[1]);
      const ang = Math.atan2(cx - t[0], cz - t[1]);
      gate.position.set(Math.sin(ang) * HR * 0.92, 0, Math.cos(ang) * HR * 0.92);
      gate.rotation.y = ang;
      gate.scale.setScalar(1.6);
      inner.add(gate);
      // Section 45.9: in a flood, water pours over the bund and through the sluice into the field, which fills. Three
      // falling sheets (the gate and the bund either side of it, facing the creek), hidden until a flood reaches them.
      const pours: THREE.Mesh[] = [];
      for (const da of [0, -0.55, 0.55]) {
        const a = ang + da;
        const sheet = new THREE.Mesh(this.pourGeometry(), this.pourMaterial());
        // at the bund's inner edge, so the falling water shows over the field, not inside the bank
        // (the bund's inner face is 0.71 of the tile radius out along an edge, 0.82 at a corner)
        sheet.position.set(Math.sin(a) * HR * 0.7, 0, Math.cos(a) * HR * 0.7);
        sheet.rotation.y = a + Math.PI;
        sheet.visible = false;
        sheet.userData.noShadow = true;
        inner.add(sheet);
        pours.push(sheet);
      }
      this.khazanFill.set(tile, { pond, pours, gate: [t[0] + Math.sin(ang) * HR * 1.05, t[1] + Math.cos(ang) * HR * 1.05], fill: 1 });
      grp.add(inner);
      // Section 45.5: no tree or palm stands inside the field's bund
      this.hideTrees(tile, (x, z) => this.inHex(x, z, t[0], t[1]));
    } else {
      // Section 43.6: desilting. The cleared stretch's clear water and fish stay (CreekLife); a small excavator on a barge
      // dips its arm twice and piles grey brown silt on the nearer bank, then both fade out after 5 s. A still picture
      // (grow false: the build card's) keeps them.
      this.creekLife.add(tile, t[0], t[1], !grow);
      const dig = this.excavator(t[0], t[1], rnd);
      if (grow) this.digThenGo(dig);
      else grp.add(dig.group);
    }
    grp.traverse((o) => { o.castShadow = !this.lite && !o.userData.noShadow; o.receiveShadow = !this.lite && !o.userData.noShadow; });
    // a build grows in over half a second
    if (grow) {
      grp.scale.set(1, 0.01, 1);
      const start = performance.now();
      this.animations.push((now) => {
        const k = Math.min(1, (now - start) / 500);
        grp.scale.set(1, 0.01 + 0.99 * (1 - Math.pow(1 - k, 3)), 1);
        return k < 1;
      });
    }
    this.builds.set(tile, grp);
    // Section 45.12: planting brings a bird, a wall sends that bank's birds away, a desilt makes the fish leap there
    this.creatures.onBuild(tile, kind, grow, t[0], t[1]);
    this.scene.add(grp);
    this.dirty = true;
  }

  removeBuild(tile: number): void {
    this.creekLife.remove(tile);
    this.creatures.onRemove(tile);
    this.khazanFill.delete(tile);
    this.restoreMangroves(tile);
    this.restoreTrees(tile);
    const g = this.builds.get(tile);
    if (!g) return;
    this.scene.remove(g);
    const shared = new Set<THREE.Material>(this.mangroveMats ? [this.mangroveMats.crown, this.mangroveMats.root] : []);
    if (this.pourMat) shared.add(this.pourMat);
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry !== this.pourGeo) m.geometry?.dispose();
      for (const mat of ([] as THREE.Material[]).concat((m.material as THREE.Material | THREE.Material[] | undefined) ?? [])) if (!shared.has(mat)) mat.dispose();
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.builds.delete(tile);
    this.dirty = true;
  }

  clearBuilds(): void {
    for (const tile of [...this.builds.keys()]) this.removeBuild(tile);
    // Section 45.10: a new day starts with no flood damage
    this.clearDamage();
    // Section 45.12: and the creek's residents as they were
    this.creatures.reset();
    // Review: an excavator still digging leaves with the day it belongs to
    for (const g of this.digs) this.scene.remove(g);
    this.digs.clear();
  }

  /** The excavators still digging (each leaves after about 5.5 s). */
  private digs = new Set<THREE.Group>();

  /** Hides or shows every build (for the "With nothing built" picture). */
  setBuildsVisible(on: boolean): void {
    for (const g of this.builds.values()) g.visible = on;
    // Section 44.5: with nothing built, the mangroves a wall cut down stand again
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    const meshes = new Set<THREE.InstancedMesh>();
    for (const list of this.cut.values()) {
      for (const c of list) {
        c.mesh.setMatrixAt(c.i, on ? hidden : c.m);
        meshes.add(c.mesh);
      }
    }
    meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));
    this.creekLife.setStretchesVisible(on);
    this.dirty = true;
  }

  /** Section 43.6: silt builds back. A desilt more than 8 actions old shows murkier water and fewer fish. */
  setSiltOld(tile: number, old: boolean): void {
    this.creekLife.setOld(tile, old);
  }

  /** A small excavator on a barge over the creek at (x, z), its arm on a pivot, and a silt heap on the nearer bank. */
  private excavator(x: number, z: number, rnd: () => number): { group: THREE.Group; arm: THREE.Group; heap: THREE.Mesh } {
    const dir = this.creekDirection(x, z);
    const [cx, cz] = this.nearestCreek(x, z);
    const group = new THREE.Group();
    const boat = new THREE.Group();
    boat.position.set(cx, -0.05 * EX, cz);
    boat.rotation.y = dir;
    boat.scale.setScalar(1.5);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(6, 1.1, 11), new THREE.MeshStandardMaterial({ color: "#2f5d73", roughness: 0.6 }));
    hull.position.y = 0.3;
    boat.add(hull);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.2, 10.4), new THREE.MeshStandardMaterial({ color: "#6b6f72", roughness: 0.8 }));
    deck.position.y = 0.95;
    boat.add(deck);
    const yellow = new THREE.MeshStandardMaterial({ color: "#e8b13a", roughness: 0.5 });
    const tracks = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 4.2), new THREE.MeshStandardMaterial({ color: "#2e2e2e", roughness: 0.9 }));
    tracks.position.set(0, 1.45, 1.8);
    boat.add(tracks);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), yellow);
    cab.position.set(0, 2.95, 1.8);
    boat.add(cab);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 0.1), new THREE.MeshStandardMaterial({ color: "#26363f", roughness: 0.2 }));
    glass.position.set(0, 3.3, 0.48);
    boat.add(glass);
    // the arm: a boom from the cab out over the water, a stick down, a bucket
    const arm = new THREE.Group();
    arm.position.set(0, 3.4, 0.8);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 6).translate(0, 0, -3), yellow);
    boom.rotation.x = -0.5;
    arm.add(boom);
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4, 0.45).translate(0, -2, 0), yellow);
    stick.position.set(0, 2.9, -5.3);
    arm.add(stick);
    const bucket = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1, 1.2), new THREE.MeshStandardMaterial({ color: "#3a3a3a", metalness: 0.4, roughness: 0.6 }));
    bucket.position.set(0, -1.1, -5.3);
    arm.add(bucket);
    boat.add(arm);
    group.add(boat);
    // the heap on the nearer bank: towards the bank on the tile's side
    let sx = x - cx;
    let sz = z - cz;
    const sl = Math.hypot(sx, sz);
    if (sl < 2) {
      sx = Math.cos(dir);
      sz = -Math.sin(dir);
    } else {
      sx /= sl;
      sz /= sl;
    }
    const hx = cx + sx * 17 + (rnd() - 0.5) * 3;
    const hz = cz + sz * 17 + (rnd() - 0.5) * 3;
    const heap = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#6f6656", roughness: 1 }));
    heap.position.set(hx, Math.max(this.hAt(hx, hz), 0) * EX, hz);
    heap.scale.set(4.2, 1.6, 3.4);
    group.add(heap);
    group.traverse((o) => { o.castShadow = !this.lite; });
    return { group, arm, heap };
  }

  /** The excavator works for 5 s (the arm dips and lifts twice, the heap grows), then fades out over half a second. */
  private digThenGo(dig: { group: THREE.Group; arm: THREE.Group; heap: THREE.Mesh }): void {
    this.scene.add(dig.group);
    this.digs.add(dig.group);
    const start = performance.now();
    const mats: THREE.Material[] = [];
    dig.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m) mats.push(m);
    });
    this.animations.push((now) => {
      if (this.disposed) return false;
      const ms = now - start;
      // two dips over 0.3 to 4.3 s
      const k = Math.min(1, Math.max(0, (ms - 300) / 4000));
      dig.arm.rotation.x = 0.42 * Math.pow(Math.sin(k * Math.PI * 2), 2);
      const g = Math.min(1, ms / 5000);
      dig.heap.scale.set(4.2 * (0.25 + 0.75 * g), 1.6 * (0.1 + 0.9 * g), 3.4 * (0.25 + 0.75 * g));
      if (ms > 5000) {
        const f = Math.max(0, 1 - (ms - 5000) / 500);
        for (const m of mats) {
          m.transparent = true;
          m.opacity = f;
        }
      }
      if (ms >= 5500 || !this.digs.has(dig.group)) {
        this.digs.delete(dig.group);
        this.scene.remove(dig.group);
        dig.group.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
        for (const m of mats) m.dispose();
        return false;
      }
      return true;
    });
  }

  private nearestCreek(x: number, z: number): [number, number] {
    let best: [number, number] = [x, z];
    let bd = Infinity;
    const c = this.data.creek;
    for (let k = 0; k + 1 < c.length; k++) {
      const [ax, az] = c[k];
      const [bx, bz] = c[k + 1];
      const vx = bx - ax;
      const vz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
      const px = ax + t * vx;
      const pz = az + t * vz;
      const d = Math.hypot(x - px, z - pz);
      if (d < bd) {
        bd = d;
        best = [px, pz];
      }
    }
    return best;
  }

  private creekDirection(x: number, z: number): number {
    const c = this.data.creek;
    let bk = 0;
    let bd = Infinity;
    for (let k = 0; k + 1 < c.length; k++) {
      const d = Math.hypot((c[k][0] + c[k + 1][0]) / 2 - x, (c[k][1] + c[k + 1][1]) / 2 - z);
      if (d < bd) {
        bd = d;
        bk = k;
      }
    }
    return Math.atan2(c[bk + 1][0] - c[bk][0], c[bk + 1][1] - c[bk][1]);
  }

  /**
   * The flood water from the core's depth field, as the viewer draws it: deeper is darker blue, the edge a pale silty
   * line. `rise` (0 to 1) is how far up it has come. Null clears it.
   */
  setFlood(depth: Float32Array | null, rise = 1): void {
    this.floodDepth = depth;
    this.creatures.setFlood(depth !== null);
    if (!depth) {
      this.setVenueWater(null);
      this.markFlooded(null);
    }
    if (this.floodMesh) {
      this.scene.remove(this.floodMesh);
      this.floodMesh.geometry.dispose();
      const fm = this.floodMesh.material as THREE.MeshPhysicalMaterial;
      fm.normalMap?.dispose();
      fm.dispose();
      this.floodMesh = null;
    }
    if (this.homeWater) {
      this.scene.remove(this.homeWater);
      this.homeWater.geometry.dispose();
      (this.homeWater.material as THREE.Material).dispose();
      this.homeWater.dispose();
      this.homeWater = null;
    }
    // Section 45.9: the khazans full and still again; a new flood starts them low
    for (const k of this.khazanFill.values()) {
      k.fill = depth ? 0 : 1;
      k.pond.position.y = depth ? 0.3 : 1.2;
      (k.pond.material as THREE.MeshPhysicalMaterial).color.copy(depth ? KHAZAN_EMPTY : KHAZAN_FULL);
      k.pours.forEach((p) => (p.visible = false));
    }
    this.dirty = true;
    if (!depth) return;
    const { W, H, PX, PZ } = this.data;
    const heights = this.heights;
    const st = 2;
    const nx = Math.floor((W - 1) / st) + 1;
    const nz = Math.floor((H - 1) / st) + 1;
    const pos = new Float32Array(nx * nz * 3);
    const colr = new Float32Array(nx * nz * 3);
    const wet = new Uint8Array(nx * nz);
    const hv = new Float32Array(nx * nz);
    const dv = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const g = j * st * W + i * st;
        const k = j * nx + i;
        dv[k] = depth[g];
        hv[k] = heights[g];
        wet[k] = depth[g] > 0.05 ? 1 : 0;
      }
    // Section 43.10: darker in the channel, lighter over the streets, and a thin pale line where the water meets dry ground
    const channel = new THREE.Color("#1f5a8f");
    const deep = new THREE.Color("#2f78b0");
    const mid = new THREE.Color("#5db3dc");
    const street = new THREE.Color("#8fcbe6");
    const edge = new THREE.Color("#e4f4f8");
    const mudTeal = new THREE.Color("#4f8077");
    const mudDeep = new THREE.Color("#2f6b6a");
    const cc = new THREE.Color();
    const shore = (i: number, j: number) => {
      const k = j * nx + i;
      return (i > 0 && !wet[k - 1]) || (i < nx - 1 && !wet[k + 1]) || (j > 0 && !wet[k - nx]) || (j < nz - 1 && !wet[k + nx]);
    };
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const d = dv[k];
        pos[k * 3] = i * st * PX;
        pos[k * 3 + 2] = j * st * PZ;
        if (hv[k] < -0.3) cc.copy(deep).lerp(channel, Math.min(1, d / 1.5));
        // Section 44.9: over the mud banks (low ground by the creek) the flood is muddy teal, not pale like snow
        else if (hv[k] < MUD_TOP) cc.copy(mudTeal).lerp(mudDeep, Math.min(1, d / 1.2));
        else if (wet[k] && shore(i, j)) cc.copy(edge);
        else cc.copy(street).lerp(mid, Math.min(1, d / 0.8));
        colr[k * 3] = cc.r;
        colr[k * 3 + 1] = cc.g;
        colr[k * 3 + 2] = cc.b;
      }
    const idx: number[] = [];
    for (let j = 0; j < nz - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;
        const b = a + 1;
        const c = a + nx;
        const d = c + 1;
        if (wet[a] + wet[b] + wet[c] + wet[d] > 0) idx.push(a, c, b, b, c, d);
      }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    fg.setAttribute("color", new THREE.BufferAttribute(colr, 3));
    const uvs = new Float32Array(nx * nz * 2);
    for (let k = 0; k < nx * nz; k++) {
      uvs[k * 2] = pos[k * 3] / 140;
      uvs[k * 2 + 1] = pos[k * 3 + 2] / 140;
    }
    fg.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    fg.setIndex(idx);
    // Section 45.7: the flood mesh is built once per flood; its normals point up and never change
    const nrm = new Float32Array(nx * nz * 3);
    for (let k = 0; k < nx * nz; k++) nrm[k * 3 + 1] = 1;
    fg.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
    const rp = this.ripple.clone();
    rp.repeat.set(1, 1);
    rp.needsUpdate = true;
    const mesh = new THREE.Mesh(fg, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.2, metalness: 0, normalMap: rp, normalScale: new THREE.Vector2(0.25, 0.25), transparent: true, opacity: 0.86, envMapIntensity: 1.8, clearcoat: 0.8, clearcoatRoughness: 0.05, emissive: "#1d5f8a", emissiveIntensity: 0.45 }));
    mesh.receiveShadow = !this.lite;
    this.floodMesh = mesh;
    this.scene.add(mesh);
    const lev = new Float32Array(nx * nz);
    // Section 43.3 and 43.10: the water arrives in order. It starts in the Mandovi, runs up the creek channel from the
    // mouth, then spills onto the low streets and spreads inland: each wet point's arrival is its step count from the
    // river through wet ground, so the Festa ground goes under as the front reaches it, not all at once.
    const arrive = new Float32Array(nx * nz).fill(-1);
    {
      const q = new Int32Array(nx * nz);
      let head = 0;
      let tail = 0;
      const line = this.data.creek;
      const nearCreek = (x: number, z: number) => {
        let best = Infinity;
        for (let k = 0; k + 1 < line.length; k++) {
          const [ax, az] = line[k];
          const [bx, bz] = line[k + 1];
          const vx = bx - ax;
          const vz = bz - az;
          const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
          best = Math.min(best, Math.hypot(x - ax - t * vx, z - az - t * vz));
        }
        return best;
      };
      for (let k = 0; k < nx * nz; k++) {
        if (hv[k] < -0.3 && nearCreek(pos[k * 3], pos[k * 3 + 2]) > 30) {
          arrive[k] = 0;
          q[tail++] = k;
        }
      }
      let most = 1;
      while (head < tail) {
        const k = q[head++];
        const i = k % nx;
        const go = (m: number) => {
          if (arrive[m] >= 0 || !(wet[m] || hv[m] < -0.3)) return;
          // The channel fills faster than the streets flood.
          arrive[m] = arrive[k] + (hv[m] < -0.3 ? 0.35 : 1);
          most = Math.max(most, arrive[m]);
          q[tail++] = m;
        };
        if (i > 0) go(k - 1);
        if (i < nx - 1) go(k + 1);
        if (k >= nx) go(k - nx);
        if (k < nx * (nz - 1)) go(k + nx);
      }
      for (let k = 0; k < nx * nz; k++) arrive[k] = arrive[k] < 0 ? 0 : arrive[k] / most;
    }
    const on = new Uint8Array(nx * nz);
    // Section 45.9: the colours as drawn when still, so the moving foam can be laid over them and taken off again
    const baseCol = colr.slice();
    const vertexAt = (x: number, z: number) => Math.min(nz - 1, Math.max(0, Math.round(z / (st * PZ)))) * nx + Math.min(nx - 1, Math.max(0, Math.round(x / (st * PX))));
    // the homes this flood reaches, each with the grid point of its wettest corner
    const homes: { fp: ReturnType<typeof footprintOf>; k: number }[] = [];
    this.data.buildings.forEach((b) => {
      const fp = footprintOf(b);
      let best = -1;
      let bd = 0.05;
      for (const [ox, oz] of [[0, 0], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
        const c = Math.cos(fp.rot);
        const sn = Math.sin(fp.rot);
        const x = fp.x + ox * fp.w * c + oz * fp.d * sn;
        const z = fp.z - ox * fp.w * sn + oz * fp.d * c;
        const k = vertexAt(x, z);
        if (dv[k] > bd) {
          bd = dv[k];
          best = k;
        }
      }
      if (best >= 0) homes.push({ fp, k: best });
    });
    const hw = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#3f8fbf", transparent: true, opacity: 0.62, roughness: 0.25, depthWrite: false }), Math.max(1, homes.length));
    hw.count = homes.length;
    hw.castShadow = false;
    hw.frustumCulled = false;
    this.homeWater = hw;
    this.scene.add(hw);
    const hm = new THREE.Matrix4();
    const hq = new THREE.Quaternion();
    const hp = new THREE.Vector3();
    const hs = new THREE.Vector3();
    const yAxis = new THREE.Vector3(0, 1, 0);
    // where the flood reaches each built khazan's gate: the earliest wet point near it
    const gates = [...this.khazanFill.values()].map((kf) => {
      let a = Infinity;
      const [gx, gz] = kf.gate;
      const R = 26;
      for (let z = gz - R; z <= gz + R; z += st * PZ)
        for (let x = gx - R; x <= gx + R; x += st * PX) {
          const k = vertexAt(x, z);
          if (wet[k] && Math.hypot(x - gx, z - gz) <= R) a = Math.min(a, arrive[k]);
        }
      return { kf, at: a }; // Infinity: the water never reaches this gate, the field stays as it is
    });
    const foamCol = new THREE.Color("#f4fbfd");
    const level = (r: number) => {
      // r from 0 to 1: the front reaches arrival r * 1.2; a point fills over the next 0.2 after the front reaches it.
      for (let k = 0; k < nx * nz; k++) {
        const f = !wet[k] ? 0 : r >= 1 ? 1 : Math.max(0, Math.min(1, (r * 1.2 - arrive[k]) / 0.2));
        on[k] = f > 0 ? 1 : 0;
        lev[k] = f > 0 ? hv[k] + dv[k] * f : NaN;
      }
      // a dry vertex takes the level of its wet neighbours, so the surface meets the ground in a clean shoreline
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          if (on[k]) continue;
          let s = 0;
          let n = 0;
          if (i > 0 && on[k - 1]) { s += lev[k - 1]; n++; }
          if (i < nx - 1 && on[k + 1]) { s += lev[k + 1]; n++; }
          if (j > 0 && on[k - nx]) { s += lev[k - nx]; n++; }
          if (j < nz - 1 && on[k + nx]) { s += lev[k + nx]; n++; }
          lev[k] = n ? s / n - 0.05 : Math.min(hv[k], 0) - 3;
        }
      for (let k = 0; k < nx * nz; k++) pos[k * 3 + 1] = lev[k] * EX + 0.12;
      // Section 45.7: positions only, each frame; the normals stay up (the ripple's normal map gives the surface)
      fg.attributes.position.needsUpdate = true;
      // Section 45.9: a foam front where the water is arriving (it runs up the creek from the mouth, then over the
      // streets), and a foamy edge wherever the water meets dry ground while it spreads; plain water once it is up
      const front = r * 1.2;
      for (let k = 0; k < nx * nz; k++) {
        let f = 0;
        if (r < 1 && wet[k]) {
          const g = front - arrive[k];
          if (g >= 0 && g < 0.07) f = 1 - g / 0.07;
          if (on[k] && f < 0.85) {
            const i = k % nx;
            if ((i > 0 && !on[k - 1]) || (i < nx - 1 && !on[k + 1]) || (k >= nx && !on[k - nx]) || (k < nx * (nz - 1) && !on[k + nx])) f = 0.85;
          }
        }
        const b = k * 3;
        colr[b] = baseCol[b] + (foamCol.r - baseCol[b]) * f;
        colr[b + 1] = baseCol[b + 1] + (foamCol.g - baseCol[b + 1]) * f;
        colr[b + 2] = baseCol[b + 2] + (foamCol.b - baseCol[b + 2]) * f;
      }
      fg.attributes.color.needsUpdate = true;
      // the water rising up the walls of the homes it reaches, as deep as the flood there
      homes.forEach((h, i) => {
        const d = on[h.k] && Number.isFinite(lev[h.k]) ? Math.max(0, lev[h.k] - hv[h.k]) * EX : 0;
        const y = Math.max(hv[h.k], 0) * EX;
        hq.setFromAxisAngle(yAxis, h.fp.rot);
        hw.setMatrixAt(i, hm.compose(hp.set(h.fp.x, y, h.fp.z), hq, hs.set(h.fp.w + 1.4, Math.max(0.001, d + 0.15 * (d > 0 ? 1 : 0)), h.fp.d + 1.4)));
      });
      hw.instanceMatrix.needsUpdate = true;
      // the khazans: once the water reaches a gate, it pours in over the bund and the field fills (never empties in
      // the drain: a khazan keeps what it stored)
      for (const g of gates) {
        const f = Math.max(g.kf.fill, Math.min(1, Math.max(0, (front - g.at) / 0.45)));
        const rising = f > g.kf.fill;
        g.kf.fill = f;
        g.kf.pond.position.y = 0.3 + 0.9 * f;
        (g.kf.pond.material as THREE.MeshPhysicalMaterial).color.lerpColors(KHAZAN_EMPTY, KHAZAN_FULL, Math.min(1, f * 1.6));
        g.kf.pours.forEach((p) => (p.visible = rising || (r < 1 && f > 0 && f < 1)));
      }
      this.dirty = true;
    };
    level(rise);
    (mesh.userData as { level: (r: number) => void }).level = level;
  }

  /** Section 45.9: a falling sheet of water, from the bund's top (y 2.6) down into the field, 3 m wide. Shared. */
  private pourGeometry(): THREE.BufferGeometry {
    if (!this.pourGeo) {
      const g = new THREE.PlaneGeometry(5.2, 3.6, 1, 6);
      const p = g.attributes.position;
      // bend it: over the lip, then down the inner face into the field
      for (let i = 0; i < p.count; i++) {
        const v = (p.getY(i) + 1.8) / 3.6; // 0 at the bottom, 1 at the lip
        p.setXYZ(i, p.getX(i), 0.4 + v * 2.9, (1 - v) * (1 - v) * 3.6 - 0.6);
      }
      g.computeVertexNormals();
      this.pourGeo = g;
    }
    return this.pourGeo;
  }

  private pourMaterial(): THREE.MeshBasicMaterial {
    if (!this.pourMat) {
      const c = document.createElement("canvas");
      c.width = 32;
      c.height = 128;
      const g = c.getContext("2d")!;
      g.fillStyle = "#a9dcef";
      g.fillRect(0, 0, 32, 128);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = `rgba(250,253,255,${0.5 + (i % 3) * 0.2})`;
        g.fillRect((i * 13) % 32, (i * 37) % 128, 2 + (i % 3), 14 + (i % 5) * 6);
      }
      this.pourTex = new THREE.CanvasTexture(c);
      this.pourTex.wrapS = this.pourTex.wrapT = THREE.RepeatWrapping;
      this.pourTex.colorSpace = THREE.SRGBColorSpace;
      this.pourMat = new THREE.MeshBasicMaterial({ map: this.pourTex, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false });
    }
    return this.pourMat;
  }

  /** Raises the flood already set from nothing to its full depth over `ms`; resolves when it is up. */
  riseFlood(ms = 3000): Promise<void> {
    const mesh = this.floodMesh;
    if (!mesh) return Promise.resolve();
    const level = (mesh.userData as { level: (r: number) => void }).level;
    const start = performance.now();
    return new Promise((resolve) => {
      let last = -1;
      this.animations.push((now) => {
        const k = Math.min(1, Math.max(0, (now - start) / ms));
        const r = k < 1 ? k * k * (3 - 2 * k) : 1;
        if (Math.abs(r - last) > 0.002 || k >= 1) {
          last = r;
          level(Math.max(0.02, r));
        }
        if (k >= 1) resolve();
        return k < 1;
      });
    });
  }

  /**
   * Section 43.10: lets the flood go back down over `ms`: the streets drain first, the creek last (the rise run
   * backwards), then clears it. Resolves when the water is gone.
   */
  drainFlood(ms = 1500): Promise<void> {
    const mesh = this.floodMesh;
    if (!mesh) return Promise.resolve();
    const level = (mesh.userData as { level: (r: number) => void }).level;
    this.setVenueWater(null);
    const start = performance.now();
    return new Promise((resolve) => {
      let last = 2;
      this.animations.push((now) => {
        const k = Math.min(1, Math.max(0, (now - start) / ms));
        const r = 1 - k * k * (3 - 2 * k);
        if (this.floodMesh !== mesh) {
          resolve();
          return false;
        }
        if (Math.abs(r - last) > 0.002 || k >= 1) {
          last = r;
          level(Math.min(0.999, r));
        }
        if (k >= 1) {
          this.setFlood(null);
          resolve();
        }
        return k < 1;
      });
    });
  }

  /** The current view as a picture (for the "With nothing built" pictures), at a small size. */
  snapshot(width = 640): string {
    this.renderer.render(this.scene, this.camera);
    const src = this.renderer.domElement;
    const c = document.createElement("canvas");
    c.width = width;
    c.height = Math.round((width * src.height) / src.width);
    c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
    this.dirty = true;
    return c.toDataURL("image/jpeg", 0.82);
  }

  /** Moves the camera to a named view: the game view, or close to the Festa for the last cards. */
  view(name: "game" | "fest" | "creek", ms = 0): void {
    // Section 45.7: with ms, the camera glides there: the instant pose is worked out, then glided to
    if (ms > 0) {
      const t0 = this.controls.target.clone();
      const p0 = this.camera.position.clone();
      this.stopGlide();
      this.view(name, 0);
      const t1 = this.controls.target.clone();
      const p1 = this.camera.position.clone();
      this.controls.target.copy(t0);
      this.camera.position.copy(p0);
      this.controls.update();
      void this.glidePose(t1, p1, ms);
      return;
    }
    this.stopGlide();
    const C = this.data.fest.centre;
    if (name === "game") {
      // Section 44.1: the playable creek stretch, the Festa and the khazan field together. Aim at the middle of the
      // playable tiles, then come as close as keeps every one of them on screen, clear of the HUD and Maya.
      const pts = this.playable.map((i) => this.data.tiles[i]);
      const tx = (Math.min(...pts.map((p) => p[0])) + Math.max(...pts.map((p) => p[0]))) / 2;
      const tz = (Math.min(...pts.map((p) => p[1])) + Math.max(...pts.map((p) => p[1]))) / 2;
      this.controls.target.set(tx, 0, tz);
      const v = new THREE.Vector3();
      let dist = GAME_DISTANCE;
      for (let d = 360; d <= MAX_DISTANCE; d += 15) {
        this.camera.position.set(tx + GAME_DIR.x * d, GAME_DIR.y * d, tz + GAME_DIR.z * d);
        this.camera.lookAt(tx, 0, tz);
        this.camera.updateMatrixWorld();
        const fits = pts.every((p) => {
          v.set(p[0], 0, p[1]).project(this.camera);
          return Math.abs(v.x) < 0.78 && v.y > -0.62 && v.y < 0.72;
        });
        dist = d;
        if (fits) break;
      }
      this.camera.position.set(tx + GAME_DIR.x * dist, GAME_DIR.y * dist, tz + GAME_DIR.z * dist);
    } else if (name === "creek") {
      this.camera.position.set(C[0] - 230, 250, C[1] + 360);
      this.controls.target.set(C[0] + 30, 0, C[1] - 70);
    } else {
      this.camera.position.set(C[0] - 150, 70, C[1] + 70);
      this.controls.target.set(C[0] + 8, 0, C[1] - 4);
    }
    this.controls.update();
    this.keepOnBoard();
    this.dirty = true;
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.abort.abort();
    this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
