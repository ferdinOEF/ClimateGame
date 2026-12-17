import * as THREE from "three";
import { axialToWorld, type AxialCoord } from "@core/hex";

/**
 * Section 48.7 (owner decision of 17 December 2026): the forecast lives on the board. Ghost water, a pale blue hex
 * that breathes softly, lies on every tile with a home the next storm would hit as the board stands (the HUD's
 * "Homes at risk", `ActionRun.homesAtRiskKeys`), so it shrinks as the player builds. It shows while the Coming up card
 * is up, and again when the HUD's "Homes at risk" is pressed.
 */
const GHOST = new THREE.Color("#9ccbe8");
const LIFT = 0.07;

export class GhostWater {
  readonly mesh: THREE.InstancedMesh;
  /** Section 48.7: the red outline round each flooded home's tile (only for the storm's flood marks). */
  readonly outline: THREE.InstancedMesh | null;
  private readonly material: THREE.MeshBasicMaterial;
  private readonly scratch = new THREE.Matrix4();
  private readonly capacity: number;
  private visible = false;
  private readonly breathe: boolean;

  constructor(
    capacity: number,
    private readonly heightAt: (coord: AxialCoord) => number,
    private readonly reducedMotion = false,
    options: { color?: string; outline?: string; breathe?: boolean } = {}
  ) {
    this.capacity = capacity;
    this.breathe = options.breathe ?? true;
    const geometry = new THREE.CircleGeometry(0.9, 6);
    geometry.rotateX(-Math.PI / 2);
    geometry.rotateY(Math.PI / 2);
    this.material = new THREE.MeshBasicMaterial({ color: options.color ? new THREE.Color(options.color) : GHOST, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    if (options.outline) {
      const ring = new THREE.RingGeometry(0.84, 0.97, 6);
      ring.rotateX(-Math.PI / 2);
      ring.rotateY(Math.PI / 2);
      this.outline = new THREE.InstancedMesh(ring, new THREE.MeshBasicMaterial({ color: new THREE.Color(options.outline), depthWrite: false, transparent: true, opacity: 0.95 }), capacity);
      this.outline.count = 0;
      this.outline.visible = false;
      this.outline.renderOrder = 5;
      this.outline.raycast = () => {};
    } else this.outline = null;
    this.mesh = new THREE.InstancedMesh(geometry, this.material, capacity);
    this.mesh.count = 0;
    this.mesh.visible = false;
    this.mesh.renderOrder = 4;
    this.mesh.raycast = () => {};
  }

  /** The tiles ("q,r") to cover, or null to take the ghost water away. */
  show(keys: readonly string[] | null): void {
    this.visible = keys !== null && keys.length > 0;
    this.mesh.visible = this.visible;
    if (this.outline) this.outline.visible = this.visible;
    if (!keys) {
      this.mesh.count = 0;
      if (this.outline) this.outline.count = 0;
      return;
    }
    const tiles = [...new Set(keys)].slice(0, this.capacity);
    tiles.forEach((key, i) => {
      const [q, r] = key.split(",").map(Number);
      const { x, z } = axialToWorld({ q, r }, 1.0);
      this.scratch.makeTranslation(x, this.heightAt({ q, r }) + LIFT, z);
      this.mesh.setMatrixAt(i, this.scratch);
      this.outline?.setMatrixAt(i, this.scratch);
    });
    this.mesh.count = tiles.length;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.outline) {
      this.outline.count = tiles.length;
      this.outline.instanceMatrix.needsUpdate = true;
    }
  }

  get showing(): boolean {
    return this.visible;
  }

  /** It breathes: a slow rise and fall of its opacity (still with reduced motion). */
  tick(nowMs: number): void {
    if (!this.visible || !this.breathe) return;
    this.material.opacity = this.reducedMotion ? 0.5 : 0.42 + 0.14 * Math.sin(nowMs / 700);
  }

  dispose(): void {
    this.outline?.geometry.dispose();
    (this.outline?.material as THREE.Material | undefined)?.dispose();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
