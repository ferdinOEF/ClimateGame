import * as THREE from "three";
import type { BuildFamily } from "@core/buildableTiles";
import { axialToWorld } from "@core/hex";

/**
 * Section 48.2, option C: the tiles where a build fits, coloured by what fits (core/buildableTiles.ts decides; this
 * only draws). A rim and a 16% fill per tile, in one instanced draw each; a sea tile that takes only a sea defense has
 * a faint dotted rim instead. The tile under the pointer is drawn brighter. Hidden while a storm plays.
 */
export const FAMILY_COLORS: Record<Exclude<BuildFamily, "sea">, string> = {
  gold: "#ffd166",
  jade: "#4de09e",
  sky: "#8fd3ff",
  white: "#ffffff"
};

const FILL_OPACITY = 0.16;
const RIM_OPACITY = 0.85;
const MAX = 1600;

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
    const dotMaterial = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    this.dots = new THREE.InstancedMesh(dottedRing(0.95, 0.06), dotMaterial, MAX);
    for (const mesh of [this.fills, this.rims, this.dots]) {
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      this.group.add(mesh);
    }
    this.fills.renderOrder = 3;
    this.rims.renderOrder = 3.1;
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
  update(families: Map<string, BuildFamily>): void {
    let signature = "";
    for (const [key, family] of families) signature += `${key}${family[0]};`;
    if (signature === this.signature) return;
    this.signature = signature;
    this.families = families;
    let filled = 0;
    let dotted = 0;
    for (const [key, family] of families) {
      const [q, r] = key.split(",").map(Number);
      const { x, z } = axialToWorld({ q, r }, 1.0);
      this.matrix.makeTranslation(x, this.heightAt(q, r) + 0.012, z);
      if (family === "sea") {
        if (dotted < MAX) this.dots.setMatrixAt(dotted++, this.matrix);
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
    for (const mesh of [this.fills, this.rims, this.dots]) {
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
