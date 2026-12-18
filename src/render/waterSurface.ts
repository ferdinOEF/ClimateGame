import * as THREE from "three";
import type { AxialCoord } from "@core/hex";
import { worldToAxial } from "@core/hex";
import { paletteColor } from "./palette";
import { skirtTiles } from "./boardSkirtManager";

/**
 * Section 48.1: the water is one surface.
 *
 * The sea, the Mandovi, the estuary and St Inez creek used to be drawn as hex prisms, each with its own colour
 * jitter and its own swell step, so the water read as a field of tiles. Now the water tiles are hidden (they stay in
 * the scene for clicks: a raycast ignores `visible`), and one plane at the water's height draws all of it:
 *
 *   - its colour comes from a texture baked once from the map, each water kind's colour blurred into the next, so
 *     there is no step where the sea meets the river or the estuary;
 *   - the texture's alpha is how near the shore a point is, which the shader turns into small waves running in to the
 *     land and a lighter shallow band;
 *   - a faint shimmer moves over the whole surface, never per tile.
 *
 * Nothing outside the board is dimmed or sunk: past the edge the surface simply goes on as sea.
 */

/** World units the surface reaches past the board on every side. */
const MARGIN = 40;
/** Texture pixels per world unit. */
const PX_PER_UNIT = 5;
/** The water's top, as the water tiles had it (terrain.json: coast, river and estuary are 0.3), a hair under it. */
export const WATER_Y = 0.298;

const WATER_KINDS = new Set(["coast", "river", "estuary"]);

/** The three water colours. The creek is river water; its own state is drawn over it (Section 48.4). */
export const WATER_COLORS: Record<string, string> = {
  coast: "#1F7385",
  river: "#2E86A6",
  estuary: "#2B7A7C"
};

/** A separable box blur over `channels` interleaved values per pixel, in place. */
function boxBlur(data: Float32Array, width: number, height: number, channels: number, radius: number): void {
  if (radius < 1) return;
  const tmp = new Float32Array(data.length);
  const span = radius * 2 + 1;
  for (let y = 0; y < height; y++) {
    for (let c = 0; c < channels; c++) {
      let sum = 0;
      for (let x = -radius; x <= radius; x++) sum += data[(y * width + Math.min(width - 1, Math.max(0, x))) * channels + c];
      for (let x = 0; x < width; x++) {
        tmp[(y * width + x) * channels + c] = sum / span;
        const add = Math.min(width - 1, x + radius + 1);
        const sub = Math.max(0, x - radius);
        sum += data[(y * width + add) * channels + c] - data[(y * width + sub) * channels + c];
      }
    }
  }
  for (let x = 0; x < width; x++) {
    for (let c = 0; c < channels; c++) {
      let sum = 0;
      for (let y = -radius; y <= radius; y++) sum += tmp[(Math.min(height - 1, Math.max(0, y)) * width + x) * channels + c];
      for (let y = 0; y < height; y++) {
        data[(y * width + x) * channels + c] = sum / span;
        const add = Math.min(height - 1, y + radius + 1);
        const sub = Math.max(0, y - radius);
        sum += tmp[(add * width + x) * channels + c] - tmp[(sub * width + x) * channels + c];
      }
    }
  }
}

export interface WaterSurfaceTile {
  coord: AxialCoord;
  terrainId: string;
  elevationM?: number;
  scenery?: boolean;
}

/** The world rectangle the surface covers: the board's tile centres, plus a margin. */
export function waterBounds(tiles: readonly { coord: AxialCoord }[], hexSize: number): { minX: number; maxX: number; minZ: number; maxZ: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const { coord } of tiles) {
    const x = hexSize * Math.sqrt(3) * (coord.q + coord.r / 2);
    const z = hexSize * 1.5 * coord.r;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  return { minX: minX - MARGIN, maxX: maxX + MARGIN, minZ: minZ - MARGIN, maxZ: maxZ + MARGIN };
}

/** The water texture's pixels and size. */
export interface WaterTexture {
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  width: number;
  height: number;
  bytes: Uint8Array;
}

