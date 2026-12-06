import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Section 45.8: the Festa's show. Coloured lights from the stage sweep the plaza (each spot light with a soft visible
 * beam, all the beams one instanced mesh), the string lights twinkle (per instance colour), and a gold stilt walker,
 * ten times a person's height, strides slowly across the Festa ground. All gentle; slower and fewer in lite. When the
 * Festa floods (setOn(false)) the lights go out and the walker leaves.
 */
export interface ShowOptions {
  scene: THREE.Scene;
  lite: boolean;
  /** The stage's front edge, centre (x, y, z), where the lights hang. */
  rig: THREE.Vector3;
  /** The plaza's middle, where the lights point. */
  centre: THREE.Vector3;
  spots: THREE.SpotLight[];
  stageLight: THREE.PointLight;
  bulbs: THREE.InstancedMesh;
  /** The walker's path, two points on the Festa ground, and the ground height there (scene units). */
  walk: [THREE.Vector2, THREE.Vector2];
  groundY: number;
}

const BULB_ON = new THREE.Color("#ffd27a");
const BULB_OFF = new THREE.Color("#3b3326");
/** A person is about 1.75 m; the walker is ten times that. */
export const WALKER_HEIGHT = 17.5;
const HIP = 10.5;
const WALK_SPEED = 0.7; // metres a second
const STEP = 2.6; // metres a stride

