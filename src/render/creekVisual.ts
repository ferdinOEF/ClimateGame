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
  /** For each tile, the direction toward the mouth (unit x, z). */
  private readonly down: { x: number; z: number }[];
  private readonly water: THREE.Mesh[] = [];
  private readonly waterMat: THREE.MeshStandardMaterial[] = [];
  private readonly trash: THREE.InstancedMesh;
  private readonly trashBase: { x: number; z: number; tile: number; spin: number; lift: number }[] = [];
  private readonly silt: THREE.InstancedMesh;
  private readonly siltBase: { x: number; z: number; tile: number; s: number }[] = [];
  private readonly streaks: THREE.InstancedMesh;
  private readonly streakBase: { tile: number; off: number; side: number }[] = [];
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

  /** `tiles` mouth first (core/creek.ts `order`). */
  constructor(tiles: readonly { q: number; r: number }[]) {
    this.group.name = "st-inez-creek";
    this.points = tiles.map((t) => axialToWorld(t, HEX_RADIUS));
    this.down = this.points.map((p, i) => {
      const to = i === 0 ? { x: p.x + (p.x - this.points[1].x), z: p.z + (p.z - this.points[1].z) } : this.points[i - 1];
      const dx = to.x - p.x;
      const dz = to.z - p.z;
      const len = Math.hypot(dx, dz) || 1;
      return { x: dx / len, z: dz / len };
    });
    // The water: one flat hex a tile, just over the board's water surface.
    const hex = new THREE.CircleGeometry(HEX_RADIUS * 1.003, 6, Math.PI / 6);
    hex.rotateX(-Math.PI / 2);
    for (const p of this.points) {
      const mat = new THREE.MeshStandardMaterial({ color: CHOKED.clone(), roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.92, depthWrite: false });
      const mesh = new THREE.Mesh(hex, mat);
      mesh.position.set(p.x, WATER_Y + 0.006, p.z);
      mesh.receiveShadow = true;
      mesh.renderOrder = 2;
      noRaycast(mesh);
      this.water.push(mesh);
      this.waterMat.push(mat);
      this.group.add(mesh);
    }
    const r = rng(48_4);
    // Silt banks: low brown mounds along the edges.
    const siltGeo = new THREE.SphereGeometry(0.22, 10, 6);
    siltGeo.scale(1.4, 0.18, 0.8);
    this.silt = new THREE.InstancedMesh(siltGeo, new THREE.MeshStandardMaterial({ color: SILT, roughness: 0.95 }), this.points.length * SILT_PER_TILE);
    this.points.forEach((p, tile) => {
      for (let i = 0; i < SILT_PER_TILE; i++) {
        const a = r() * Math.PI * 2;
        const d = 0.35 + r() * 0.45;
        this.siltBase.push({ x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, tile, s: 0.7 + r() * 0.6 });
      }
    });
    // Bottles and bags: small bright pieces floating.
    const trashGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.13, 6);
    trashGeo.rotateZ(Math.PI / 2);
    this.trash = new THREE.InstancedMesh(trashGeo, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 }), this.points.length * TRASH_PER_TILE);
    this.points.forEach((p, tile) => {
      for (let i = 0; i < TRASH_PER_TILE; i++) {
        const a = r() * Math.PI * 2;
        const d = Math.sqrt(r()) * 0.75;
        this.trashBase.push({ x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, tile, spin: r() * Math.PI * 2, lift: r() });
        this.trash.setColorAt(this.trashBase.length - 1, TRASH[Math.floor(r() * TRASH.length)]);
      }
    });
    // Flow streaks toward the Mandovi (clean water only).
    const streakGeo = new THREE.PlaneGeometry(0.42, 0.045);
    streakGeo.rotateX(-Math.PI / 2);
    this.streaks = new THREE.InstancedMesh(streakGeo, new THREE.MeshBasicMaterial({ color: "#e9fbff", transparent: true, opacity: 0.7, depthWrite: false }), this.points.length * STREAKS_PER_TILE);
    this.streaks.renderOrder = 3;
    this.points.forEach((_p, tile) => {
      for (let i = 0; i < STREAKS_PER_TILE; i++) this.streakBase.push({ tile, off: r(), side: (r() - 0.5) * 0.9 });
    });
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

  /** How clean tile `i` is at the current progress (the clean front runs from the mouth up the creek, 1 s to 4 s). */
  private cleanAt(i: number): number {
    const n = this.points.length;
    const front = (this.progress - 0.2) / 0.6 * n;
    return Math.max(0, Math.min(1, front - i));
  }

  /** Where the creek is at `t` (0 mouth, 1 Taleigao end), with its heading. */
  private along(t: number): { x: number; z: number; heading: number } {
    const n = this.points.length;
    const f = Math.max(0, Math.min(n - 1, t * (n - 1)));
    const i = Math.min(n - 2, Math.floor(f));
    const k = f - i;
    const a = this.points[i];
    const b = this.points[i + 1];
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, heading: Math.atan2(-(b.z - a.z), b.x - a.x) };
  }

  tick(nowMs: number): void {
    this.draw(nowMs);
  }

  private draw(nowMs: number): void {
    const t = this.reduced ? 0 : nowMs / 1000;
    const p = this.progress;
    // Water colour, tile by tile.
    this.water.forEach((mesh, i) => {
      const c = this.cleanAt(i);
      this.waterMat[i].color.copy(CHOKED).lerp(CLEAN, c);
      this.waterMat[i].opacity = 0.92 - 0.12 * c;
      // Section 49.5: the storm's wave climbs from the mouth; its front is a pale crest, and the water stands higher
      // behind it (a choked creek brims, a clean one rises a little and drains back toward the Mandovi).
      const swell = this.swell?.[i] ?? 0;
      mesh.position.y = WATER_Y + 0.006 + swell * (this.surgeClean ? 0.12 : 0.3);
      if (this.swell) {
        const crest = Math.exp(-(((this.front - i) / 0.7) ** 2));
        this.waterMat[i].color.lerp(CREST, Math.min(0.8, crest * 0.8));
        if (!this.surgeClean) this.waterMat[i].color.lerp(OVERFLOW, swell * 0.5);
      }
    });
    // Silt drops away as the dredger passes (1 s to 2 s of the moment, and behind its front).
    this.siltBase.forEach((s, i) => {
      const gone = Math.max(this.cleanAt(s.tile), Math.min(1, Math.max(0, (p - 0.2) / 0.2)) * this.cleanAt(s.tile));
      const k = s.s * (1 - gone);
      this.v.set(s.x, WATER_Y - 0.01, s.z);
      this.s.set(k, k, k);
      this.q.identity();
      this.m.compose(this.v, this.q, this.s);
      this.silt.setMatrixAt(i, this.m);
    });
    this.silt.instanceMatrix.needsUpdate = true;
    // Plastic: bobs in the choked water; from 2 s to 3 s of the moment it lifts out, tile by tile from the mouth.
    let taken = 0;
    const lift = Math.max(0, Math.min(1, (p - 0.4) / 0.2));
    this.trashBase.forEach((b, i) => {
      const n = this.points.length;
      const due = Math.max(0, Math.min(1, lift * (n + 2) - b.tile - b.lift));
      const gone = p >= 1 ? 1 : due;
      if (gone >= 1) taken++;
      const k = gone >= 1 ? 0 : 1 - gone * 0.6;
      const bob = Math.sin(t * 1.3 + b.spin * 3) * 0.008;
      this.v.set(b.x + Math.sin(t * 0.12 + b.spin) * 0.03, WATER_Y + 0.02 + bob + gone * 0.35, b.z);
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
      const c = this.cleanAt(b.tile);
      const d = this.down[b.tile];
      const phase = (b.off + t * speed) % 1;
      const along = (phase - 0.5) * 1.4;
      this.v.set(this.points[b.tile].x + d.x * along - d.z * b.side, WATER_Y + 0.012, this.points[b.tile].z + d.z * along + d.x * b.side);
      this.e.set(0, Math.atan2(-d.z, d.x), 0);
      this.q.setFromEuler(this.e);
      const k = c * Math.sin(phase * Math.PI);
      this.s.set(k, 1, k);
      this.m.compose(this.v, this.q, this.s);
      this.streaks.setMatrixAt(i, this.m);
    });
    this.streaks.instanceMatrix.needsUpdate = true;
    // The machines: arrive at the mouth (0 to 1 s), the dredger works up to the Taleigao end (1 s to 4 s).
    if (this.dredger.visible) {
      const where = this.along(Math.max(0, Math.min(1, (p - 0.2) / 0.6)));
      const arrive = Math.min(1, p / 0.2);
      const mouth = this.along(0);
      const out = this.down[0];
      const x = where.x + out.x * (1 - arrive) * 1.6;
      const z = where.z + out.z * (1 - arrive) * 1.6;
      this.dredger.position.set(x, WATER_Y, z);
      this.dredger.rotation.y = where.heading;
      this.arm.rotation.z = -0.35 + Math.sin(t * 5) * 0.25;
      const behind = this.along(Math.max(0, Math.min(1, (p - 0.35) / 0.6)));
      const bx = (p < 0.4 ? mouth.x + out.x * (1 - arrive) * 2.2 : behind.x) - Math.sin(where.heading) * 0.35;
      const bz = (p < 0.4 ? mouth.z + out.z * (1 - arrive) * 2.2 : behind.z) - Math.cos(where.heading) * 0.35;
      this.boat.position.set(bx, WATER_Y, bz);
      this.boat.rotation.y = where.heading;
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