/**
 * Section 51: the water texture, computed in phases (a `yield` between each), so the way in can hand the page back
 * between them (`buildWaterTexture`); `waterTextureNow` runs every phase at once.
 */
function* waterTexturePhases(tiles: readonly WaterSurfaceTile[], hexSize: number, openSeaWestFromRow?: number): Generator<void, WaterTexture> {
    const bounds = waterBounds(tiles, hexSize);
    const width = Math.ceil((bounds.maxX - bounds.minX) * PX_PER_UNIT);
    const height = Math.ceil((bounds.maxZ - bounds.minZ) * PX_PER_UNIT);

    // What each hex is: the board, then its skirt (which continues the edge), then open sea.
    // Section 51: keyed by number, not by string (one lookup per pixel on the way in).
    const num = (q: number, r: number): number => (q + 4096) * 8192 + (r + 4096);
    const kind = new Map<number, string>();
    for (const tile of tiles) kind.set(num(tile.coord.q, tile.coord.r), tile.terrainId);
    for (const tile of skirtTiles(tiles, 8, openSeaWestFromRow)) kind.set(num(tile.coord.q, tile.coord.r), tile.terrainId);

    const colors = new Map(Object.entries(WATER_COLORS).map(([id, hex]) => [id, new THREE.Color(hex)]));
    // r, g, b premultiplied by the water weight, the weight, and the land mask.
    const color = new Float32Array(width * height * 4);
    const land = new Float32Array(width * height);
    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        const x = bounds.minX + (px + 0.5) / PX_PER_UNIT;
        const z = bounds.minZ + (py + 0.5) / PX_PER_UNIT;
        const at = worldToAxial(x, z, hexSize);
        const id = kind.get(num(at.q, at.r)) ?? "coast";
        const i = py * width + px;
        if (WATER_KINDS.has(id)) {
          const c = colors.get(id)!;
          color[i * 4] = c.r;
          color[i * 4 + 1] = c.g;
          color[i * 4 + 2] = c.b;
          color[i * 4 + 3] = 1;
        } else land[i] = 1;
      }
    }
    // The kinds blend over about one and a half tiles, so a change of water is a change of tone, never an edge.
    const kindRadius = Math.round(PX_PER_UNIT * 0.75);
    yield;
    boxBlur(color, width, height, 4, kindRadius);
    boxBlur(color, width, height, 4, kindRadius);
    yield;
    // Near the shore (about a tile): the shallow band and the waves. Far from it (about four tiles): deeper water.
    const near = Float32Array.from(land);
    boxBlur(near, width, height, 1, Math.round(PX_PER_UNIT * 0.45));
    boxBlur(near, width, height, 1, Math.round(PX_PER_UNIT * 0.45));
    yield;
    const far = Float32Array.from(land);
    boxBlur(far, width, height, 1, Math.round(PX_PER_UNIT * 2));
    boxBlur(far, width, height, 1, Math.round(PX_PER_UNIT * 2));

    yield;
    const sea = colors.get("coast")!;
    const bytes = new Uint8Array(width * height * 4);
    const scratch = new THREE.Color();
    // Section 51: the same colours as before, with no object made per pixel (the way in builds this on the page's
    // thread).
    const shallow = new THREE.Color(0.55, 0.78, 0.74);
    const srgb = new THREE.Color();
    for (let i = 0; i < width * height; i++) {
      const w = color[i * 4 + 3];
      if (w > 1e-4) scratch.setRGB(color[i * 4] / w, color[i * 4 + 1] / w, color[i * 4 + 2] / w);
      else scratch.copy(sea);
      // Deeper away from land, a little paler in the shallows.
      const depth = 1 - Math.min(1, far[i] * 2.2);
      scratch.multiplyScalar(1 - 0.12 * depth).lerp(shallow, Math.min(1, near[i] * 1.6) * 0.18);
      // The colour texture is sRGB; three keeps colours linear, so convert back for the bytes.
      srgb.copy(scratch).convertLinearToSRGB();
      bytes[i * 4] = Math.round(Math.min(1, srgb.r) * 255);
      bytes[i * 4 + 1] = Math.round(Math.min(1, srgb.g) * 255);
      bytes[i * 4 + 2] = Math.round(Math.min(1, srgb.b) * 255);
      bytes[i * 4 + 3] = Math.round(Math.min(1, near[i] * 2) * 255);
    }
    return { bounds, width, height, bytes };
}

