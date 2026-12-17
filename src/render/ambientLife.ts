import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { axialToWorld, axialKey, neighbors, type AxialCoord } from "@core/hex";
import { box, coneFrustum, dome, plan, move } from "./primitives3d";
import { walkerLinks, type TownLayout } from "@levels/townLayout";

/**
 * The town's always-on life: people strolling the roads and the waterfront,
 * and a few boats drifting on the Mandovi and the sea.
 *
 * Cheap by construction: two InstancedMeshes (people, boats), a few dozen
 * matrix writes a frame, nothing allocated per frame. It follows the same
 * rules as the creature scheduler (`ElementReactions`): a hard cap on how
 * many are out at once, and at most one new walker setting off per frame,
 * so a returning tab never brings a crowd in one burst.
 *
 * In a storm the walkers go indoors (they shrink away) and the boats pull in
 * and heel over with the wind. With reduced motion there are half as many,
 * and they stand still.
 */
const MAX_WALKERS = 28;
const BOAT_COUNT = 5;
/**
 * A boat's circle round its tile's centre, world units (hex size 1). With
 * the hull's half length (0.31) the boat stays within 1.21 of the centre,
 * well inside the ring of six water tiles round it (nearest land: 2).
 */
const BOAT_CIRCLE: [number, number] = [0.5, 0.9];
/** Saturated, mid-dark clothes: a pale shirt disappears against the pale road. */
const SHIRTS = ["#c0392b", "#d35400", "#1f6fb2", "#8e44ad", "#16a085", "#b03a6a", "#2c3e50", "#c88a12"];
const HULLS = ["#2f5f8f", "#b5452f", "#3f8f6f", "#e8e2d0", "#c98b3d"];

/**
 * A person, exaggerated about 2.2x against the buildings so they read as
 * people at the opening zoom rather than as specks.
 */
function personGeometry(): THREE.BufferGeometry {
  const body = coneFrustum(0.016, 0.026, 0.07, 6, "#ffffff", 0);
  const head = dome(0.017, 0.017, 0.017, "#7a5238", 0.068);
  const g = mergeGeometries([body, head]);
  g.scale(2.2, 2.2, 2.2);
  return g;
}

function boatGeometry(): THREE.BufferGeometry {
  const hull = plan(
    [
      [-0.2, 0],
      [-0.12, -0.07],
      [0.16, -0.06],
      [0.24, 0],
      [0.16, 0.06],
      [-0.12, 0.07]
    ],
    0.06,
    "#ffffff",
    0
  );
  const deck = move(box(0.2, 0.012, 0.09, "#d9c7a0", 0.06), 0.01, 0, 0);
  const cabin = move(box(0.07, 0.05, 0.07, "#f2ede0", 0.07), -0.05, 0, 0);
  const mast = move(coneFrustum(0.006, 0.008, 0.16, 4, "#5a4330", 0.07), 0.06, 0, 0);
  const g = mergeGeometries([hull, deck, cabin, mast]);
  g.scale(1.3, 1.3, 1.3);
  return g;
}

/**
 * Section 48.3: a casino boat moored on the Mandovi off Panjim's waterfront: a long white hull, three decks with
 * lit window bands, a coloured top deck.
 */
function casinoGeometry(): THREE.BufferGeometry {
  const hull = plan(
    [
      [-0.42, -0.1],
      [0.36, -0.1],
      [0.46, 0],
      [0.36, 0.1],
      [-0.42, 0.1]
    ],
    0.07,
    "#f4f1ea",
    0
  );
  const parts = [hull];
  for (let deck = 0; deck < 3; deck++) {
    const w = 0.7 - deck * 0.14;
    const y = 0.07 + deck * 0.06;
    parts.push(move(box(w, 0.045, 0.18, "#fbf8f0", y), -0.04, 0, 0));
    parts.push(move(box(w + 0.004, 0.016, 0.184, "#ffc36e", y + 0.016), -0.04, 0, 0));
  }
  parts.push(move(box(0.3, 0.02, 0.16, "#b5452f", 0.25), -0.06, 0, 0));
  const g = mergeGeometries(parts);
  g.scale(1.2, 1.2, 1.2);
  return g;
}
const CASINO_COUNT = 2;

