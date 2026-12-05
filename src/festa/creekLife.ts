import * as THREE from "three";

/**
 * Section 43.6: the creek's water. The whole traced creek gets a murky film over the water; each desilted tile gets a
 * clear stretch (the tile and about 40 m up and down the channel): brighter, more turquoise, a little see through,
 * with a soft shimmer, and small dark fish gliding under it. Now and then one jumps with a ripple ring (not in lite).
 * Once a desilt is more than 8 actions old its stretch eases halfway back to murky and shows fewer fish.
 * A few instanced meshes and one shader; no physics.
 */
const REACH = 40; // metres up and down the channel past the tile
const TILE_HALF = 14;
const WIDTH = 64; // the channel is about this wide; the banks hide what lies over them
const STEP = 3;
const FISH = 6;

interface Stretch {
  tile: number;
  group: THREE.Group;
  film: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  fish: THREE.InstancedMesh;
  /** Each fish: along (m), across (-1..1), speed, phase. */
  swim: { s: number; side: number; v: number; ph: number }[];
  s0: number;
  s1: number;
  clarity: number;
  target: number;
  jump: { fish: THREE.Mesh; ring: THREE.Mesh; start: number; s: number; side: number } | null;
  nextJump: number;
}

export class CreekLife {
  readonly root = new THREE.Group();
  private readonly stretches = new Map<number, Stretch>();
  /** The creek line, with its length so far at each point. */
  private readonly line: [number, number][];
  private readonly cum: number[];
  private readonly fishGeo = new THREE.SphereGeometry(1, 8, 6);
  private readonly fishMat = new THREE.MeshBasicMaterial({ color: "#14201f", transparent: true, opacity: 0.6, depthWrite: false });
  private readonly ringGeo = new THREE.RingGeometry(0.8, 1, 24);

  constructor(line: readonly (readonly [number, number])[], private readonly waterY: number, private readonly lite: boolean) {
    this.line = line.map((p) => [p[0], p[1]]);
    this.cum = [0];
    for (let k = 1; k < this.line.length; k++) this.cum.push(this.cum[k - 1] + Math.hypot(this.line[k][0] - this.line[k - 1][0], this.line[k][1] - this.line[k - 1][1]));
    // the murky film over the whole creek
    const murky = new THREE.Mesh(this.ribbon(0, this.cum[this.cum.length - 1], WIDTH + 6), new THREE.MeshBasicMaterial({ color: "#4f5a2c", transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }));
    murky.position.y = waterY + 0.04;
    murky.renderOrder = 1;
    this.root.add(murky);
  }

  /** A point on the creek line at length s, and the unit direction there. */
  private at(s: number): { x: number; z: number; dx: number; dz: number } {
    const { line, cum } = this;
    const L = cum[cum.length - 1];
    s = Math.max(0, Math.min(L, s));
    let k = 0;
    while (k < cum.length - 2 && cum[k + 1] < s) k++;
    const len = cum[k + 1] - cum[k] || 1;
    const t = (s - cum[k]) / len;
    const dx = (line[k + 1][0] - line[k][0]) / len;
    const dz = (line[k + 1][1] - line[k][1]) / len;
    return { x: line[k][0] + (line[k + 1][0] - line[k][0]) * t, z: line[k][1] + (line[k + 1][1] - line[k][1]) * t, dx, dz };
  }

  /** The length along the creek line of the point nearest (x, z). */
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