/** The water texture at once. */
export function waterTextureNow(tiles: readonly WaterSurfaceTile[], hexSize: number, openSeaWestFromRow?: number): WaterTexture {
  const phases = waterTexturePhases(tiles, hexSize, openSeaWestFromRow);
  for (;;) {
    const step = phases.next();
    if (step.done) return step.value;
  }
}

/** The water texture, handing the page back (`pause`) between its phases; null if `pause` says to stop. */
export async function buildWaterTexture(tiles: readonly WaterSurfaceTile[], hexSize: number, pause: () => Promise<boolean>, openSeaWestFromRow?: number): Promise<WaterTexture | null> {
  const phases = waterTexturePhases(tiles, hexSize, openSeaWestFromRow);
  for (;;) {
    const step = phases.next();
    if (step.done) return step.value;
    if (await pause()) return null;
  }
}

export class WaterSurface {
  readonly mesh: THREE.Mesh;
  private readonly texture: THREE.DataTexture;
  private readonly uniforms = { uTime: { value: 0 }, uMotion: { value: 1 } };

  constructor(tiles: readonly WaterSurfaceTile[], hexSize: number, openSeaWestFromRow?: number, prebuilt?: WaterTexture) {
    const { bounds, width, height, bytes } = prebuilt ?? waterTextureNow(tiles, hexSize, openSeaWestFromRow);
    this.texture = new THREE.DataTexture(bytes, width, height, THREE.RGBAFormat);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.needsUpdate = true;

    const geometry = new THREE.PlaneGeometry(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 1, 1);
    geometry.rotateX(-Math.PI / 2);
    // PlaneGeometry's v runs up the plane; after the rotation that is toward -z, while the texture's rows run with +z.
    const uv = geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    const material = new THREE.MeshStandardMaterial({ map: this.texture, roughness: 0.34, metalness: 0.05 });
    const uniforms = this.uniforms;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWaterWorld;")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWaterWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform float uTime;\nuniform float uMotion;\nvarying vec3 vWaterWorld;"
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          {
            float shore = diffuseColor.a;
            diffuseColor.a = 1.0;
            float t = uTime * uMotion;
            vec2 p = vWaterWorld.xz;
            // A faint shimmer, one surface: two slow crossing ripples.
            float ripple = sin(p.x * 2.3 + p.y * 1.1 + t * 0.9) * sin(p.y * 2.9 - p.x * 0.7 - t * 0.7);
            diffuseColor.rgb *= 1.0 + ripple * 0.035;
            // Small waves running in to the land, only in the shallow band.
            float wave = smoothstep(0.82, 1.0, sin(shore * 18.0 - t * 1.6 + ripple * 0.6));
            float band = smoothstep(0.12, 0.45, shore) * (1.0 - smoothstep(0.88, 1.0, shore));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.9), wave * band * 0.38);
          }`
        );
    };
    material.customProgramCacheKey = () => "water-surface-48";
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.set((bounds.minX + bounds.maxX) / 2, WATER_Y, (bounds.minZ + bounds.maxZ) / 2);
    this.mesh.receiveShadow = true;
    this.mesh.name = "water-surface";
    // Never a click target: the hidden water tiles answer clicks.
    this.mesh.raycast = () => {};
  }

  /** The shimmer and the shore waves. */
  tick(nowMs: number): void {
    this.uniforms.uTime.value = nowMs / 1000;
  }

  /** Reduced motion: the surface keeps its colours and stops moving. */
  setReducedMotion(reduced: boolean): void {
    this.uniforms.uMotion.value = reduced ? 0 : 1;
  }

  dispose(): void {
    this.texture.dispose();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
