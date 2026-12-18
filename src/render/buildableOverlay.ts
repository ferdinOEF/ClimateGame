import * as THREE from "three";
import type { BuildFamily } from "@core/buildableTiles";
import { axialToWorld } from "@core/hex";

/**
 * Section 48.2, option C: the tiles where a build fits, coloured by what fits (core/buildableTiles.ts decides; this
 * only draws). A rim and a 16% fill per tile, in one instanced draw each; a sea tile that takes only a sea defense has
 * a faint dotted rim instead. The tile under the pointer is drawn brighter. Hidden while a storm plays.
 *
 * Section 49.6 (calmer): only the tiles in the next storm's path (`update`'s `strong`) keep that full colour; every
 * other buildable tile has a thinner, lighter rim and a 10% fill, so the rims over the St Cruz and Merces waters no
 * longer crowd the board. The hovered tile always has the full colour.
 */
export const FAMILY_COLORS: Record<Exclude<BuildFamily, "sea">, string> = {
  gold: "#ffd166",
  jade: "#4de09e",
  sky: "#8fd3ff",
  white: "#ffffff"
};

const FILL_OPACITY = 0.16;
const RIM_OPACITY = 0.85;
/** Section 49.6: the calm tiles (not in the next storm's path). */
const CALM_FILL_OPACITY = 0.1;
const CALM_RIM_OPACITY = 0.5;
/** How far a calm rim's colour is lightened toward white. */
const CALM_LIGHTEN = 0.35;
const MAX = 1600;
const WHITE = new THREE.Color("#ffffff");

