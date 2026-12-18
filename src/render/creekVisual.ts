import * as THREE from "three";
import { axialToWorld } from "@core/hex";
import { WATER_Y } from "./waterSurface";

/**
 * Section 48.4: St Inez creek on the board (owner decision of 17 December 2026, screens 10 to 15).
 *
 * Choked: murky brown water, silt banks, bottles and bags, a slow flow. Clean: teal water with ripples and flow
 * streaks toward the Mandovi. `setProgress(p)` draws the Dredge and clean moment (0 choked, 1 clean): the clean water
 * runs up the creek from its mouth behind the dredger, the silt drops away, the plastic lifts into the trash boat.
 * Its look only: the rule is core/creek.ts. Nothing here is clickable (raycast off).
 *
 * Section 50.1 (owner decision of 18 December 2026): the creek is one element. Its water is one unbroken channel, a
 * ribbon along a smooth curve through the bed tiles from the Campal mouth to the Taleigao end, at the level of its
 * banks (the bed tiles are drawn as ground, `TerrainMeshManager.setChannelTiles`), with no hex edges, rims or gaps.
 * The choked and clean looks show along the whole channel. One soft sky blue outline (`CREEK_OUTLINE`, option C's
 * creek colour) goes round the whole channel, brighter as a whole while the pointer is over it (`setHovered`) and
 * gently pulsing while an objective asks for the dredge (`setPulse`); `contains` is the channel's click area. The
 * outline is shown only while the creek is choked (`setOutlineVisible`).
 */

const CHOKED = new THREE.Color("#57553f");
const CLEAN = new THREE.Color("#2a9d9a");
const SILT = new THREE.Color("#7a6646");
const TRASH = ["#e8eef2", "#5aa9e6", "#f2c14e", "#e4572e", "#7bc96f", "#f4f1de"].map((c) => new THREE.Color(c));
const TRASH_PER_TILE = 12;
/** Section 49.5: the overflow's colour (muddy brown) and the plastic it carries onto each bank tile. */
const OVERFLOW = new THREE.Color("#7a5f3e");
const CREST = new THREE.Color("#e9f2ec");
const BANK_TRASH = 5;
const SILT_PER_TILE = 3;
const STREAKS_PER_TILE = 2;
const HEX_RADIUS = 1.0;
/** Section 50.1: option C's creek colour (render/buildableOverlay.ts `FAMILY_COLORS.sky`), the channel's one outline. */
export const CREEK_OUTLINE = "#8fd3ff";
/** Half the channel's width (world units; a tile is 1.73 across its flats). */
const HALF_WIDTH = 0.5;
/** The wet bank under the water's edge, a little wider, so the edge is soft. */
const BANK_HALF_WIDTH = 0.6;
/** The outline: from this far from the middle of the channel to `OUTLINE_OUTER`. */
const OUTLINE_INNER = 0.64;
const OUTLINE_OUTER = 0.72;
/** The click area: the channel and its outline, a hair wider. */
const HIT_HALF_WIDTH = OUTLINE_OUTER + 0.08;
/** Samples of the curve between two bed tiles. */
const STEPS = 12;
/** The water's height over the banks' ground. */
const WATER_LIFT = 0.012;
const CALM_OUTLINE_OPACITY = 0.6;

function noRaycast(o: THREE.Object3D): void {
  o.raycast = () => {};
}