  /** A flat strip along the creek from s0 to s1, `width` across, with uv (along 0..1, across 0..1). */
  private ribbon(s0: number, s1: number, width: number): THREE.BufferGeometry {
    const n = Math.max(2, Math.ceil((s1 - s0) / STEP) + 1);
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const s = s0 + ((s1 - s0) * i) / (n - 1);
      const p = this.at(s);
      const nx = -p.dz;
      const nz = p.dx;
      pos.push(p.x - nx * width / 2, 0, p.z - nz * width / 2, p.x + nx * width / 2, 0, p.z + nz * width / 2);
      uv.push(i / (n - 1), 0, i / (n - 1), 1);
      if (i < n - 1) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  /** A clear stretch for a desilted tile at (x, z); it clears over a second or so, or at once (`now`, a still picture). */
  add(tile: number, x: number, z: number, now = false): void {
    this.remove(tile);
    const L = this.cum[this.cum.length - 1];
    const sc = this.along(x, z);
    const s0 = Math.max(0, sc - TILE_HALF - REACH);
    const s1 = Math.min(L, sc + TILE_HALF + REACH);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { time: { value: 0 }, clarity: { value: now ? 1 : 0 } },
      vertexShader: "varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader:
        "uniform float time, clarity; varying vec2 vUv; varying vec3 vW;" +
        "void main(){ float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.8, vUv.y);" +
        " float sh = 0.5 + 0.5 * sin(vW.x * 0.35 + time * 1.3) * sin(vW.z * 0.31 - time * 1.1);" +
        // Section 44.9: clearer, lighter water, not a bright cyan patch that reads as a selection
        " vec3 col = mix(vec3(0.34, 0.6, 0.62), vec3(0.62, 0.8, 0.8), sh * 0.5);" +
        " gl_FragColor = vec4(col, (0.3 + 0.08 * sh) * edge * clarity); }"
    });
    const film = new THREE.Mesh(this.ribbon(s0, s1, WIDTH + 6), mat);
    film.position.y = this.waterY + 0.08;
    film.renderOrder = 3;
    const fish = new THREE.InstancedMesh(this.fishGeo, this.fishMat, FISH);
    fish.renderOrder = 4;
    fish.frustumCulled = false;
    const group = new THREE.Group();
    group.add(film, fish);
    this.root.add(group);
    let seed = 7 + tile * 131;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const swim = Array.from({ length: FISH }, () => ({ s: s0 + rnd() * (s1 - s0), side: rnd() * 1.4 - 0.7, v: (rnd() < 0.5 ? -1 : 1) * (1.2 + rnd() * 1.6), ph: rnd() * 6.28 }));
    this.stretches.set(tile, { tile, group, film, mat, fish, swim, s0, s1, clarity: now ? 1 : 0, target: 1, jump: null, nextJump: 0 });
  }

  /** Silt builds back: an old desilt's stretch eases halfway back to murky and shows fewer fish. */
  setOld(tile: number, old: boolean): void {
    const st = this.stretches.get(tile);
    if (st) st.target = old ? 0.5 : 1;
  }

  remove(tile: number): void {
    const st = this.stretches.get(tile);
    if (!st) return;
    this.root.remove(st.group);
    st.film.geometry.dispose();
    st.mat.dispose();
    st.fish.dispose();
    if (st.jump) (st.jump.ring.material as THREE.Material).dispose();
    this.stretches.delete(tile);
  }

  clear(): void {
    for (const t of [...this.stretches.keys()]) this.remove(t);
  }

  /** Hides or shows the clear stretches (the "With nothing built" picture); the murky film stays. */
  setStretchesVisible(on: boolean): void {
    for (const st of this.stretches.values()) st.group.visible = on;
  }

  get active(): boolean {
    return this.stretches.size > 0 && this.root.visible && [...this.stretches.values()].some((st) => st.group.visible);
  }

  /** One frame: shimmer, fish and jumps. */
  private last = 0;

  tick(now: number): void {
    const t = now / 1000;
    // clarity eases over about a second (by time, so a slow frame rate eases as fast)
    const dt = this.last ? Math.min(1, (now - this.last) / 1000) : 0;
    this.last = now;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    const p = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    for (const st of this.stretches.values()) {
      st.clarity += (st.target - st.clarity) * Math.min(1, dt * 2.5);
      st.mat.uniforms.time.value = t;
      st.mat.uniforms.clarity.value = st.clarity;
      const shown = st.target < 1 ? Math.ceil(FISH / 2) : FISH;
      const len = st.s1 - st.s0;
      for (let i = 0; i < FISH; i++) {
        const f = st.swim[i];
        // glide along the stretch and back, weaving a little
        let s = (f.s - st.s0 + f.v * t) % (2 * len);
        if (s < 0) s += 2 * len;
        const fwd = s < len;
        const along = st.s0 + (fwd ? s : 2 * len - s);
        const c = this.at(along);
        const off = (f.side + 0.08 * Math.sin(t * 1.7 + f.ph)) * (WIDTH / 2) * 0.45;
        const hidden = i >= shown || (st.jump && st.jump.s === i);
        p.set(c.x - c.dz * off, this.waterY + 0.06, c.z + c.dx * off);
        const dir = (f.v > 0) === fwd ? 1 : -1;
        q.setFromAxisAngle(up, Math.atan2(c.dx * dir, c.dz * dir));
        sc.set(hidden ? 0.0001 : 0.6, 0.15, hidden ? 0.0001 : 1.8);
        m.compose(p, q, sc);
        st.fish.setMatrixAt(i, m);
      }
      st.fish.instanceMatrix.needsUpdate = true;
      if (this.lite) continue;
      // now and then one fish jumps, with a small ripple ring where it comes down
      if (!st.jump && now > st.nextJump && st.nextJump > 0) {
        const i = Math.floor(Math.random() * shown);
        const fish = new THREE.Mesh(this.fishGeo, this.fishMat);
        const ring = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: "#e8fbf6", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2;
        st.group.add(fish, ring);
        st.jump = { fish, ring, start: now, s: i, side: 0 };
      }
      if (st.nextJump === 0) st.nextJump = now + 2500 + Math.random() * 5000;
      if (st.jump) {
        const j = st.jump;
        const k = (now - j.start) / 1400;
        const f = st.swim[j.s];
        let s = (f.s - st.s0 + f.v * t) % (2 * len);
        if (s < 0) s += 2 * len;
        const c = this.at(st.s0 + (s < len ? s : 2 * len - s));
        const off = f.side * (WIDTH / 2) * 0.45;
        const x = c.x - c.dz * off;
        const z = c.z + c.dx * off;
        const arc = Math.min(1, k / 0.45);
        j.fish.visible = arc < 1;
        j.fish.position.set(x + c.dx * (arc - 0.5) * 3, this.waterY + 0.1 + Math.sin(arc * Math.PI) * 2.4, z + c.dz * (arc - 0.5) * 3);
        j.fish.rotation.set(0, Math.atan2(c.dx, c.dz), 0);
        j.fish.rotateX(-(arc - 0.5) * 2.2);
        j.fish.scale.set(0.6, 0.28, 1.7);
        const rk = Math.max(0, (k - 0.4) / 0.6);
        j.ring.position.set(x + c.dx * 1.5, this.waterY + 0.12, z + c.dz * 1.5);
        j.ring.scale.setScalar(0.6 + rk * 4);
        (j.ring.material as THREE.MeshBasicMaterial).opacity = rk > 0 ? 0.7 * (1 - rk) : 0;
        if (k >= 1) {
          st.group.remove(j.fish, j.ring);
          (j.ring.material as THREE.Material).dispose();
          st.jump = null;
          st.nextJump = now + (st.target < 1 ? 7000 : 3500) + Math.random() * 6000;
        }
      }
    }
  }
}
