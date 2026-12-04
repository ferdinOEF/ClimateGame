import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Section 43.7: plant shapes, each a unit geometry the scene instances. Mangroves are low, wide, dense crowns (much
 * wider than tall, olive with lighter yellow green tips, as vertex colours under the instance colour) on arching prop
 * roots; young restored mangroves are saplings with a few prop roots and a bamboo stake; coconut palms have a thin
 * curved trunk and a crown of drooping fronds, so no street tree reads as a mangrove.
 */

/** Paints a geometry: `low` at its bottom, `high` on its top, by height (vertex colours). */
function shade(g: THREE.BufferGeometry, low: string, high: string, from = 0.35): THREE.BufferGeometry {
  g.computeBoundingBox();
  const b = g.boundingBox!;
  const pos = g.attributes.position;
  const lo = new THREE.Color(low);
  const hi = new THREE.Color(high);
  const c = new THREE.Color();
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) - b.min.y) / Math.max(1e-6, b.max.y - b.min.y);
    c.copy(lo).lerp(hi, Math.min(1, Math.max(0, (t - from) / (1 - from))) ** 1.5);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

function rng(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/**
 * A mangrove crown, unit size: about 1 high and 3 to 3.6 across (the scene scales it), several flattened lobes so it
 * reads as a dense clump, its base at y 0. Three variants.
 */
export function mangroveCrown(variant: number): THREE.BufferGeometry {
  const r = rng(101 + variant * 37);
  const parts: THREE.BufferGeometry[] = [];
  const lobes = 3 + variant;
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 + r() * 0.6;
    const d = i === 0 ? 0 : 0.55 + r() * 0.6;
    const g = new THREE.IcosahedronGeometry(1, 0);
    const w = 0.75 + r() * 0.35;
    g.scale(w, 0.42 + r() * 0.18, w * (0.85 + r() * 0.3));
    g.translate(Math.cos(a) * d, 0.45 + r() * 0.2 + (i === 0 ? 0.12 : 0), Math.sin(a) * d);
    parts.push(g.index ? g.toNonIndexed() : g);
  }
  const m = mergeGeometries(parts)!;
  m.computeVertexNormals();
  return shade(m, "#2c4419", "#8fae3e", 0.62);
}

/** A curved root from under a crown down and out into the mud: a thin tube along a quadratic arc. */
function rootArc(a: number, reach: number, top: number, r: number): THREE.BufferGeometry {
  const start = new THREE.Vector3(Math.cos(a) * reach * 0.15, top, Math.sin(a) * reach * 0.15);
  const end = new THREE.Vector3(Math.cos(a) * reach, -0.15, Math.sin(a) * reach);
  const mid = new THREE.Vector3(Math.cos(a) * reach * 0.75, top * 1.05, Math.sin(a) * reach * 0.75);
  const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, mid, end), 3, r, 3, false);
  return g.index ? g.toNonIndexed() : g;
}

/** A mangrove's prop roots, unit size (the crown's base at y 0.6): five or six arching stems into the mud. */
export function mangroveRoots(variant: number): THREE.BufferGeometry {
  const r = rng(503 + variant * 11);
  const n = 4 + (variant % 2);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) parts.push(rootArc((i / n) * Math.PI * 2 + r() * 0.5, 1.0 + r() * 0.5, 0.55 + r() * 0.15, 0.035));
  return mergeGeometries(parts)!;
}

/**
 * A young restored mangrove, unit size (about 1 m high): a thin stem, a small bright crown, three prop roots, and the
 * bamboo stake beside it.
 */
export function sapling(): { plant: THREE.BufferGeometry; stake: THREE.BufferGeometry } {
  const stem = new THREE.CylinderGeometry(0.03, 0.05, 0.7, 4).translate(0, 0.35, 0).toNonIndexed();
  const crown = new THREE.IcosahedronGeometry(0.34, 0);
  crown.scale(1.25, 0.6, 1.25);
  crown.translate(0, 0.78, 0);
  const crown2 = new THREE.IcosahedronGeometry(0.22, 0);
  crown2.scale(1.2, 0.6, 1.2);
  crown2.translate(0.18, 0.62, 0.08);
  const leaves = shade(mergeGeometries([crown.toNonIndexed(), crown2.toNonIndexed()])!, "#5aa83c", "#a8dc62", 0.2);
  const roots = [0, 2.1, 4.2].map((a) => rootArc(a, 0.32, 0.22, 0.018));
  const wood = mergeGeometries([stem, ...roots])!;
  shade(wood, "#6b4a32", "#7b5a3c");
  const plant = mergeGeometries([wood, leaves])!;
  plant.computeVertexNormals();
  const stake = new THREE.CylinderGeometry(0.025, 0.03, 1.25, 4).translate(0.22, 0.55, -0.12);
  shade(stake, "#b59a5e", "#d6c08a");
  return { plant, stake };
}

/** A coconut palm's trunk, unit height: thin and gently curved, its foot at the origin. */
export function palmTrunk(): THREE.BufferGeometry {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 0.55, 0), new THREE.Vector3(0.22, 1, 0));
  const g = new THREE.TubeGeometry(curve, 6, 0.022, 5, false);
  return shade(g, "#7d6a50", "#9a8562");
}

/** A palm's crown of fronds, unit size, centred at the trunk's top: nine long drooping leaves. */
export function palmCrown(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 2) * 0.2;
    // a frond: a strip that rises a little then droops, narrowing to its tip
    const seg = 5;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let k = 0; k <= seg; k++) {
      const t = k / seg;
      const len = t * 1.0;
      const y = 0.25 * t - 0.75 * t * t;
      const w = 0.16 * (1 - t) + 0.02;
      const cx = Math.cos(a) * len;
      const cz = Math.sin(a) * len;
      const px = -Math.sin(a) * w;
      const pz = Math.cos(a) * w;
      pos.push(cx - px, y - w * 0.4, cz - pz, cx + px, y - w * 0.4, cz + pz, cx, y, cz);
      if (k < seg) {
        const b = k * 3;
        idx.push(b, b + 2, b + 3, b + 3, b + 2, b + 5, b + 2, b + 1, b + 5, b + 5, b + 1, b + 4);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    parts.push(g.toNonIndexed());
  }
  const m = mergeGeometries(parts)!;
  m.computeVertexNormals();
  return shade(m, "#3f6a26", "#7fa83e", 0);
}