interface Walker {
  from: AxialCoord;
  to: AxialCoord;
  prev: string | null;
  t: number;
  speed: number;
  side: number;
  active: boolean;
  shown: number;
}

interface Boat {
  cx: number;
  cz: number;
  radius: number;
  phase: number;
  speed: number;
  y: number;
}

export class AmbientLife {
  readonly group = new THREE.Group();
  private readonly people: THREE.InstancedMesh;
  private readonly boats: THREE.InstancedMesh;
  private readonly casinos: THREE.InstancedMesh;
  private readonly casinoList: { x: number; z: number; y: number; heading: number }[] = [];
  private readonly walkers: Walker[] = [];
  private readonly boatList: Boat[] = [];
  private readonly graph = new Map<string, string[]>();
  private readonly surface = new Map<string, number>();
  private readonly matrix = new THREE.Matrix4();
  private readonly quaternion = new THREE.Quaternion();
  private readonly euler = new THREE.Euler();
  private readonly position = new THREE.Vector3();
  private readonly scaleVec = new THREE.Vector3();
  private paused = false;
  private wind = 0;
  private lastMs = 0;
  private rng: () => number;

  constructor(
    town: TownLayout,
    tiles: readonly { coord: AxialCoord; terrainId: string }[],
    heightAt: (coord: AxialCoord) => number,
    landHeight: number,
    private readonly reducedMotion: boolean,
    /** Where most of the walkers start: the old city and its waterfront. */
    centreOfTown: AxialCoord
  ) {
    let seed = 1234567;
    this.rng = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    // The road graph, from the plan's links: only those on dry ground or
    // across a drawn bridge (`walkerLinks`), so no walker ever stands on
    // water. Bridges are at deck height.
    const terrain = new Map(tiles.map((t) => [axialKey(t.coord), t.terrainId]));
    for (const [a, b] of walkerLinks(town, (key) => terrain.get(key))) {
      if (!this.graph.has(a)) this.graph.set(a, []);
      if (!this.graph.has(b)) this.graph.set(b, []);
      this.graph.get(a)!.push(b);
      this.graph.get(b)!.push(a);
    }
    for (const key of this.graph.keys()) {
      const [q, r] = key.split(",").map(Number);
      this.surface.set(key, town.bridges.has(key) ? landHeight + 0.012 : heightAt({ q, r }) + 0.012);
    }

    const walkerCount = Math.min(MAX_WALKERS, Math.floor(this.graph.size / 4)) * (reducedMotion ? 0.5 : 1);
    this.people = new THREE.InstancedMesh(personGeometry(), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9, vertexColors: true }), MAX_WALKERS);
    this.people.name = "ambient-people";
    this.people.count = 0;
    // Most walkers start within a few streets of the old city, the rest anywhere.
    const hub = axialToWorld(centreOfTown, 1);
    const all = [...this.graph.keys()].filter((key) => (this.graph.get(key)?.length ?? 0) > 0);
    const near = all.filter((key) => dist(axialToWorld(coordOf(key), 1), hub) < 9);
    const starts = near.length >= 6 ? near : all;
    for (let i = 0; i < walkerCount && starts.length > 0; i++) {
      const pool = i % 4 === 3 ? all : starts;
      const start = pool[Math.floor(this.rng() * pool.length)];
      const next = this.graph.get(start)![Math.floor(this.rng() * this.graph.get(start)!.length)];
      this.walkers.push({ from: coordOf(start), to: coordOf(next), prev: null, t: this.rng(), speed: 0.12 + this.rng() * 0.1, side: this.rng() < 0.5 ? -1 : 1, active: false, shown: 0 });
      this.people.setColorAt(i, new THREE.Color(SHIRTS[i % SHIRTS.length]));
    }
    if (this.people.instanceColor) this.people.instanceColor.needsUpdate = true;
    this.group.add(this.people);

    // Boats: on water tiles with open water all round them (no land, no
    // bridge), spread out, nearest the city first. A boat circles inside
    // that ring of water (BOAT_CIRCLE), so it never crosses land.
    const wet = (key: string): boolean => (terrain.get(key) === "river" || terrain.get(key) === "coast") && !town.bridges.has(key);
    const open = tiles.filter((t) => wet(axialKey(t.coord)) && neighbors(t.coord).every((n) => wet(axialKey(n))));
    const centre = { x: 0, z: 0 };
    const towns = [...town.buildings.keys()].map((key) => axialToWorld(coordOf(key), 1));
    for (const p of towns) {
      centre.x += p.x / Math.max(1, towns.length);
      centre.z += p.z / Math.max(1, towns.length);
    }
    open.sort((a, b) => dist(axialToWorld(a.coord, 1), centre) - dist(axialToWorld(b.coord, 1), centre));
    const chosen: AxialCoord[] = [];
    for (const tile of open) {
      if (chosen.length >= BOAT_COUNT) break;
      if (chosen.some((c) => dist(axialToWorld(c, 1), axialToWorld(tile.coord, 1)) < 5)) continue;
      chosen.push(tile.coord);
    }
    this.boats = new THREE.InstancedMesh(boatGeometry(), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.8, vertexColors: true }), BOAT_COUNT);
    this.boats.name = "ambient-boats";
    chosen.forEach((coord, i) => {
      const { x, z } = axialToWorld(coord, 1);
      this.boatList.push({ cx: x, cz: z, radius: BOAT_CIRCLE[0] + this.rng() * (BOAT_CIRCLE[1] - BOAT_CIRCLE[0]), phase: this.rng() * Math.PI * 2, speed: (0.05 + this.rng() * 0.05) * (this.rng() < 0.5 ? -1 : 1), y: heightAt(coord) + 0.01 });
      this.boats.setColorAt(i, new THREE.Color(HULLS[i % HULLS.length]));
    });
    this.boats.count = this.boatList.length;
    if (this.boats.instanceColor) this.boats.instanceColor.needsUpdate = true;
    this.group.add(this.boats);
    // Section 48.3: the casino boats, moored on the river (not the sea) nearest the city, away from the other boats.
    this.casinos = new THREE.InstancedMesh(casinoGeometry(), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.7, vertexColors: true }), CASINO_COUNT);
    this.casinos.name = "ambient-casinos";
    const river = (key: string): boolean => ["river", "estuary"].includes(terrain.get(key) ?? "") && !town.bridges.has(key);
    // The Mandovi runs north of the old city: moorings lie north of its centre (`centreOfTown`).
    const moorings = tiles.filter((t) => t.coord.r < centreOfTown.r - 2 && river(axialKey(t.coord)) && neighbors(t.coord).every((n) => wet(axialKey(n)) || river(axialKey(n))));
    const mandovi = axialToWorld(centreOfTown, 1);
    moorings.sort((a, b) => dist(axialToWorld(a.coord, 1), mandovi) - dist(axialToWorld(b.coord, 1), mandovi));
    for (const tile of moorings) {
      if (this.casinoList.length >= CASINO_COUNT) break;
      if (chosen.some((c) => dist(axialToWorld(c, 1), axialToWorld(tile.coord, 1)) < 2)) continue;
      const { x, z } = axialToWorld(tile.coord, 1);
      if (this.casinoList.some((c) => Math.hypot(c.x - x, c.z - z) < 2.5)) continue;
      this.casinoList.push({ x, z, y: heightAt(tile.coord) + 0.01, heading: 0.3 + this.casinoList.length * 0.2 });
    }
    this.casinos.count = this.casinoList.length;
    this.group.add(this.casinos);
    this.tick(0);
  }

  /** A storm hits: walkers go indoors, boats pull in. Cleared when it passes. */
  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  setWind(wind: number): void {
    this.wind = wind;
  }

  get activeWalkers(): number {
    return this.walkers.filter((w) => w.active && w.shown > 0.01).length;
  }

  tick(nowMs: number): void {
    const dt = this.lastMs === 0 ? 0 : Math.min(0.1, (nowMs - this.lastMs) / 1000);
    this.lastMs = nowMs;
    const moving = !this.reducedMotion;

    // At most one walker sets off per frame, until they are all out.
    if (!this.paused) {
      const idle = this.walkers.find((w) => !w.active);
      if (idle) idle.active = true;
    }
    let count = 0;
    this.walkers.forEach((w, i) => {
      // Fade in when out and about, shrink away indoors in a storm.
      const target = w.active && !this.paused ? 1 : 0;
      w.shown += (target - w.shown) * Math.min(1, dt * 3);
      if (moving && w.active && !this.paused) {
        w.t += (w.speed * dt) / 1.732;
        if (w.t >= 1) {
          const at = axialKey(w.to);
          const options = (this.graph.get(at) ?? []).filter((n) => n !== axialKey(w.from));
          const choices = options.length > 0 ? options : this.graph.get(at) ?? [];
          w.prev = axialKey(w.from);
          w.from = w.to;
          w.to = coordOf(choices[Math.floor(this.rng() * choices.length)] ?? at);
          w.t = 0;
        }
      }
      const a = axialToWorld(w.from, 1);
      const b = axialToWorld(w.to, 1);
      const ya = this.surface.get(axialKey(w.from)) ?? 0;
      const yb = this.surface.get(axialKey(w.to)) ?? ya;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz) || 1;
      // Keep to one side of the road.
      const ox = (-dz / len) * 0.06 * w.side;
      const oz = (dx / len) * 0.06 * w.side;
      const bob = moving ? Math.abs(Math.sin(nowMs / 160 + i)) * 0.006 : 0;
      // Level on each tile, stepping up or down at the shared edge (t = 0.5): on
      // a hillside the tiles are terraces, and a straight ramp between their
      // centres would sink a walker into the higher one or float it off the lower.
      const step = Math.min(1, Math.max(0, (w.t - 0.46) / 0.08));
      this.position.set(a.x + dx * w.t + ox, ya + (yb - ya) * step + bob, a.z + dz * w.t + oz);
      const s = Math.max(0.0001, w.shown);
      this.matrix.compose(this.position, this.quaternion.identity(), this.scaleVec.set(s, s, s));
      this.people.setMatrixAt(i, this.matrix);
      count = i + 1;
    });
    this.people.count = count;
    this.people.instanceMatrix.needsUpdate = true;

    // Boats circle slowly; in a storm they pull in and heel with the wind.
    const storm = this.paused ? 1 : 0;
    this.boatList.forEach((boat, i) => {
      if (moving) boat.phase += boat.speed * dt * (1 - storm * 0.7);
      const radius = boat.radius * (1 - storm * 0.6);
      const x = boat.cx + Math.cos(boat.phase) * radius;
      const z = boat.cz + Math.sin(boat.phase) * radius;
      const heading = Math.atan2(Math.cos(boat.phase) * Math.sign(boat.speed), -Math.sin(boat.phase) * Math.sign(boat.speed));
      const roll = moving ? Math.sin(nowMs / 900 + i) * 0.05 + this.wind * 0.45 : this.wind * 0.3;
      this.euler.set(roll, heading, moving ? Math.sin(nowMs / 1300 + i * 2) * 0.03 : 0);
      this.position.set(x, boat.y + (moving ? Math.sin(nowMs / 700 + i) * 0.01 : 0), z);
      this.matrix.compose(this.position, this.quaternion.setFromEuler(this.euler), this.scaleVec.set(1, 1, 1));
      this.boats.setMatrixAt(i, this.matrix);
    });
    this.boats.instanceMatrix.needsUpdate = true;
    // The casino boats ride at anchor: a slow bob, a heel in the wind.
    this.casinoList.forEach((c, i) => {
      this.euler.set(moving ? Math.sin(nowMs / 1700 + i) * 0.015 + this.wind * 0.12 : this.wind * 0.1, c.heading, 0);
      this.position.set(c.x, c.y + (moving ? Math.sin(nowMs / 1100 + i) * 0.006 : 0), c.z);
      this.matrix.compose(this.position, this.quaternion.setFromEuler(this.euler), this.scaleVec.set(1, 1, 1));
      this.casinos.setMatrixAt(i, this.matrix);
    });
    this.casinos.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const mesh of [this.people, this.boats, this.casinos]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  }
}

function coordOf(key: string): AxialCoord {
  const [q, r] = key.split(",").map(Number);
  return { q, r };
}

function dist(a: { x: number; z: number }, b: { x: number; z: number }): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
