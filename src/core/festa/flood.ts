import type { FestaBoard } from "./board";

/**
 * Section 42: the flood reach model, ported from tools/festa/pipeline/04_floods.py.
 *
 * Water starts in the Mandovi, the creek and the ponds and spreads over ground lower than its level. The level falls
 * with distance from that water (the water has to push along streets and fields), and only ground connected to the
 * water floods. `drop` is how far the player's builds lower the level at each cell (the actions, src/core/festa/rules.ts).
 */

export interface Hazard {
  /** Metres above mean sea level at the water's edge. */
  level: number;
  /** Metres the level loses per 100 m inland. */
  fallPer100m: number;
}

/** A home is flooded when the water at its footprint is deeper than this (metres). */
export const HOME_WET_DEPTH = 0.05;

/** The depth of water at every cell, in metres (0 where dry). */
export function floodDepth(board: FestaBoard, hazard: Hazard, drop?: Float32Array): Float32Array {
  const { W, H, heights, water0, distWater } = board;
  const n = W * H;
  const eff = new Float32Array(n);
  const k = hazard.fallPer100m / 100;
  for (let i = 0; i < n; i++) eff[i] = hazard.level - k * distWater[i] - (drop ? drop[i] : 0);
  // The wet cells connected (four ways, as scipy's ndimage.label) to the starting water.
  const seen = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;
  for (let i = 0; i < n; i++) {
    if (water0[i]) {
      seen[i] = 1;
      queue[tail++] = i;
    }
  }
  while (head < tail) {
    const i = queue[head++];
    const x = i % W;
    const push = (j: number) => {
      if (!seen[j] && heights[j] < eff[j]) {
        seen[j] = 1;
        queue[tail++] = j;
      }
    };
    if (x > 0) push(i - 1);
    if (x < W - 1) push(i + 1);
    if (i >= W) push(i - W);
    if (i < n - W) push(i + W);
  }
  const depth = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    // The river and the creek rise with the flood: a water cell's floor counts as -0.05 m, as in the pipeline.
    if (seen[i]) depth[i] = Math.max(eff[i] - Math.max(heights[i], -0.05), 0);
  }
  return depth;
}
