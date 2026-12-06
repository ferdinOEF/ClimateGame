import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EgretModel } from "../render/wildlife/egretModel";
import { KingfisherModel } from "../render/wildlife/kingfisherModel";
import { restPose, type BirdPose } from "../render/wildlife/birdPose";
import { ghostCrabGeometry, leapingFishGeometry, mudskipperGeometry } from "../render/creatureGeometry";

/**
 * Section 45.12: life on the creek. Egrets and kingfishers (Panjim's own models, read only, each baked in a few poses
 * into one geometry), fish leaping from the water (Panjim's leapingFishGeometry), crabs and mudskippers on the bare and
 * mangrove banks (none at a wall), and two or three mugger crocodiles on the mud by the khazan field at the bend, who
 * slide in and swim with only the head and back showing. Every kind is one instanced mesh (a pose each for the birds);
 * no physics, no words. Planting a bank brings a bird; a wall sends that bank's birds away. Fish jump more over
 * desilted stretches. While a flood is on screen the animals keep clear and the birds settle. About half in lite.
 */
export interface CreaturesOptions {
  lite: boolean;
  /** Vertical exaggeration and the creek's still water height (scene units). */
  EX: number;
  waterY: number;
  /** Ground height in metres (before the exaggeration). */
  hAt: (x: number, z: number) => number;
  creek: readonly (readonly [number, number])[];
  /** The playable bank tiles: index and centre. */
  banks: { tile: number; x: number; z: number; radius: number }[];
  /** The banks with standing mangroves at the start. */
  standing: ReadonlySet<number>;
  /** Where the crocodiles live: the khazan field at the bend (its middle). */
  bend: [number, number];
}

type BankState = "mangrove" | "bare" | "wall";
type Kind = "egret" | "kingfisher";

interface Bird {
  kind: Kind;
  tile: number;
  x: number;
  z: number;
  y: number;
  yaw: number;
  /** perch: standing; fly: from (fx, fy, fz) to the perch over [t0, t1]; leave: away and gone at t1. */
  state: "perch" | "fly" | "leave";
  fx: number;
  fy: number;
  fz: number;
  t0: number;
  t1: number;
  next: number;
  ph: number;
}

interface Walker {
  kind: "crab" | "mud";
  tile: number;
  x: number;
  z: number;
  dir: number;
  ph: number;
}

interface Croc {
  bask: [number, number];
  water: [number, number];
  /** the stretch of creek it swims, as lengths along the line */
  s0: number;
  s1: number;
  state: "bask" | "slide" | "swim" | "climb";
  t0: number;
  t1: number;
  ph: number;
  x: number;
  z: number;
  y: number;
  yaw: number;
}

interface Jump {
  s: number;
  side: number;
  t0: number;
}

const BIRD_SCALE = { egret: 3.2, kingfisher: 4.6 };
const SCALE = { fish: 20, crab: 22, mud: 16 };
const FLY_MS = 3200;
const JUMP_MS = 1100;
/** The crocodile is drawn about 6 m long, larger than life so it reads at the game's distance (no words claim a size). */
const CROC_SCALE = 1.55;

