import * as THREE from "three";

/**
 * Section 44.2: the camera stays on the board. The view's target stays inside the playable tiles' extent plus a margin,
 * the camera's angle above the ground and its turn stay in a range, and its zoom is held at the farthest distance that
 * keeps all four screen corners on the board's ground, for the window's shape, where it is (limitDistance). Pure
 * geometry (three's math, no renderer), so a test can check it at every limit.
 */

/** How far (metres) the view's target may go past the playable tiles' extent. */
export const TARGET_MARGIN = 80;
/** The camera's angle above the ground (degrees): never straight down at roofs, never low enough to see the horizon. */
export const MIN_ELEVATION_DEG = 35;
export const MAX_ELEVATION_DEG = 70;
/** How far (degrees) the player may turn the view either way from the game view's direction. */
export const TURN_DEG = 60;
/** The corners must land at least this far (metres) inside the board's edge. */
export const EDGE_INSET = 12;
/** The closest the camera may come (metres from the target). */
export const MIN_DISTANCE = 120;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export interface CameraLimits {
  /** Where the target may be. */
  region: Rect;
  minPolar: number;
  maxPolar: number;
  minAzimuth: number;
  maxAzimuth: number;
  minDistance: number;
  maxDistance: number;
}

const ndc = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1]
] as const;

/** Puts the camera at `distance` from the target, at a polar angle (from straight up) and azimuth (OrbitControls'). */
export function placeCamera(camera: THREE.PerspectiveCamera, target: THREE.Vector3, distance: number, polar: number, azimuth: number): void {
  camera.position.set(
    target.x + distance * Math.sin(polar) * Math.sin(azimuth),
    target.y + distance * Math.cos(polar),
    target.z + distance * Math.sin(polar) * Math.cos(azimuth)
  );
  camera.lookAt(target);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
}

/** Where each screen corner's ray meets the ground plane at height y (null if it never comes down to it). */
export function cornerHits(camera: THREE.PerspectiveCamera, y = 0): (THREE.Vector3 | null)[] {
  const o = camera.position;
  return ndc.map(([x, z]) => {
    const p = new THREE.Vector3(x, z, 0.5).unproject(camera);
    const dir = p.sub(o).normalize();
    if (dir.y >= -1e-6) return null;
    const t = (y - o.y) / dir.y;
    return o.clone().addScaledVector(dir, t);
  });
}

/** True when all four corners land inside the board, EDGE_INSET from its edge (the ground they bound is then on it). */
export function cornersOnBoard(camera: THREE.PerspectiveCamera, board: Rect): boolean {
  const inside = (x: number, z: number) => x >= board.x0 + EDGE_INSET && x <= board.x1 - EDGE_INSET && z >= board.z0 + EDGE_INSET && z <= board.z1 - EDGE_INSET;
  return cornerHits(camera).every((h) => h !== null && inside(h.x, h.z));
}

/**
 * The farthest distance, up to `wanted`, at which the camera at this target, angle and turn keeps its four corners on
 * the board (to within a metre). Leaves the camera placed there.
 */
export function limitDistance(camera: THREE.PerspectiveCamera, target: THREE.Vector3, wanted: number, polar: number, azimuth: number, board: Rect): number {
  placeCamera(camera, target, wanted, polar, azimuth);
  if (cornersOnBoard(camera, board)) return wanted;
  let lo = MIN_DISTANCE;
  let hi = wanted;
  while (hi - lo > 1) {
    const mid = (lo + hi) / 2;
    placeCamera(camera, target, mid, polar, azimuth);
    if (cornersOnBoard(camera, board)) lo = mid;
    else hi = mid;
  }
  placeCamera(camera, target, lo, polar, azimuth);
  return lo;
}

/** The limits: the target's region (the playable extent plus TARGET_MARGIN), the angles, the turns and the zooms. */
export function cameraLimits(playable: Rect, gameAzimuth: number, maxDistance: number): CameraLimits {
  const deg = Math.PI / 180;
  return {
    region: { x0: playable.x0 - TARGET_MARGIN, x1: playable.x1 + TARGET_MARGIN, z0: playable.z0 - TARGET_MARGIN, z1: playable.z1 + TARGET_MARGIN },
    minPolar: Math.PI / 2 - MAX_ELEVATION_DEG * deg,
    maxPolar: Math.PI / 2 - MIN_ELEVATION_DEG * deg,
    minAzimuth: gameAzimuth - TURN_DEG * deg,
    maxAzimuth: gameAzimuth + TURN_DEG * deg,
    minDistance: MIN_DISTANCE,
    maxDistance
  };
}

/** Every combination of the limits' extremes (target corners, angles, turns), at a distance. */
export function extremes(l: CameraLimits, distance: number): { target: THREE.Vector3; distance: number; polar: number; azimuth: number }[] {
  const out: { target: THREE.Vector3; distance: number; polar: number; azimuth: number }[] = [];
  const turns = 8;
  for (const x of [l.region.x0, l.region.x1])
    for (const z of [l.region.z0, l.region.z1])
      for (const polar of [l.minPolar, l.maxPolar])
        for (let k = 0; k <= turns; k++) out.push({ target: new THREE.Vector3(x, 0, z), distance, polar, azimuth: l.minAzimuth + ((l.maxAzimuth - l.minAzimuth) * k) / turns });
  return out;
}