/** A flat hex ring, pointy top, lying on y = 0. */
function hexRing(inner: number, outer: number): THREE.BufferGeometry {
  const geometry = new THREE.RingGeometry(inner, outer, 6, 1, Math.PI / 6);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Twelve short dashes round a hex, lying on y = 0. */
function dottedRing(radius: number, width: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const corner = (i: number): [number, number] => {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    return [radius * Math.cos(a), -radius * Math.sin(a)];
  };
  for (let i = 0; i < 6; i++) {
    const [x0, z0] = corner(i);
    const [x1, z1] = corner(i + 1);
    for (const [t0, t1] of [[0.12, 0.38], [0.62, 0.88]]) {
      const ax = x0 + (x1 - x0) * t0;
      const az = z0 + (z1 - z0) * t0;
      const bx = x0 + (x1 - x0) * t1;
      const bz = z0 + (z1 - z0) * t1;
      // Inward normal of the edge, to give the dash its width.
      const nx = -(ax + bx) / 2;
      const nz = -(az + bz) / 2;
      const len = Math.hypot(nx, nz);
      const ix = (nx / len) * width;
      const iz = (nz / len) * width;
      positions.push(ax, 0, az, bx, 0, bz, bx + ix, 0, bz + iz, ax, 0, az, bx + ix, 0, bz + iz, ax + ix, 0, az + iz);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

export class BuildableOverlay {
  readonly group = new THREE.Group();
  private readonly fills: THREE.InstancedMesh;
  private readonly rims: THREE.InstancedMesh;
  private readonly calmFills: THREE.InstancedMesh;
  private readonly calmRims: THREE.InstancedMesh;
  private readonly dots: THREE.InstancedMesh;
  private readonly hover: THREE.Mesh;
  private readonly hoverRim: THREE.Mesh;
  private signature = "";
  private families = new Map<string, BuildFamily>();
  private hoveredKey: string | null = null;
  private readonly matrix = new THREE.Matrix4();
  private readonly color = new THREE.Color();

  constructor(private readonly heightAt: (q: number, r: number) => number) {
    const fillMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: FILL_OPACITY, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    this.fills = new THREE.InstancedMesh(new THREE.CircleGeometry(0.97, 6, Math.PI / 6).rotateX(-Math.PI / 2), fillMaterial, MAX);
    const rimMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: RIM_OPACITY, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    this.rims = new THREE.InstancedMesh(hexRing(0.88, 0.96), rimMaterial, MAX);
    // Section 49.6: the calm set, a thinner and lighter rim and a 10% fill.
    this.calmFills = new THREE.InstancedMesh(new THREE.CircleGeometry(0.97, 6, Math.PI / 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: CALM_FILL_OPACITY, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), MAX);
    this.calmRims = new THREE.InstancedMesh(hexRing(0.925, 0.96), new THREE.MeshBasicMaterial({ transparent: true, opacity: CALM_RIM_OPACITY, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), MAX);
    const dotMaterial = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    this.dots = new THREE.InstancedMesh(dottedRing(0.95, 0.06), dotMaterial, MAX);
    for (const mesh of [this.fills, this.rims, this.calmFills, this.calmRims, this.dots]) {
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      this.group.add(mesh);
    }
    this.fills.renderOrder = 3;
    this.rims.renderOrder = 3.1;
    this.calmFills.renderOrder = 3;
    this.calmRims.renderOrder = 3.1;
    this.dots.renderOrder = 3.1;
    this.hover = new THREE.Mesh(new THREE.CircleGeometry(0.97, 6, Math.PI / 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    this.hoverRim = new THREE.Mesh(hexRing(0.86, 0.97), new THREE.MeshBasicMaterial({ transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    for (const mesh of [this.hover, this.hoverRim]) {
      mesh.visible = false;
      mesh.raycast = () => {};
      mesh.renderOrder = 3.2;
      this.group.add(mesh);
    }
    this.group.name = "buildable-tiles";
  }

  /** Redraws when the families changed. */
  update(families: Map<string, BuildFamily>, strong: ReadonlySet<string> = new Set()): void {
    let signature = "";
    for (const [key, family] of families) signature += `${key}${family[0]}${strong.has(key) ? "!" : ""};`;
    if (signature === this.signature) return;
    this.signature = signature;
    this.families = families;
    let filled = 0;
    let calm = 0;
    let dotted = 0;
    for (const [key, family] of families) {
      const [q, r] = key.split(",").map(Number);
      const { x, z } = axialToWorld({ q, r }, 1.0);
      this.matrix.makeTranslation(x, this.heightAt(q, r) + 0.012, z);
      if (family === "sea") {
        if (dotted < MAX) this.dots.setMatrixAt(dotted++, this.matrix);
        continue;
      }
      if (!strong.has(key)) {
        if (calm >= MAX) continue;
        this.color.set(FAMILY_COLORS[family]).lerp(WHITE, CALM_LIGHTEN);
        this.calmFills.setMatrixAt(calm, this.matrix);
        this.calmFills.setColorAt(calm, this.color);
        this.calmRims.setMatrixAt(calm, this.matrix);
        this.calmRims.setColorAt(calm, this.color);
        calm++;
        continue;
      }
      if (filled >= MAX) continue;
      this.color.set(FAMILY_COLORS[family]);
      this.fills.setMatrixAt(filled, this.matrix);
      this.fills.setColorAt(filled, this.color);
      this.rims.setMatrixAt(filled, this.matrix);
      this.rims.setColorAt(filled, this.color);
      filled++;
    }
    this.fills.count = filled;
    this.rims.count = filled;
    this.dots.count = dotted;
    this.calmFills.count = calm;
    this.calmRims.count = calm;
    for (const mesh of [this.fills, this.rims, this.calmFills, this.calmRims, this.dots]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    this.setHovered(this.hoveredKey);
  }

  /** Brightens the tile under the pointer, if it is marked. */
  setHovered(key: string | null): void {
    this.hoveredKey = key;
    const family = key ? this.families.get(key) : undefined;
    if (!key || !family) {
      this.hover.visible = false;
      this.hoverRim.visible = false;
      return;
    }
    const [q, r] = key.split(",").map(Number);
    const { x, z } = axialToWorld({ q, r }, 1.0);
    const y = this.heightAt(q, r) + 0.016;
    const color = family === "sea" ? "#ffffff" : FAMILY_COLORS[family];
    (this.hover.material as THREE.MeshBasicMaterial).color.set(color);
    (this.hoverRim.material as THREE.MeshBasicMaterial).color.set(color);
    this.hover.position.set(x, y, z);
    this.hoverRim.position.set(x, y, z);
    this.hover.visible = true;
    this.hoverRim.visible = true;
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  dispose(): void {
    this.group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      (mesh.material as THREE.Material | undefined)?.dispose();
    });
  }
}