/** One geometry from a posed model: every visible mesh, in the model's root space, position, normal and colour only. */
function bake(root: THREE.Object3D): THREE.BufferGeometry {
  root.updateMatrixWorld(true);
  const parts: THREE.BufferGeometry[] = [];
  root.traverseVisible((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    let g = m.geometry.clone();
    if (g.index) g = g.toNonIndexed();
    g.applyMatrix4(m.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "color") g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count;
    const c = g.attributes.color as THREE.BufferAttribute | undefined;
    const rgb = new Float32Array(n * 3);
    const base = new THREE.Color(((m.material as THREE.MeshStandardMaterial).color as THREE.Color | undefined) ?? 0xffffff);
    for (let i = 0; i < n; i++) {
      rgb[i * 3] = (c ? c.getX(i) : 1) * base.r;
      rgb[i * 3 + 1] = (c ? c.getY(i) : 1) * base.g;
      rgb[i * 3 + 2] = (c ? c.getZ(i) : 1) * base.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    parts.push(g);
  });
  const out = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  return out;
}

function birdGeometries(kind: Kind): { stand: THREE.BufferGeometry; up: THREE.BufferGeometry; down: THREE.BufferGeometry } {
  const model = kind === "egret" ? new EgretModel() : new KingfisherModel();
  const pose: BirdPose = restPose();
  model.applyPose(pose);
  const stand = bake(model.root);
  const fly = (flap: number, wrist: number) => {
    const p = restPose();
    p.fold = 0;
    p.flap = flap;
    p.wristFlex = wrist;
    p.legTuck = 1;
    p.neck = kind === "egret" ? 0 : 0.4;
    p.tailPitch = -0.1;
    model.applyPose(p);
    return bake(model.root);
  };
  const up = fly(0.85, 0.35);
  const down = fly(-0.7, 0);
  model.dispose();
  return { stand, up, down };
}

/** A low poly mugger crocodile, about 4 m long along +Z: a broad snout, a ridged back, a long tail, four splayed legs. */
function crocGeometry(): THREE.BufferGeometry {
  const OLIVE = new THREE.Color("#5f6438");
  const DARK = new THREE.Color("#3a3d36");
  const BELLY = new THREE.Color("#8a8a5c");
  const parts: THREE.BufferGeometry[] = [];
  const paint = (g: THREE.BufferGeometry, top: THREE.Color, bottom: THREE.Color) => {
    const n = g.attributes.position.count;
    const pos = g.attributes.position;
    const rgb = new Float32Array(n * 3);
    let y0 = Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      y0 = Math.min(y0, pos.getY(i));
      y1 = Math.max(y1, pos.getY(i));
    }
    for (let i = 0; i < n; i++) {
      const t = (pos.getY(i) - y0) / (y1 - y0 || 1);
      const c = bottom.clone().lerp(top, t);
      rgb.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    return g;
  };
  const piece = (g: THREE.BufferGeometry, top = OLIVE, bottom = BELLY) => {
    const n = g.index ? g.toNonIndexed() : g;
    n.deleteAttribute("uv");
    n.computeVertexNormals();
    parts.push(paint(n, top, bottom));
  };
  // body: a flattened eight sided tube, widest at the shoulders
  const body = new THREE.CylinderGeometry(0.42, 0.5, 1.7, 8, 1);
  body.rotateX(Math.PI / 2);
  body.scale(1, 0.55, 1);
  body.translate(0, 0.28, 0.2);
  piece(body);
  // the neck and head, then the broad, blunt snout of a mugger
  const head = new THREE.CylinderGeometry(0.26, 0.38, 0.6, 8, 1);
  head.rotateX(Math.PI / 2);
  head.scale(1, 0.5, 1);
  head.translate(0, 0.28, 1.3);
  piece(head);
  const snout = new THREE.CylinderGeometry(0.16, 0.25, 0.75, 6, 1);
  snout.rotateX(Math.PI / 2);
  snout.scale(1.15, 0.42, 1);
  snout.translate(0, 0.24, 1.95);
  piece(snout);
  // eyes and nostrils (what shows above the water)
  for (const sx of [-1, 1]) {
    const eye = new THREE.SphereGeometry(0.07, 5, 4);
    eye.translate(sx * 0.14, 0.43, 1.42);
    piece(eye, DARK, DARK);
  }
  const nose = new THREE.SphereGeometry(0.06, 5, 4);
  nose.scale(1.6, 0.8, 1);
  nose.translate(0, 0.35, 2.28);
  piece(nose, DARK, DARK);
  // the tail, in two tapering pieces, flattened from side to side
  const tail1 = new THREE.CylinderGeometry(0.4, 0.22, 1.1, 6, 1);
  tail1.rotateX(-Math.PI / 2);
  tail1.scale(0.9, 0.6, 1);
  tail1.translate(0, 0.26, -1.15);
  piece(tail1);
  const tail2 = new THREE.CylinderGeometry(0.22, 0.03, 1.2, 5, 1);
  tail2.rotateX(-Math.PI / 2);
  tail2.scale(0.7, 0.75, 1);
  tail2.translate(0, 0.24, -2.2);
  piece(tail2);
  // the ridge of scutes down the back and tail
  for (let k = 0; k < 9; k++) {
    const r = new THREE.ConeGeometry(0.07, 0.14, 4);
    const z = 0.9 - k * 0.38;
    r.translate(0.12, 0.5 - Math.max(0, -z) * 0.06, z);
    piece(r, DARK, DARK);
    const r2 = r.clone();
    r2.translate(-0.24, 0, 0);
    piece(r2, DARK, DARK);
  }
  // four splayed legs
  for (const [sx, z] of [[-1, 0.75], [1, 0.75], [-1, -0.35], [1, -0.35]] as [number, number][]) {
    const leg = new THREE.CylinderGeometry(0.08, 0.1, 0.55, 5, 1);
    leg.rotateZ(sx * 1.1);
    leg.translate(sx * 0.6, 0.14, z);
    piece(leg, OLIVE, DARK);
  }
  const out = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  return out;
}

export class CreekCreatures {
  readonly root = new THREE.Group();
  private readonly o: CreaturesOptions;
  private readonly line: [number, number][];
  private readonly cum: number[];
  private readonly state = new Map<number, BankState>();
  /** Each bank's spots on its mud edge, just above the still water (ground between 0.05 and 0.8 m). */
  private readonly spots = new Map<number, [number, number][]>();
  private readonly desilted = new Map<number, number>();
  private readonly birds: Bird[] = [];
  private readonly walkers: Walker[] = [];
  private readonly crocs: Croc[] = [];
  private readonly jumps: (Jump | null)[];
  private readonly meshes: Record<string, THREE.InstancedMesh> = {};
  private readonly maxBirds: number;
  private flooded = false;
  private nextJump = 0;
  private seed = 4242;
  private readonly tmp = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3(), e: new THREE.Euler() };

  constructor(o: CreaturesOptions) {
    this.o = o;
    this.line = o.creek.map((p) => [p[0], p[1]]);
    this.cum = [0];
    for (let k = 1; k < this.line.length; k++) this.cum.push(this.cum[k - 1] + Math.hypot(this.line[k][0] - this.line[k - 1][0], this.line[k][1] - this.line[k - 1][1]));
    this.maxBirds = o.lite ? 2 : 4;
    // each bank's mud edge
    for (const b of o.banks) {
      const pts: [number, number][] = [];
      for (let dz = -b.radius; dz <= b.radius; dz += 2) {
        for (let dx = -b.radius; dx <= b.radius; dx += 2) {
          if (Math.hypot(dx, dz) > b.radius * 0.85) continue;
          const h = o.hAt(b.x + dx, b.z + dz);
          if (h > 0.05 && h < 0.8) pts.push([b.x + dx, b.z + dz]);
        }
      }
      this.spots.set(b.tile, pts.length ? pts : [[b.x, b.z]]);
      this.state.set(b.tile, o.standing.has(b.tile) ? "mangrove" : "bare");
    }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
    const make = (name: string, geo: THREE.BufferGeometry, n: number) => {
      const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, n));
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.castShadow = !o.lite;
      this.meshes[name] = mesh;
      this.root.add(mesh);
    };
    for (const kind of ["egret", "kingfisher"] as Kind[]) {
      const g = birdGeometries(kind);
      // room for the birds that are leaving too (they stay on screen while they fly off)
      make(`${kind}Stand`, g.stand, this.maxBirds * 3);
      make(`${kind}Up`, g.up, this.maxBirds * 3);
      make(`${kind}Down`, g.down, this.maxBirds * 3);
    }
    const fishN = o.lite ? 1 : 2;
    make("fish", leapingFishGeometry(), fishN);
    const ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.75, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#e8fbf6", transparent: true, opacity: 0.55, depthWrite: false }), fishN);
    ring.count = 0;
    ring.frustumCulled = false;
    this.meshes.ring = ring;
    this.root.add(ring);
    this.jumps = Array.from({ length: fishN }, () => null);
    const crabs = o.lite ? 1 : 2;
    const muds = 1;
    make("crab", ghostCrabGeometry(), crabs);
    make("mud", mudskipperGeometry(), muds);
    const crocN = o.lite ? 2 : 3;
    make("croc", crocGeometry(), crocN);
    // the walkers on random banks that are not walls
    for (let i = 0; i < crabs + muds; i++) this.walkers.push(this.placeWalker({ kind: i < crabs ? "crab" : "mud", tile: -1, x: 0, z: 0, dir: 0, ph: this.rnd() * 6.28 }));
    // the residents: birds on the standing mangroves
    const start = [...o.standing];
    const resident = o.lite ? 1 : 3;
    for (let i = 0; i < resident && start.length; i++) {
      const tile = start[(i * 3) % start.length];
      this.addBird(i % 3 === 2 ? "kingfisher" : "egret", tile, 0, false);
    }
    this.placeCrocs(crocN);
  }

  private rnd(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  // ------------------------------------------------------------------ the creek line

  private at(s: number): { x: number; z: number; dx: number; dz: number } {
    const { line, cum } = this;
    s = Math.max(0, Math.min(cum[cum.length - 1], s));
    let k = 0;
    while (k < cum.length - 2 && cum[k + 1] < s) k++;
    const len = cum[k + 1] - cum[k] || 1;
    const t = (s - cum[k]) / len;
    const dx = (line[k + 1][0] - line[k][0]) / len;
    const dz = (line[k + 1][1] - line[k][1]) / len;
    return { x: line[k][0] + (line[k + 1][0] - line[k][0]) * t, z: line[k][1] + (line[k + 1][1] - line[k][1]) * t, dx, dz };
  }

  private along(x: number, z: number): number {
    const { line, cum } = this;
    let best = 0;
    let bd = Infinity;
    for (let k = 0; k + 1 < line.length; k++) {
      const [ax, az] = line[k];
      const vx = line[k + 1][0] - ax;
      const vz = line[k + 1][1] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
      const d = Math.hypot(x - ax - t * vx, z - az - t * vz);
      if (d < bd) {
        bd = d;
        best = cum[k] + t * (cum[k + 1] - cum[k]);
      }
    }
    return best;
  }

  private groundY(x: number, z: number): number {
    return Math.max(this.o.hAt(x, z) * this.o.EX, this.o.waterY);
  }

  // ------------------------------------------------------------------ the player's builds

  /** A build on a tile. `live` is a player's action (a bird flies in); false for a still picture. */
  onBuild(tile: number, kind: string, live: boolean, x: number, z: number): void {
    if (kind === "desilt") {
      this.desilted.set(tile, this.along(x, z));
      return;
    }
    if (!this.state.has(tile)) return;
    if (kind === "mangrove") {
      this.state.set(tile, "mangrove");
      if (live) this.addBird(this.birds.filter((b) => b.kind === "kingfisher").length * 2 < this.birds.length ? "kingfisher" : "egret", tile, performance.now(), true);
    } else if (kind === "wall") {
      this.state.set(tile, "wall");
      this.sendAway(tile);
      for (const w of this.walkers) if (w.tile === tile) this.placeWalker(w);
    }
  }

  /** A build taken away: the bank as it was at the start. */
  onRemove(tile: number): void {
    this.desilted.delete(tile);
    if (!this.state.has(tile)) return;
    const was = this.state.get(tile);
    const now: BankState = this.o.standing.has(tile) ? "mangrove" : "bare";
    this.state.set(tile, now);
    if (was === "mangrove" && now !== "mangrove") this.sendAway(tile);
  }

  /** A new day: the residents back, everyone else gone. */
  reset(): void {
    this.desilted.clear();
    for (const [tile] of this.state) this.state.set(tile, this.o.standing.has(tile) ? "mangrove" : "bare");
    this.birds.length = 0;
    const start = [...this.o.standing];
    const resident = this.o.lite ? 1 : 3;
    for (let i = 0; i < resident && start.length; i++) this.addBird(i % 3 === 2 ? "kingfisher" : "egret", start[(i * 3) % start.length], 0, false);
    for (const w of this.walkers) this.placeWalker(w);
  }

  /** A flood on screen (the animals keep clear, the birds settle) or gone. */
  setFlood(on: boolean): void {
    const was = this.flooded;
    this.flooded = on;
    const now = performance.now();
    if (!on) {
      if (!was) return;
      // the water gone: the birds take up their day again, the crocodiles climb out from where they lay
      for (const b of this.birds) b.next = now + 4000 + this.rnd() * 8000;
      for (const c of this.crocs) {
        c.water = [c.x, c.z];
        c.state = "climb";
        c.t0 = now;
        c.t1 = now + 6000;
      }
      return;
    }
    for (const b of this.birds) {
      if (b.state === "fly") {
        b.state = "perch";
        b.y = this.perchY(b.kind, b.tile, b.x, b.z);
      }
      b.next = now + 1e9;
    }
    this.jumps.fill(null);
  }

  get active(): boolean {
    return this.root.visible;
  }

  private perchY(kind: Kind, tile: number, x: number, z: number): number {
    // on a mangrove bank both sit up on the canopy (the crowns are 2 to 5 m tall); on bare mud an egret stands on the mud
    return this.groundY(x, z) + (this.state.get(tile) === "mangrove" ? 4.6 : 0);
  }

  private spotOn(tile: number): [number, number] {
    const pts = this.spots.get(tile)!;
    return pts[Math.floor(this.rnd() * pts.length)];
  }

  private addBird(kind: Kind, tile: number, now: number, flyIn: boolean): void {
    if (this.birds.length >= this.maxBirds) {
      // a full creek: the bird that has been longest on a bank that is not this one makes room
      const i = this.birds.findIndex((b) => b.tile !== tile && b.state === "perch");
      if (i < 0) return;
      this.birds[i].state = "leave";
      this.birds[i].fx = this.birds[i].x;
      this.birds[i].fy = this.birds[i].y;
      this.birds[i].fz = this.birds[i].z;
      this.birds[i].t0 = now;
      this.birds[i].t1 = now + FLY_MS;
    }
    const [x, z] = this.spotOn(tile);
    const y = this.perchY(kind, tile, x, z);
    const a = this.rnd() * Math.PI * 2;
    const b: Bird = { kind, tile, x, z, y, yaw: this.rnd() * 6.28, state: flyIn && !this.flooded ? "fly" : "perch", fx: x + Math.sin(a) * 110, fy: y + 38, fz: z + Math.cos(a) * 110, t0: now, t1: now + FLY_MS, next: now + 9000 + this.rnd() * 14000, ph: this.rnd() * 6.28 };
    this.birds.push(b);
  }

  private sendAway(tile: number): void {
    const now = performance.now();
    for (const b of this.birds) {
      if (b.tile !== tile || b.state === "leave") continue;
      const a = this.rnd() * Math.PI * 2;
      // from where it is now, up and away
      const cur = this.birdPos(b, now);
      b.state = "leave";
      b.fx = cur.x;
      b.fy = cur.y;
      b.fz = cur.z;
      b.x = cur.x + Math.sin(a) * 130;
      b.z = cur.z + Math.cos(a) * 130;
      b.y = cur.y + 45;
      b.t0 = now;
      b.t1 = now + FLY_MS;
    }
  }

  private placeWalker(w: Walker): Walker {
    const ok = [...this.state].filter(([, s]) => s !== "wall").map(([t]) => t);
    if (!ok.length) {
      w.tile = -1;
      return w;
    }
    w.tile = ok[Math.floor(this.rnd() * ok.length)];
    [w.x, w.z] = this.spotOn(w.tile);
    w.dir = this.rnd() * 6.28;
    return w;
  }

  private placeCrocs(n: number): void {
    const [bx, bz] = this.o.bend;
    const sc = this.along(bx, bz);
    for (let i = 0; i < n; i++) {
      // a basking spot on the mud between the field and the water, a few metres apart from the others
      const s = sc + (i - (n - 1) / 2) * 14;
      const c = this.at(s);
      let nx = -c.dz;
      let nz = c.dx;
      if ((bx - c.x) * nx + (bz - c.z) * nz < 0) {
        nx = -nx;
        nz = -nz;
      }
      let bask: [number, number] = [c.x + nx * 18, c.z + nz * 18];
      let water: [number, number] = [c.x + nx * 6, c.z + nz * 6];
      for (let d = 4; d < 40; d += 1) {
        const h = this.o.hAt(c.x + nx * d, c.z + nz * d);
        if (h > 0.1 && h < 0.9) {
          bask = [c.x + nx * (d + 2.5), c.z + nz * (d + 2.5)];
          water = [c.x + nx * Math.max(2, d - 7), c.z + nz * Math.max(2, d - 7)];
          break;
        }
      }
      const yaw = Math.atan2(water[0] - bask[0], water[1] - bask[1]) + Math.PI + (this.rnd() - 0.5) * 0.8;
      this.crocs.push({ bask, water, s0: s - 30, s1: s + 30, state: "bask", t0: 0, t1: 6000 + i * 9000 + this.rnd() * 6000, ph: this.rnd() * 6.28, x: bask[0], z: bask[1], y: this.groundY(bask[0], bask[1]), yaw });
    }
  }

  // ------------------------------------------------------------------ one frame

  private birdPos(b: Bird, now: number): { x: number; y: number; z: number; flying: boolean; yaw: number } {
    if (b.state === "perch") return { x: b.x, y: b.y, z: b.z, flying: false, yaw: b.yaw };
    const t = Math.min(1, Math.max(0, (now - b.t0) / (b.t1 - b.t0)));
    const e = t * t * (3 - 2 * t);
    const x = b.fx + (b.x - b.fx) * e;
    const z = b.fz + (b.z - b.fz) * e;
    const y = b.fy + (b.y - b.fy) * e + Math.sin(Math.PI * t) * 6;
    return { x, y, z, flying: true, yaw: Math.atan2(b.x - b.fx, b.z - b.fz) };
  }

  tick(now: number): void {
    const { m, q, p, s, e } = this.tmp;
    const mesh = this.meshes;
    // birds: perched ones bob and turn now and then, and sometimes hop to another mangrove bank; flyers flap
    const counts: Record<string, number> = { egretStand: 0, egretUp: 0, egretDown: 0, kingfisherStand: 0, kingfisherUp: 0, kingfisherDown: 0 };
    for (let i = this.birds.length - 1; i >= 0; i--) {
      const b = this.birds[i];
      if (b.state !== "perch" && now >= b.t1) {
        if (b.state === "leave") {
          this.birds.splice(i, 1);
          continue;
        }
        b.state = "perch";
        b.yaw = Math.atan2(b.x - b.fx, b.z - b.fz);
      }
      if (b.state === "perch" && now > b.next && !this.flooded) {
        const mangroves = [...this.state].filter(([t, st]) => st === "mangrove" && t !== b.tile).map(([t]) => t);
        b.next = now + 12000 + this.rnd() * 18000;
        if (mangroves.length && this.state.get(b.tile) === "mangrove" && this.rnd() < 0.5) {
          b.fx = b.x;
          b.fy = b.y;
          b.fz = b.z;
          b.tile = mangroves[Math.floor(this.rnd() * mangroves.length)];
          [b.x, b.z] = this.spotOn(b.tile);
          b.y = this.perchY(b.kind, b.tile, b.x, b.z);
          b.state = "fly";
          b.t0 = now;
          b.t1 = now + FLY_MS;
        } else b.yaw += (this.rnd() - 0.5) * 1.6;
      }
      const at = this.birdPos(b, now);
      const flapUp = at.flying && Math.sin(now / (b.kind === "egret" ? 160 : 70) + b.ph) > 0;
      const name = `${b.kind}${at.flying ? (flapUp ? "Up" : "Down") : "Stand"}`;
      const peck = !at.flying && b.kind === "egret" ? Math.max(0, Math.sin(now / 900 + b.ph)) ** 8 * 0.5 : 0;
      q.setFromEuler(e.set(peck, at.yaw, 0, "YXZ"));
      m.compose(p.set(at.x, at.y, at.z), q, s.setScalar(BIRD_SCALE[b.kind]));
      if (counts[name] < mesh[name].instanceMatrix.count) mesh[name].setMatrixAt(counts[name]++, m);
    }
    for (const k of Object.keys(counts)) {
      mesh[k].count = counts[k];
      mesh[k].instanceMatrix.needsUpdate = true;
    }
    // fish: now and then one leaps clear of the water, more often and mostly over the desilted stretches
    const L = this.cum[this.cum.length - 1];
    if (!this.flooded && now > this.nextJump) {
      const free = this.jumps.findIndex((j) => j === null);
      if (free >= 0) {
        const clear = [...this.desilted.values()];
        const sAt = clear.length && this.rnd() < 0.75 ? clear[Math.floor(this.rnd() * clear.length)] + (this.rnd() - 0.5) * 90 : this.rnd() * L;
        this.jumps[free] = { s: Math.max(5, Math.min(L - 5, sAt)), side: (this.rnd() - 0.5) * 30, t0: now };
      }
      this.nextJump = now + (this.desilted.size ? 700 : 1800) + this.rnd() * (this.desilted.size ? 1200 : 2600);
    }
    let nf = 0;
    let nr = 0;
    for (let i = 0; i < this.jumps.length; i++) {
      const j = this.jumps[i];
      if (!j) continue;
      const k = (now - j.t0) / JUMP_MS;
      if (k >= 1) {
        this.jumps[i] = null;
        continue;
      }
      const c = this.at(j.s);
      const x = c.x - c.dz * j.side;
      const z = c.z + c.dx * j.side;
      const arc = Math.min(1, k / 0.55);
      if (arc < 1) {
        // the fish lies along its +X, nose first: turned to the creek, nose up as it leaves the water and down as it falls
        q.setFromEuler(e.set(0, Math.atan2(-c.dz, c.dx), (0.5 - arc) * 2.4, "YXZ"));
        m.compose(p.set(x + c.dx * (arc - 0.5) * 5, this.o.waterY + Math.sin(arc * Math.PI) * 4.2, z + c.dz * (arc - 0.5) * 5), q, s.setScalar(SCALE.fish));
        mesh.fish.setMatrixAt(nf++, m);
      }
      // a ring where it went in and one where it comes down
      const rk = k < 0.3 ? k / 0.3 : Math.max(0, (k - 0.5) / 0.5);
      const rx = k < 0.3 ? x - c.dx * 1.6 : x + c.dx * 1.6;
      const rz = k < 0.3 ? z - c.dz * 1.6 : z + c.dz * 1.6;
      m.compose(p.set(rx, this.o.waterY + 0.12, rz), q.identity(), s.setScalar(0.5 + rk * 3.2));
      mesh.ring.setMatrixAt(nr++, m);
    }
    mesh.fish.count = nf;
    mesh.ring.count = nr;
    (mesh.ring.material as THREE.MeshBasicMaterial).opacity = 0.45;
    mesh.fish.instanceMatrix.needsUpdate = true;
    mesh.ring.instanceMatrix.needsUpdate = true;
    // crabs scuttle sideways and stop; mudskippers hop along the mud. Under a flood they are gone.
    let nc = 0;
    let nm = 0;
    if (!this.flooded) {
      for (const w of this.walkers) {
        if (w.tile < 0) continue;
        const t = now / 1000 + w.ph;
        let x = w.x;
        let z = w.z;
        let y = this.groundY(x, z);
        if (w.kind === "crab") {
          // a dash this way, a pause, a dash back
          const cyc = t % 6;
          const d = cyc < 1 ? cyc : cyc < 3 ? 1 : cyc < 4 ? 4 - cyc : 0;
          x += Math.cos(w.dir) * d * 1.8;
          z -= Math.sin(w.dir) * d * 1.8;
          y = this.groundY(x, z) + 0.05;
          q.setFromEuler(e.set(0, w.dir, 0));
          m.compose(p.set(x, y, z), q, s.setScalar(SCALE.crab));
          mesh.crab.setMatrixAt(nc++, m);
        } else {
          const cyc = t % 5;
          const hop = cyc < 0.5 ? cyc / 0.5 : cyc > 2.5 && cyc < 3 ? (cyc - 2.5) / 0.5 : -1;
          const step = cyc < 0.5 ? cyc / 0.5 : cyc < 2.5 ? 1 : cyc < 3 ? 1 - (cyc - 2.5) / 0.5 : 0;
          x += Math.sin(w.dir) * step * 1.2;
          z += Math.cos(w.dir) * step * 1.2;
          y = this.groundY(x, z) + 0.05 + (hop >= 0 ? Math.sin(hop * Math.PI) * 0.45 : 0);
          q.setFromEuler(e.set(0, w.dir + (cyc > 2.5 ? Math.PI : 0), 0));
          m.compose(p.set(x, y, z), q, s.setScalar(SCALE.mud));
          mesh.mud.setMatrixAt(nm++, m);
        }
      }
    }
    mesh.crab.count = nc;
    mesh.mud.count = nm;
    mesh.crab.instanceMatrix.needsUpdate = true;
    mesh.mud.instanceMatrix.needsUpdate = true;
    // crocodiles: bask on the mud, slide in, swim with head and back showing, climb out again. In a flood: lying low
    // in the water off the bank, still.
    const lowY = this.o.waterY - 0.28 * CROC_SCALE;
    for (let i = 0; i < this.crocs.length; i++) {
      const c = this.crocs[i];
      if (this.flooded) {
        c.state = "swim";
        c.t0 = now;
        c.t1 = now + 20000;
        const wc = this.at((c.s0 + c.s1) / 2 + (i - 1) * 10);
        c.x = wc.x;
        c.z = wc.z;
        c.y = lowY - 0.1;
        c.yaw = Math.atan2(wc.dx, wc.dz);
      } else if (now >= c.t1) {
        const next = { bask: "slide", slide: "swim", swim: "climb", climb: "bask" } as const;
        c.state = next[c.state];
        c.t0 = now;
        c.t1 = now + (c.state === "bask" ? 18000 + this.rnd() * 20000 : c.state === "swim" ? 16000 + this.rnd() * 12000 : 3200);
      }
      if (!this.flooded) {
        const k = Math.min(1, (now - c.t0) / (c.t1 - c.t0));
        const e2 = k * k * (3 - 2 * k);
        const sw = this.along(c.water[0], c.water[1]);
        if (c.state === "bask") {
          c.x = c.bask[0];
          c.z = c.bask[1];
          c.y = this.groundY(c.x, c.z);
          c.yaw = Math.atan2(c.water[0] - c.bask[0], c.water[1] - c.bask[1]) + Math.PI + 0.4 * Math.sin(c.ph);
        } else if (c.state === "slide" || c.state === "climb") {
          const f = c.state === "slide" ? e2 : 1 - e2;
          c.x = c.bask[0] + (c.water[0] - c.bask[0]) * f;
          c.z = c.bask[1] + (c.water[1] - c.bask[1]) * f;
          c.y = Math.max(lowY, this.groundY(c.x, c.z) - f * 0.6);
          c.yaw = Math.atan2(c.water[0] - c.bask[0], c.water[1] - c.bask[1]) + (c.state === "climb" ? Math.PI : 0);
        } else {
          // out along the creek and back to where it went in, weaving gently
          const span = c.s1 - c.s0;
          const u = Math.sin(e2 * Math.PI);
          const dir = i % 2 ? 1 : -1;
          const sAt = sw + dir * u * span * 0.5;
          const wc = this.at(sAt);
          const off = 6 * Math.sin(now / 2400 + c.ph);
          const nx = -wc.dz;
          const nz = wc.dx;
          const side = (c.water[0] - wc.x) * nx + (c.water[1] - wc.z) * nz;
          const lat = Math.max(-14, Math.min(14, side)) * (1 - u) + off * u;
          c.x = wc.x + nx * lat;
          c.z = wc.z + nz * lat;
          c.y = lowY;
          const going = Math.cos(e2 * Math.PI) > 0 ? dir : -dir;
          c.yaw = Math.atan2(wc.dx * going, wc.dz * going) + 0.12 * Math.sin(now / 700 + c.ph);
        }
      }
      // the tail sways a little as it swims (the whole body, a small yaw wobble)
      q.setFromEuler(e.set(0, c.yaw, 0));
      m.compose(p.set(c.x, c.y, c.z), q, s.setScalar(CROC_SCALE));
      mesh.croc.setMatrixAt(i, m);
    }
    mesh.croc.count = this.crocs.length;
    mesh.croc.instanceMatrix.needsUpdate = true;
  }

  /** How many creatures are moving now (birds flying, fish in the air, walkers, crocodiles not basking). */
  movingNow(now: number): number {
    const flying = this.birds.filter((b) => b.state !== "perch" && now < b.t1).length;
    const fish = this.jumps.filter(Boolean).length;
    const walkers = this.flooded ? 0 : this.walkers.filter((w) => w.tile >= 0).length;
    const crocs = this.crocs.filter((c) => c.state !== "bask").length;
    const pecking = this.birds.filter((b) => b.state === "perch").length;
    return flying + fish + walkers + crocs + pecking;
  }

  dispose(): void {
    for (const k of Object.keys(this.meshes)) {
      this.meshes[k].geometry.dispose();
      this.meshes[k].dispose();
    }
  }
}