/** A small seeded random, so the plastic lies the same way every load. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class CreekVisual {
  readonly group = new THREE.Group();
  private readonly points: { x: number; z: number }[];
  /**
   * Section 50.1: the channel's middle line, sampled: `u` is the position in bed tiles (0 the mouth tile, n - 1 the
   * Taleigao end; below 0 the short run out into the Mandovi), `y` the water's rest height there, (`dx`, `dz`) the
   * unit direction toward the mouth.
   */
  private readonly path: { x: number; z: number; y: number; u: number; dx: number; dz: number; beyond: number }[] = [];
  /** The mouth tile's edge, from its centre along the way out into the Mandovi. */
  private mouthEdge = 0.866;
  /** The first path sample inside the mouth tile: the creek, for its outline and its click area, starts there. */
  private get bodyStart(): number {
    return Math.max(0, this.path.findIndex((s) => s.u >= 0 || s.beyond <= this.mouthEdge - OUTLINE_OUTER + OUTLINE_INNER));
  }
  private readonly water: THREE.Mesh;
  private readonly waterGeo: THREE.BufferGeometry;
  private readonly outline: THREE.Mesh;
  private readonly outlineMat: THREE.MeshBasicMaterial;
  private outlineShown = true;
  private hovered = false;
  private pulsing = false;
  private readonly trash: THREE.InstancedMesh;
  private readonly trashBase: { u: number; side: number; tile: number; spin: number; lift: number }[] = [];
  private readonly silt: THREE.InstancedMesh;
  private readonly siltBase: { u: number; side: number; tile: number; s: number }[] = [];
  private readonly streaks: THREE.InstancedMesh;
  private readonly streakBase: { u: number; off: number; side: number }[] = [];
  readonly dredger = new THREE.Group();
  readonly boat = new THREE.Group();
  private readonly arm: THREE.Group;
  private progress = 0;
  private reduced = false;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private plasticTaken = 0;
  /** Section 49.5: the storm's wave up the creek: per bed tile, how high its water stands (0 to 1); null outside a storm. */
  private swell: number[] | null = null;
  private front = -1;
  private surgeClean = false;
  /** Section 49.5: the brown overflow on the creek side banks (choked), one hex a bank tile, with plastic on it. */
  private readonly banks: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; x: number; z: number; y: number }[] = [];
  private bankTrash: THREE.InstancedMesh | null = null;
  private readonly bankTrashBase: { bank: number; dx: number; dz: number; spin: number }[] = [];

  /**
   * `tiles` mouth first (core/creek.ts `order`). `bankY` is the banks' ground (the channel's water sits on it);
   * `mouthOut` a point in the Mandovi off the mouth, where the channel runs out into the river.
   */
  constructor(tiles: readonly { q: number; r: number }[], options: { bankY?: number; mouthOut?: { x: number; z: number } } = {}) {
    this.group.name = "st-inez-creek";
    this.points = tiles.map((t) => axialToWorld(t, HEX_RADIUS));
    const n = this.points.length;
    const bankY = (options.bankY ?? WATER_Y) + WATER_LIFT;
    // Section 50.1: the middle line, a smooth curve through the bed tiles, led out from the mouth into the Mandovi.
    const p0 = this.points[0];
    const fallback = { x: p0.x + (p0.x - this.points[1].x), z: p0.z + (p0.z - this.points[1].z) };
    const outDir = (() => {
      const o = options.mouthOut ?? fallback;
      const len = Math.hypot(o.x - p0.x, o.z - p0.z) || 1;
      return { x: (o.x - p0.x) / len, z: (o.z - p0.z) / len };
    })();
    const out = { x: p0.x + outDir.x * 1.5, z: p0.z + outDir.z * 1.5 };
    // The mouth tile's edge along the way out (a pointy top hex: its edges face the six neighbours).
    const inradius = (Math.sqrt(3) / 2) * HEX_RADIUS;
    let facing = 0;
    for (let k = 0; k < 6; k++) facing = Math.max(facing, outDir.x * Math.cos((k * Math.PI) / 3) + outDir.z * Math.sin((k * Math.PI) / 3));
    this.mouthEdge = inradius / (facing || 1);
    const controls = [out, ...this.points].map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(controls, false, "centripetal");
    const segments = controls.length - 1;
    for (let j = 0; j < segments; j++) {
      for (let k = 0; k < STEPS || (j === segments - 1 && k === STEPS); k++) {
        const t = (j + k / STEPS) / segments;
        const at = curve.getPoint(t);
        const u = j - 1 + k / STEPS;
        // Out past the mouth tile's edge the water steps down to the Mandovi's own level.
        const beyond = u < 0 ? Math.hypot(at.x - p0.x, at.z - p0.z) : 0;
        const y = beyond <= this.mouthEdge ? bankY : bankY + (WATER_Y + 0.006 - bankY) * Math.min(1, (beyond - this.mouthEdge) / 0.35);
        this.path.push({ x: at.x, z: at.z, y, u, dx: 0, dz: 0, beyond });
      }
    }
    this.path.forEach((s, i) => {
      const a = this.path[Math.max(0, i - 1)];
      const b = this.path[Math.min(this.path.length - 1, i + 1)];
      const dx = a.x - b.x;
      const dz = a.z - b.z;
      const len = Math.hypot(dx, dz) || 1;
      s.dx = dx / len;
      s.dz = dz / len;
    });
    // The wet bank: a darker band just under the water's edge.
    const bank = new THREE.Mesh(this.ribbon(-BANK_HALF_WIDTH, BANK_HALF_WIDTH, -0.004), new THREE.MeshStandardMaterial({ color: SILT.clone().multiplyScalar(0.8), roughness: 0.95, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    bank.receiveShadow = true;
    bank.renderOrder = 1.9;
    noRaycast(bank);
    this.group.add(bank);
    // The water: one ribbon, its colour per vertex (the clean front runs along it).
    this.waterGeo = this.ribbon(-HALF_WIDTH, HALF_WIDTH, 0);
    this.waterGeo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(this.path.length * 2 * 3), 3));
    this.water = new THREE.Mesh(this.waterGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide }));
    this.water.receiveShadow = true;
    this.water.renderOrder = 2;
    noRaycast(this.water);
    this.group.add(this.water);
    // The one outline round the whole channel, the ends rounded.
    this.outlineMat = new THREE.MeshBasicMaterial({ color: CREEK_OUTLINE, transparent: true, opacity: CALM_OUTLINE_OPACITY, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    this.outline = new THREE.Mesh(this.outlineGeometry(), this.outlineMat);
    this.outline.renderOrder = 3.1;
    this.outline.name = "st-inez-creek-outline";
    noRaycast(this.outline);
    this.group.add(this.outline);
    const r = rng(48_4);
    // Silt banks: low brown mounds along the edges.
    const siltGeo = new THREE.SphereGeometry(0.22, 10, 6);
    siltGeo.scale(1.4, 0.18, 0.8);
    this.silt = new THREE.InstancedMesh(siltGeo, new THREE.MeshStandardMaterial({ color: SILT, roughness: 0.95 }), n * SILT_PER_TILE);
    for (let tile = 0; tile < n; tile++) {
      for (let i = 0; i < SILT_PER_TILE; i++) {
        const u = Math.min(n - 1, tile + r());
        this.siltBase.push({ u, side: (r() < 0.5 ? -1 : 1) * HALF_WIDTH * (0.75 + r() * 0.2), tile, s: 0.55 + r() * 0.45 });
      }
    }
    // Bottles and bags: small bright pieces floating.
    const trashGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.13, 6);
    trashGeo.rotateZ(Math.PI / 2);
    this.trash = new THREE.InstancedMesh(trashGeo, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 }), n * TRASH_PER_TILE);
    for (let tile = 0; tile < n; tile++) {
      for (let i = 0; i < TRASH_PER_TILE; i++) {
        const u = Math.min(n - 1, tile - 0.5 + r());
        this.trashBase.push({ u: Math.max(-0.3, u), side: (r() * 2 - 1) * HALF_WIDTH * 0.8, tile, spin: r() * Math.PI * 2, lift: r() });
        this.trash.setColorAt(this.trashBase.length - 1, TRASH[Math.floor(r() * TRASH.length)]);
      }
    }
    // Flow streaks toward the Mandovi (clean water only).
    const streakGeo = new THREE.PlaneGeometry(0.42, 0.045);
    streakGeo.rotateX(-Math.PI / 2);
    this.streaks = new THREE.InstancedMesh(streakGeo, new THREE.MeshBasicMaterial({ color: "#e9fbff", transparent: true, opacity: 0.7, depthWrite: false }), n * STREAKS_PER_TILE);
    this.streaks.renderOrder = 3;
    for (let tile = 0; tile < n; tile++) {
      for (let i = 0; i < STREAKS_PER_TILE; i++) this.streakBase.push({ u: tile, off: r(), side: (r() - 0.5) * HALF_WIDTH * 1.2 });
    }
    for (const m of [this.silt, this.trash, this.streaks]) {
      noRaycast(m);
      m.frustumCulled = false;
      this.group.add(m);
    }
    this.silt.receiveShadow = true;
    this.trash.castShadow = false;
    // The dredger: a yellow barge with a cab and a scoop arm. The trash boat: a small wooden hull.
    const yellow = new THREE.MeshStandardMaterial({ color: "#f2c230", roughness: 0.6 });
    const dark = new THREE.MeshStandardMaterial({ color: "#3a3f47", roughness: 0.7 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.32), yellow);
    hull.position.y = 0.05;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.18), yellow);
    cab.position.set(-0.12, 0.17, 0);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.14), dark);
    pane.position.set(-0.035, 0.19, 0);
    this.arm = new THREE.Group();
    this.arm.position.set(0.06, 0.14, 0);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.035), dark);
    boom.position.x = 0.18;
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.09), dark);
    scoop.position.set(0.36, -0.04, 0);
    this.arm.add(boom, scoop);
    this.dredger.add(hull, cab, pane, this.arm);
    const wood = new THREE.MeshStandardMaterial({ color: "#8a5a35", roughness: 0.8 });
    const boatHull = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.18), wood);
    boatHull.position.y = 0.035;
    const load = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.12), new THREE.MeshStandardMaterial({ color: "#e8eef2", roughness: 0.5 }));
    load.position.y = 0.09;
    load.name = "load";
    this.boat.add(boatHull, load);
    for (const g of [this.dredger, this.boat]) {
      g.traverse((o) => {
        noRaycast(o);
        o.castShadow = true;
      });
      g.visible = false;
      this.group.add(g);
    }
    this.setProgress(0);
  }

  /** How many pieces of plastic have been taken out so far (the counter during the moment). */
  get plasticOut(): number {
    return this.plasticTaken;
  }

  get plasticTotal(): number {
    return this.trashBase.length;
  }

  setReducedMotion(reduced: boolean): void {
    this.reduced = reduced;
  }

  /** 0 choked, 1 clean; in between, the Dredge and clean moment. */
  setProgress(p: number): void {
    const next = Math.max(0, Math.min(1, p));
    if (next === this.progress && this.drawn) return;
    this.progress = next;
    this.drawn = true;
    this.draw(performance.now());
  }
  private drawn = false;

  /**
   * Section 49.5: the creek side bank tiles (core/creek.ts `creekBankTiles`), for the storm's overflow: a hex of brown
   * water a tile, at the tile's ground (`heightAt`), hidden until a storm fills it.
   */
  setBanks(tiles: readonly { q: number; r: number }[], heightAt: (c: { q: number; r: number }) => number): void {
    if (this.banks.length > 0) return;
    const hex = new THREE.CircleGeometry(HEX_RADIUS * 0.96, 6, Math.PI / 6);
    hex.rotateX(-Math.PI / 2);
    for (const t of tiles) {
      const p = axialToWorld(t, HEX_RADIUS);
      const mat = new THREE.MeshStandardMaterial({ color: OVERFLOW.clone(), roughness: 0.5, metalness: 0.05, transparent: true, opacity: 0, depthWrite: false });
      const mesh = new THREE.Mesh(hex, mat);
      const y = heightAt(t);
      mesh.position.set(p.x, y + 0.02, p.z);
      mesh.renderOrder = 3;
      mesh.visible = false;
      noRaycast(mesh);
      this.group.add(mesh);
      this.banks.push({ mesh, mat, x: p.x, z: p.z, y });
    }
    const r = rng(49_5);
    const geo = new THREE.CylinderGeometry(0.035, 0.035, 0.13, 6);
    geo.rotateZ(Math.PI / 2);
    const bankTrash = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 }), Math.max(1, this.banks.length * BANK_TRASH));
    this.bankTrash = bankTrash;
    this.banks.forEach((_b, bank) => {
      for (let i = 0; i < BANK_TRASH; i++) {
        const a = r() * Math.PI * 2;
        const d = Math.sqrt(r()) * 0.7;
        this.bankTrashBase.push({ bank, dx: Math.cos(a) * d, dz: Math.sin(a) * d, spin: r() * Math.PI * 2 });
        bankTrash.setColorAt(this.bankTrashBase.length - 1, TRASH[Math.floor(r() * TRASH.length)]);
      }
    });
    noRaycast(this.bankTrash);
    this.bankTrash.frustumCulled = false;
    this.bankTrash.visible = false;
    this.group.add(this.bankTrash);
  }

  /**
   * Section 49.5: the storm's wave up the creek, set every frame while a storm plays. `front` is how far the wave has
   * climbed, in bed tiles from the mouth; `swell[i]` how high bed tile i stands (0 to 1); `banks[j]` how deep bank tile
   * j's overflow is (0 to 1, the core's depth: only a choked creek has any). Null: the storm is over, all back as was.
   */
  setSurge(surge: { front: number; swell: readonly number[]; banks: readonly number[]; clean: boolean } | null): void {
    this.swell = surge ? [...surge.swell] : null;
    this.front = surge ? surge.front : -1;
    this.surgeClean = surge?.clean ?? false;
    this.banks.forEach((b, j) => {
      const level = surge ? Math.max(0, Math.min(1, surge.banks[j] ?? 0)) : 0;
      b.mesh.visible = level > 0.01;
      b.mat.opacity = Math.min(0.9, level * 1.4);
      b.mesh.position.y = b.y + 0.02 + level * 0.22;
    });
    if (this.bankTrash) {
      this.bankTrash.visible = !!surge && this.banks.some((b) => b.mesh.visible);
      this.bankLevels = surge ? [...surge.banks] : [];
    }
    if (!surge) this.draw(performance.now());
  }
  private bankLevels: number[] = [];

  /** The moment's machines: shown while it plays. */
  setMachinesVisible(visible: boolean): void {
    this.dredger.visible = visible;
    this.boat.visible = visible;
  }

  /**
   * How clean the channel is at position `u` (in bed tiles from the mouth) at the current progress (the clean front
   * runs from the mouth up the creek, 1 s to 4 s).
   */
  private cleanAt(u: number): number {
    const n = this.points.length;
    const front = (this.progress - 0.2) / 0.6 * n;
    return Math.max(0, Math.min(1, front - Math.max(0, u)));
  }

  /** Section 50.1: the middle line at position `u` (bed tiles from the mouth; below 0 out toward the Mandovi). */
  private sample(u: number): { x: number; z: number; y: number; dx: number; dz: number } {
    const path = this.path;
    const f = Math.max(0, Math.min(path.length - 1, (u + 1) * STEPS));
    const i = Math.min(path.length - 2, Math.floor(f));
    const k = f - i;
    const a = path[i];
    const b = path[i + 1];
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, y: a.y + (b.y - a.y) * k, dx: a.dx + (b.dx - a.dx) * k, dz: a.dz + (b.dz - a.dz) * k };
  }

  /** The storm's swell at position `u`, from the per bed tile levels. */
  private swellAt(u: number): number {
    if (!this.swell) return 0;
    const n = this.swell.length;
    if (n === 0) return 0;
    const f = Math.max(0, Math.min(n - 1, u));
    const i = Math.min(n - 1, Math.floor(f));
    const j = Math.min(n - 1, i + 1);
    return this.swell[i] + (this.swell[j] - this.swell[i]) * (f - i);
  }

  /** Where the creek is at `t` (0 mouth, 1 Taleigao end; below 0 out in the Mandovi), with its heading upstream. */
  private along(t: number): { x: number; z: number; y: number; heading: number } {
    const s = this.sample(t * (this.points.length - 1));
    return { x: s.x, z: s.z, y: s.y, heading: Math.atan2(s.dz, -s.dx) };
  }

  /** A band along the middle line, from `left` to `right` of it (world units), `dy` over the water's rest height. */
  private ribbon(left: number, right: number, dy: number): THREE.BufferGeometry {
    const positions: number[] = [];
    const index: number[] = [];
    this.path.forEach((s, i) => {
      // The side direction: the downstream direction turned a quarter.
      const sx = -s.dz;
      const sz = s.dx;
      positions.push(s.x + sx * left, s.y + dy, s.z + sz * left, s.x + sx * right, s.y + dy, s.z + sz * right);
      if (i > 0) {
        const a = (i - 1) * 2;
        index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    // Seen from above whichever way the strip winds.
    const normals = geometry.getAttribute("normal") as THREE.BufferAttribute;
    for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0);
    return geometry;
  }

  /**
   * The outline: a thin band round the channel, the two sides joined by a round cap at each end (the mouth cap where
   * the creek meets the Mandovi, at the mouth tile's edge).
   */
  private outlineGeometry(): THREE.BufferGeometry {
    const body = this.path.slice(this.bodyStart);
    const ring: { x: number; z: number; nx: number; nz: number }[] = [];
    const cap = (s: { x: number; z: number; dx: number; dz: number }, from: number): void => {
      for (let k = 1; k < 8; k++) {
        const a = from + (k / 8) * Math.PI;
        const nx = -s.dz * Math.cos(a) + s.dx * Math.sin(a);
        const nz = s.dx * Math.cos(a) + s.dz * Math.sin(a);
        ring.push({ x: s.x, z: s.z, nx, nz });
      }
    };
    for (const s of body) ring.push({ x: s.x, z: s.z, nx: -s.dz, nz: s.dx });
    // At the Taleigao end, round from the left side over the far end to the right side.
    cap(body[body.length - 1], 0);
    for (let i = body.length - 1; i >= 0; i--) ring.push({ x: body[i].x, z: body[i].z, nx: body[i].dz, nz: -body[i].dx });
    const y = (body[0]?.y ?? WATER_Y) + 0.008;
    const positions: number[] = [];
    const index: number[] = [];
    ring.forEach((p, i) => {
      positions.push(p.x + p.nx * OUTLINE_INNER, y, p.z + p.nz * OUTLINE_INNER, p.x + p.nx * OUTLINE_OUTER, y, p.z + p.nz * OUTLINE_OUTER);
      if (i === ring.length - 1) return;
      const a = i * 2;
      const b = a + 2;
      index.push(a, a + 1, b, a + 1, b + 1, b);
    });
    // At the mouth, a straight bar across the channel at the mouth tile's edge (where the creek meets the Mandovi),
    // inside the tile: nothing of the outline hangs over the river.
    const m = body[0];
    if (m) {
      const at = positions.length / 3;
      const t = OUTLINE_OUTER - OUTLINE_INNER;
      for (const side of [1, -1]) {
        const ox = m.x - m.dz * side * OUTLINE_OUTER;
        const oz = m.z + m.dx * side * OUTLINE_OUTER;
        positions.push(ox, y, oz, ox - m.dx * t, y, oz - m.dz * t);
      }
      index.push(at, at + 1, at + 2, at + 1, at + 3, at + 2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    return geometry;
  }

  /**
   * Section 50.1: the channel's click area. True when the board point (x, z) lies in the creek's channel or on its
   * outline (out to the mouth tile's edge; the run out into the Mandovi is river, not creek).
   */
  contains(x: number, z: number): boolean {
    let best = Infinity;
    const start = this.bodyStart;
    // Out past the mouth's bar is the Mandovi, not the creek.
    const m = this.path[start];
    // (dx, dz) points back toward the mouth.
    if (m && (x - m.x) * m.dx + (z - m.z) * m.dz > 0) return false;
    for (let i = start + 1; i < this.path.length; i++) {
      const a = this.path[i - 1];
      const b = this.path[i];
      const ex = b.x - a.x;
      const ez = b.z - a.z;
      const len2 = ex * ex + ez * ez || 1;
      const k = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / len2));
      best = Math.min(best, Math.hypot(x - (a.x + ex * k), z - (a.z + ez * k)));
    }
    return best <= HIT_HALF_WIDTH;
  }

  /** The water's rest height in the channel (for the click's plane). */
  get waterY(): number {
    return this.path[this.path.length - 1]?.y ?? WATER_Y;
  }

  /** The bed tile (mouth first) nearest a board point. */
  nearestTile(x: number, z: number): number {
    let best = 0;
    let bestD = Infinity;
    this.points.forEach((p, i) => {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  /** Section 50.1: the outline is shown only while the creek can be dredged and nothing covers the board. */
  setOutlineVisible(visible: boolean): void {
    this.outlineShown = visible;
    this.outline.visible = visible;
  }

  /** Section 50.1: the pointer is over the creek: the whole outline brightens. */
  setHovered(hovered: boolean): void {
    this.hovered = hovered;
  }

  /** Section 50.1: an objective asks for the dredge: the outline pulses gently (in place of the per tile pulse). */
  setPulse(pulsing: boolean): void {
    this.pulsing = pulsing;
  }

  get outlineState(): { visible: boolean; hovered: boolean; opacity: number } {
    return { visible: this.outlineShown, hovered: this.hovered, opacity: this.outlineMat.opacity };
  }

  tick(nowMs: number): void {
    this.draw(nowMs);
  }

  private draw(nowMs: number): void {
    const t = this.reduced ? 0 : nowMs / 1000;
    const p = this.progress;
    // The outline: calm, brighter while hovered, a slow pulse while an objective asks for the dredge.
    const pulse = this.pulsing && !this.reduced ? 0.5 + 0.5 * Math.sin(t * 3) : this.pulsing ? 1 : 0;
    this.outlineMat.opacity = this.hovered ? 1 : CALM_OUTLINE_OPACITY + 0.3 * pulse;
    // Water colour along the channel (vertex by vertex), and its height in a storm.
    const colors = this.waterGeo.getAttribute("color") as THREE.BufferAttribute;
    const positions = this.waterGeo.getAttribute("position") as THREE.BufferAttribute;
    const c = new THREE.Color();
    this.path.forEach((s, i) => {
      const clean = this.cleanAt(s.u);
      c.copy(CHOKED).lerp(CLEAN, clean);
      // Section 49.5: the storm's wave climbs from the mouth; its front is a pale crest, and the water stands higher
      // behind it (a choked creek brims, a clean one rises a little and drains back toward the Mandovi).
      const swell = s.u >= 0 ? this.swellAt(s.u) : 0;
      if (this.swell) {
        const crest = Math.exp(-(((this.front - s.u) / 0.7) ** 2));
        c.lerp(CREST, Math.min(0.8, crest * 0.8));
        if (!this.surgeClean) c.lerp(OVERFLOW, swell * 0.5);
      }
      const y = s.y + swell * (this.surgeClean ? 0.04 : 0.1);
      for (const side of [0, 1]) {
        colors.setXYZ(i * 2 + side, c.r, c.g, c.b);
        positions.setY(i * 2 + side, y);
      }
    });
    colors.needsUpdate = true;
    positions.needsUpdate = true;
    // Silt drops away as the dredger passes (1 s to 2 s of the moment, and behind its front).
    this.siltBase.forEach((b, i) => {
      const gone = this.cleanAt(b.u);
      const k = b.s * (1 - gone);
      const s = this.sample(b.u);
      this.v.set(s.x - s.dz * b.side, s.y - 0.01, s.z + s.dx * b.side);
      this.s.set(k, k, k);
      this.q.identity();
      this.m.compose(this.v, this.q, this.s);
      this.silt.setMatrixAt(i, this.m);
    });
    this.silt.instanceMatrix.needsUpdate = true;
    // Plastic: bobs in the choked water; from 2 s to 3 s of the moment it lifts out, tile by tile from the mouth.
    let taken = 0;
    const lift = Math.max(0, Math.min(1, (p - 0.4) / 0.2));
    const n = this.points.length;
    this.trashBase.forEach((b, i) => {
      const due = Math.max(0, Math.min(1, lift * (n + 2) - b.tile - b.lift));
      const gone = p >= 1 ? 1 : due;
      if (gone >= 1) taken++;
      const k = gone >= 1 ? 0 : 1 - gone * 0.6;
      const bob = Math.sin(t * 1.3 + b.spin * 3) * 0.008;
      const s = this.sample(b.u + Math.sin(t * 0.12 + b.spin) * 0.02);
      const swell = this.swellAt(b.u) * (this.surgeClean ? 0.04 : 0.1);
      this.v.set(s.x - s.dz * b.side, s.y + 0.014 + swell + bob + gone * 0.35, s.z + s.dx * b.side);
      this.e.set(0, b.spin + t * 0.05, Math.sin(t + b.spin) * 0.15);
      this.q.setFromEuler(this.e);
      this.s.set(k, k, k);
      this.m.compose(this.v, this.q, this.s);
      this.trash.setMatrixAt(i, this.m);
    });
    this.trash.instanceMatrix.needsUpdate = true;
    this.plasticTaken = taken;
    // Section 49.5: the plastic the overflow carries onto the banks, floating on the brown water.
    if (this.bankTrash?.visible) {
      this.bankTrashBase.forEach((b, i) => {
        const bank = this.banks[b.bank];
        const level = Math.max(0, Math.min(1, this.bankLevels[b.bank] ?? 0));
        const k = level > 0.05 ? 1 : 0;
        this.v.set(bank.x + b.dx + Math.sin(t * 0.4 + b.spin) * 0.05, bank.y + 0.04 + level * 0.22 + Math.sin(t * 1.3 + b.spin * 3) * 0.008, bank.z + b.dz);
        this.e.set(0, b.spin + t * 0.1, 0);
        this.q.setFromEuler(this.e);
        this.s.set(k, k, k);
        this.m.compose(this.v, this.q, this.s);
        this.bankTrash!.setMatrixAt(i, this.m);
      });
      this.bankTrash.instanceMatrix.needsUpdate = true;
    }
    // Flow streaks on clean water, sliding toward the mouth: slow when just cleaned, faster once flowing (3 s to 4 s).
    const speed = 0.25 + 0.45 * Math.max(0, Math.min(1, (p - 0.6) / 0.2));
    this.streakBase.forEach((b, i) => {
      const phase = (b.off + t * speed) % 1;
      // Downstream is toward lower u: the streak slides from u + 0.4 to u - 0.4 over its life.
      const u = b.u + (0.5 - phase) * 0.8;
      const clean = this.cleanAt(u);
      const s = this.sample(u);
      this.v.set(s.x - s.dz * b.side, s.y + 0.006, s.z + s.dx * b.side);
      this.e.set(0, Math.atan2(-s.dz, s.dx), 0);
      this.q.setFromEuler(this.e);
      const k = (u < 0 ? 0 : clean) * Math.sin(phase * Math.PI);
      this.s.set(k, 1, k);
      this.m.compose(this.v, this.q, this.s);
      this.streaks.setMatrixAt(i, this.m);
    });
    this.streaks.instanceMatrix.needsUpdate = true;
    // The machines: come in from the Mandovi to the mouth (0 to 1 s), then the dredger works up the channel to the
    // Taleigao end (1 s to 4 s), the trash boat behind it.
    if (this.dredger.visible) {
      const arrive = Math.min(1, p / 0.2);
      const travel = Math.max(0, Math.min(1, (p - 0.2) / 0.6));
      const span = n - 1;
      const where = this.along(p < 0.2 ? -(1 - arrive) / span : travel);
      this.dredger.position.set(where.x, where.y - WATER_LIFT, where.z);
      this.dredger.rotation.y = where.heading;
      this.arm.rotation.z = -0.35 + Math.sin(t * 5) * 0.25;
      const behind = this.along(p < 0.4 ? -(1 - arrive) / span - 0.4 / span : Math.max(-0.4 / span, (p - 0.35) / 0.6 - 0.4 / span));
      this.boat.position.set(behind.x, behind.y - WATER_LIFT, behind.z);
      this.boat.rotation.y = behind.heading;
      const load = this.boat.getObjectByName("load");
      if (load) load.scale.set(1, Math.max(0.2, lift * 2), 1);
    }
  }

  /** The creek's tile centres (world x, z), mouth first: for the camera and the birds. */
  get centres(): readonly { x: number; z: number }[] {
    return this.points;
  }

  dispose(): void {
    this.group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.group.removeFromParent();
  }
}