export class FestaShow {
  private on = true;
  private readonly o: ShowOptions;
  private readonly beams: THREE.InstancedMesh;
  private readonly spotColours: THREE.Color[];
  private readonly spotBase: number[];
  private readonly stageBase: number;
  private readonly hsl = { h: 0, s: 0, l: 0 };
  private readonly bulbPhase: Float32Array;
  private readonly walker: THREE.Group;
  private readonly legs: [THREE.Object3D, THREE.Object3D];
  private readonly body: THREE.Object3D;
  private readonly walkLen: number;
  private readonly tmp = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), k: new THREE.Vector3(), c: new THREE.Color(), up: new THREE.Vector3(0, 1, 0) };

  constructor(o: ShowOptions) {
    this.o = o;
    // lite: one sweeping light of the three
    o.spots.forEach((s, k) => (s.visible = !o.lite || k === 1));
    this.spotColours = o.spots.map((s) => s.color.clone());
    this.spotBase = o.spots.map((s) => s.intensity);
    this.stageBase = o.stageLight.intensity;
    // the beams: open cones, narrow at the rig, soft and additive
    const cone = new THREE.CylinderGeometry(0.25, 4.2, 1, 18, 1, true).translate(0, -0.5, 0);
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexColors: false });
    this.beams = new THREE.InstancedMesh(cone, mat, o.spots.length);
    this.beams.count = o.lite ? 1 : o.spots.length;
    this.beams.castShadow = false;
    this.beams.receiveShadow = false;
    this.beams.frustumCulled = false;
    o.scene.add(this.beams);
    const n = o.bulbs.count;
    this.bulbPhase = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      this.bulbPhase[i * 2] = (Math.sin(i * 12.9898) * 43758.5453) % 1 * Math.PI * 2;
      this.bulbPhase[i * 2 + 1] = 1.2 + (Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1) * 1.8;
    }
    const w = this.makeWalker();
    this.walker = w.group;
    this.legs = w.legs;
    this.body = w.body;
    this.walkLen = o.walk[0].distanceTo(o.walk[1]);
    o.scene.add(this.walker);
    this.tick(0);
  }

  /** The lights on and the walker out (a dry Festa), or the lights out and no walker (a flooded one). */
  setOn(on: boolean): void {
    this.on = on;
    this.flicker = null;
    this.beams.visible = on;
    // Section 46.5: a fallen walker stays on the water (floating away) when the lights go out
    this.walker.visible = on || this.fall !== null;
    if (on) this.setFall(null);
    this.o.spots.forEach((s, k) => (s.intensity = on ? this.spotBase[k] : 0));
    // Review: dimmed, not hidden, so the count of lights (and every lit material's shader) never changes mid flood
    this.o.stageLight.intensity = on ? this.stageBase : 0;
    const b = this.o.bulbs;
    for (let i = 0; i < b.count; i++) b.setColorAt(i, on ? BULB_ON : BULB_OFF);
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
  }

  get isOn(): boolean {
    return this.on || this.flicker !== null;
  }

  /**
   * Section 45.10: the water reaches the Festa. The dancing stops, the walker is gone, and the lights flicker, on and off
   * and dimmer, over `ms`, then go dark (setOn(false)). The start is taken at the first tick.
   */
  flickerOut(ms = 1400): void {
    if (!this.on) return;
    this.on = false;
    this.beams.visible = false;
    this.walker.visible = this.fall !== null;
    this.flicker = { start: -1, ms };
  }

  private flicker: { start: number; ms: number } | null = null;

  /** One flicker frame: a light is lit with a chance that falls as the flicker runs out. */
  private flickerTick(now: number): void {
    const f = this.flicker!;
    if (f.start < 0) f.start = now;
    const t = (now - f.start) / f.ms;
    if (t >= 1) {
      this.flicker = null;
      this.setOn(false);
      return;
    }
    const lit = (seed: number) => Math.abs(Math.sin(Math.floor(now / 70) * 12.9898 + seed * 78.233) * 43758.5453) % 1 > t * 0.9 + 0.1;
    this.o.spots.forEach((s, k) => (s.intensity = lit(k) ? this.spotBase[k] * (1 - t) : 0));
    this.o.stageLight.intensity = lit(7) ? this.stageBase * (1 - t * 0.7) : 0;
    const b = this.o.bulbs;
    const c = this.tmp.c;
    const all = lit(11);
    for (let i = 0; i < b.count; i++) b.setColorAt(i, all && lit(i % 9) ? c.copy(BULB_ON).multiplyScalar(1 - t * 0.6) : BULB_OFF);
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
  }

  /** Section 46.5: where the walker was when it began to fall, or null while it stands. */
  private fall: { x: number; z: number; heading: number } | null = null;
  private readonly fallQ = { yaw: new THREE.Quaternion(), tip: new THREE.Quaternion(), axis: new THREE.Vector3() };

  /**
   * Section 46.5: a fully flooded Festa topples the stilt walker. `k` (0 to 1) is how far it has fallen, forward along
   * its heading; `drift` (metres) how far it has floated away since, the way it fell; `waterY` the water's
   * surface under it (scene units). Null stands it up again (a new day).
   */
  setFall(f: { k: number; drift: number; waterY: number; now: number } | null): void {
    if (!f) {
      if (!this.fall) return;
      this.fall = null;
      this.walker.quaternion.identity();
      this.walker.visible = this.on;
      this.tick(0);
      return;
    }
    this.fall ??= { x: this.walker.position.x, z: this.walker.position.z, heading: this.walker.rotation.y };
    const { x, z, heading } = this.fall;
    this.walker.visible = true;
    const dx = Math.sin(heading);
    const dz = Math.cos(heading);
    const k = f.k;
    // it falls forward (its own front is +z), then lies on the water, bobbing and turning slowly as it drifts
    const bob = k >= 1 ? 0.25 * Math.sin(f.now / 450) : 0;
    const turn = f.drift * 0.04;
    this.fallQ.yaw.setFromAxisAngle(this.tmp.up, heading + turn);
    this.fallQ.axis.set(dz, 0, -dx);
    this.fallQ.tip.setFromAxisAngle(this.fallQ.axis, k * k * Math.PI * 0.48);
    this.walker.quaternion.copy(this.fallQ.tip).multiply(this.fallQ.yaw);
    const lying = this.o.groundY + (f.waterY - this.o.groundY) * k - 0.9 * k;
    this.walker.position.set(x + dx * f.drift, Math.max(this.o.groundY - 0.9, lying) + bob, z + dz * f.drift);
    this.legs[0].rotation.x = 0.35 * k;
    this.legs[1].rotation.x = -0.2 * k;
  }

  /** Section 46.5: where the walker stands (or lies), scene units. */
  walkerAt(): { x: number; z: number } {
    return { x: this.walker.position.x, z: this.walker.position.z };
  }

  /** One frame of the show at `now` (ms). */
  tick(now: number): void {
    if (this.flicker) this.flickerTick(now);
    if (!this.on || this.fall) return;
    const t = now / 1000;
    const slow = this.o.lite ? 0.5 : 1;
    const { m, q, v, s, k: scl, c, up } = this.tmp;
    const { rig, centre } = this.o;
    // sweeping lights: each spot's target circles the plaza, its colour drifts round the wheel, gently
    this.o.spots.forEach((spot, k) => {
      if (!spot.visible) return;
      const a = t * 0.45 * slow + k * 2.1;
      spot.target.position.set(centre.x + Math.sin(a) * 15 + (k - 1) * 4, centre.y, centre.z + Math.cos(a * 0.8 + k) * 11);
      spot.target.updateMatrixWorld();
      const hsl = this.hsl;
      this.spotColours[k].getHSL(hsl);
      spot.color.setHSL((hsl.h + t * 0.03 * slow) % 1, Math.max(0.8, hsl.s), 0.55);
      const from = v.copy(spot.position);
      const dir = s.copy(spot.target.position).sub(from);
      const len = dir.length();
      q.setFromUnitVectors(up, dir.normalize().negate());
      m.compose(from, q, scl.set(1, len, 1));
      const i = this.o.lite ? 0 : k;
      this.beams.setMatrixAt(i, m);
      this.beams.setColorAt(i, spot.color);
    });
    this.beams.instanceMatrix.needsUpdate = true;
    if (this.beams.instanceColor) this.beams.instanceColor.needsUpdate = true;
    // twinkling string lights
    const b = this.o.bulbs;
    for (let i = 0; i < b.count; i++) {
      const k = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * this.bulbPhase[i * 2 + 1] * slow + this.bulbPhase[i * 2]));
      b.setColorAt(i, c.copy(BULB_ON).multiplyScalar(k));
    }
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
    // the stilt walker: there and back along the path, a slow stride, turning at each end
    const [p0, p1] = this.o.walk;
    const leg = this.walkLen / WALK_SPEED;
    const TURN = 2.5;
    const cycle = 2 * (leg + TURN);
    const u = (t % cycle + cycle) % cycle;
    let f: number;
    let heading: number;
    let walking = true;
    const ang = Math.atan2(p1.x - p0.x, p1.y - p0.y);
    if (u < leg) {
      f = u / leg;
      heading = ang;
    } else if (u < leg + TURN) {
      f = 1;
      heading = ang + Math.PI * ((u - leg) / TURN);
      walking = false;
    } else if (u < 2 * leg + TURN) {
      f = 1 - (u - leg - TURN) / leg;
      heading = ang + Math.PI;
    } else {
      f = 0;
      heading = ang + Math.PI + Math.PI * ((u - 2 * leg - TURN) / TURN);
      walking = false;
    }
    const x = p0.x + (p1.x - p0.x) * f;
    const z = p0.y + (p1.y - p0.y) * f;
    const phase = walking ? ((u < leg ? u : u - leg - TURN) * WALK_SPEED * Math.PI) / STEP : 0;
    const swing = walking ? 0.2 * Math.sin(phase) : 0.05 * Math.sin(t * 1.4);
    this.walker.position.set(x, this.o.groundY + Math.abs(Math.cos(phase)) * (walking ? 0.25 : 0), z);
    this.walker.rotation.y = heading;
    this.legs[0].rotation.x = swing;
    this.legs[1].rotation.x = -swing;
    this.body.rotation.z = walking ? 0.03 * Math.sin(phase) : 0;
  }

  /** The walker's points on screen, for the check that it never covers a playable tile's centre. */
  walkerBox(camera: THREE.Camera, w: number, h: number): { x0: number; y0: number; x1: number; y1: number } {
    const box = new THREE.Box3().setFromObject(this.walker);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let k = 0; k < 8; k++) {
      const p = new THREE.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).project(camera);
      const sx = ((p.x + 1) / 2) * w;
      const sy = ((1 - p.y) / 2) * h;
      x0 = Math.min(x0, sx);
      x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy);
      y1 = Math.max(y1, sy);
    }
    return { x0, y0, x1, y1 };
  }

  /**
   * The walker: a gold costume, a fan headdress, long sleeves and striped stilts under long trousers. One body mesh and
   * one mesh per leg (vertex colours, a little metallic for the gold), each leg swinging from the hip.
   */
  private makeWalker(): { group: THREE.Group; legs: [THREE.Object3D, THREE.Object3D]; body: THREE.Object3D } {
    const GOLD = "#d9a521";
    const DEEP = "#a8770c";
    const SKIN = "#8a6142";
    const paint = (g: THREE.BufferGeometry, colour: string) => {
      const col = new THREE.Color(colour);
      const n = g.attributes.position.count;
      const a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3);
      g.setAttribute("color", new THREE.BufferAttribute(a, 3));
      return g;
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.35 });
    // a leg: trousers from the hip to about the knee of the stilt, then the striped stilt, then a foot block
    const legGeo = () => {
      const parts: THREE.BufferGeometry[] = [];
      parts.push(paint(new THREE.CylinderGeometry(0.42, 0.3, 4.2, 10).translate(0, -2.1, 0), GOLD));
      const bands = 12;
      const len = HIP - 4.0;
      for (let i = 0; i < bands; i++) parts.push(paint(new THREE.CylinderGeometry(0.17, 0.17, len / bands, 8).translate(0, -4.0 - (i + 0.5) * (len / bands), 0), i % 2 ? "#f4efe4" : "#c8312a"));
      parts.push(paint(new THREE.BoxGeometry(0.5, 0.25, 0.8).translate(0, -HIP + 0.12, 0.1), "#2b2b2b"));
      return mergeGeometries(parts.map((g) => g.toNonIndexed()));
    };
    const legs: [THREE.Object3D, THREE.Object3D] = [new THREE.Mesh(legGeo(), mat), new THREE.Mesh(legGeo(), mat)];
    legs[0].position.set(-0.45, HIP, 0);
    legs[1].position.set(0.45, HIP, 0);
    const parts: THREE.BufferGeometry[] = [];
    // tunic flaring over the hips, torso, sash
    parts.push(paint(new THREE.CylinderGeometry(0.95, 1.7, 1.8, 14).translate(0, HIP + 0.3, 0), DEEP));
    parts.push(paint(new THREE.CylinderGeometry(0.85, 0.95, 3.0, 14).translate(0, HIP + 2.6, 0), GOLD));
    parts.push(paint(new THREE.TorusGeometry(0.92, 0.12, 6, 18).rotateX(Math.PI / 2).translate(0, HIP + 1.5, 0), "#c8312a"));
    // shoulders and long sleeves held out a little
    parts.push(paint(new THREE.SphereGeometry(0.42, 10, 8).translate(-1.0, HIP + 3.9, 0), GOLD));
    parts.push(paint(new THREE.SphereGeometry(0.42, 10, 8).translate(1.0, HIP + 3.9, 0), GOLD));
    for (const sd of [-1, 1]) {
      const arm = new THREE.CylinderGeometry(0.22, 0.38, 3.4, 8).translate(0, -1.7, 0).rotateZ(sd * 0.5).translate(sd * 1.05, HIP + 3.9, 0);
      parts.push(paint(arm, GOLD));
      parts.push(paint(new THREE.SphereGeometry(0.2, 8, 6).translate(sd * (1.05 + Math.sin(0.5) * 3.5), HIP + 3.9 - Math.cos(0.5) * 3.5, 0), SKIN));
    }
    // neck, head, crown band and a fan of plumes up to the walker's full height
    parts.push(paint(new THREE.CylinderGeometry(0.25, 0.3, 0.5, 8).translate(0, HIP + 4.3, 0), SKIN));
    parts.push(paint(new THREE.SphereGeometry(0.62, 12, 10).translate(0, HIP + 5.0, 0), SKIN));
    parts.push(paint(new THREE.CylinderGeometry(0.68, 0.66, 0.38, 14).translate(0, HIP + 5.5, 0), GOLD));
    const PLUME = ["#ff4fa3", "#2a9d8f", "#ffd23f", "#f4a261", "#3a86ff", "#ffd23f", "#ff4fa3"];
    PLUME.forEach((c, i) => {
      const a = ((i - 3) / 3) * 0.75;
      const top = WALKER_HEIGHT - (HIP + 5.7);
      const g = new THREE.ConeGeometry(0.28, top, 6).scale(1, 1, 0.35).translate(0, top / 2, 0).rotateZ(a).translate(0, HIP + 5.65, -0.1);
      parts.push(paint(g, c));
    });
    const body = new THREE.Mesh(mergeGeometries(parts.map((g) => g.toNonIndexed())), mat);
    const group = new THREE.Group();
    group.add(body, legs[0], legs[1]);
    group.traverse((o) => {
      o.castShadow = !this.o.lite;
    });
    return { group, legs, body };
  }
}
