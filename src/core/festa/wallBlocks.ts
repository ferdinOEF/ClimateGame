/**
 * Section 46.4: how a wall's laterite blocks are laid along its line (pure: no renderer). The scene draws exactly these
 * blocks; tests/festa/walls.test.ts checks them.
 *
 * Each wall is one line of points (wallLines). Every point gets one base height: the highest ground on the stretches
 * either side of it (within half a block of the line), so the wall never sinks into a rise. Between two points the base runs straight, so the courses follow the line
 * with no step, and two walls that share an end point (neighbours) share its base: they join with no gap or step. Every
 * stretch between two points has all ROWS courses, laid in running bond: the even courses are whole blocks, the odd
 * courses start and end with a half block, so each course covers the whole stretch, end to end.
 */

export const WALL_COURSE = 0.4;
export const WALL_ROWS = 6;
export const WALL_BLOCK = 1.2;
export const WALL_THICK = 1.3;

export interface WallBlock {
  x: number;
  z: number;
  /** the block's foot (scene units, after the ground's exaggeration) */
  y: number;
  /** turned to the line's direction (radians, about the vertical) */
  ang: number;
  /** its length along the line */
  len: number;
  row: number;
  /** which stretch of the line it is on, and where along the whole line its two ends are (metres) */
  seg: number;
  from: number;
  to: number;
}

export interface WallCore {
  x: number;
  z: number;
  y: number;
  ang: number;
  len: number;
  height: number;
}

export interface WallLayout {
  blocks: WallBlock[];
  /** a base height for every point of the line */
  bases: number[];
  /** the mortar core behind the blocks, one per stretch, from the lowest ground up to the cap */
  cores: WallCore[];
  /** the line's whole length (metres) */
  length: number;
}

/**
 * Lays one wall line. `ground(x, z)` is the ground height there in scene units; `course` is a course's height in the
 * same units (WALL_COURSE times the scene's exaggeration).
 */
export function layWall(piece: [number, number][], ground: (x: number, z: number) => number, course = WALL_COURSE, joins?: Map<string, number>): WallLayout {
  const top = course * WALL_ROWS;
  const r = WALL_BLOCK / 2;
  // the highest ground along a stretch, its middle line and a block either side of it
  const highest = (k: number) => {
    const [ax, az] = piece[k];
    const [bx, bz] = piece[k + 1];
    const len = Math.hypot(bx - ax, bz - az);
    const nx = len > 0 ? -(bz - az) / len : 0;
    const nz = len > 0 ? (bx - ax) / len : 0;
    const steps = Math.max(2, Math.ceil(len / 0.5));
    let h = -Infinity;
    for (let i = 0; i <= steps; i++) {
      const x = ax + ((bx - ax) * i) / steps;
      const z = az + ((bz - az) * i) / steps;
      for (const o of [-r, 0, r]) h = Math.max(h, ground(x + nx * o, z + nz * o));
    }
    return h;
  };
  const high = piece.slice(0, -1).map((_, k) => highest(k));
  // a point's base is the highest ground on the stretches either side of it, so the straight base between two points
  // is above the ground all along (and a line of one point stands on that point's ground)
  const bases = piece.map(([x, z], k) => Math.max(k > 0 ? high[k - 1] : -Infinity, k < high.length ? high[k] : -Infinity, piece.length < 2 ? ground(x, z) : -Infinity, joins?.get(endKey(x, z)) ?? -Infinity));
  const blocks: WallBlock[] = [];
  const cores: WallCore[] = [];
  let along = 0;
  for (let k = 0; k + 1 < piece.length; k++) {
    const [ax, az] = piece[k];
    const [bx, bz] = piece[k + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 1e-6) continue;
    const ang = Math.atan2(-(bz - az), bx - ax);
    const baseAt = (f: number) => bases[k] + (bases[k + 1] - bases[k]) * f;
    const n = Math.max(1, Math.round(len / WALL_BLOCK));
    const L = len / n;
    for (let row = 0; row < WALL_ROWS; row++) {
      // the stretch's blocks in this course, as [start, end] along the stretch (metres)
      const spans: [number, number][] = [];
      if (row % 2 === 0 || n === 1) for (let i = 0; i < n; i++) spans.push([i * L, (i + 1) * L]);
      else {
        spans.push([0, L / 2]);
        for (let i = 0; i + 1 < n; i++) spans.push([(i + 0.5) * L, (i + 1.5) * L]);
        spans.push([len - L / 2, len]);
      }
      for (const [s0, s1] of spans) {
        const f = (s0 + s1) / 2 / len;
        blocks.push({ x: ax + (bx - ax) * f, z: az + (bz - az) * f, y: baseAt(f) + row * course, ang, len: s1 - s0, row, seg: k, from: along + s0, to: along + s1 });
      }
    }
    const low = Math.min(ground(ax, az), ground(bx, bz), ground((ax + bx) / 2, (az + bz) / 2));
    cores.push({ x: (ax + bx) / 2, z: (az + bz) / 2, y: low, ang, len, height: Math.max(bases[k], bases[k + 1]) + top - low });
    along += len;
  }
  return { blocks, bases, cores, length: along };
}

const endKey = (x: number, z: number) => `${x},${z}`;

/**
 * Lays every wall of the board (wallLines: by tile, its pieces). Where two walls share an end point (neighbours), both
 * take the higher of their two bases there, so they join with no step.
 */
export function layWalls(lines: [number, number][][][], ground: (x: number, z: number) => number, course = WALL_COURSE): WallLayout[][] {
  const joins = new Map<string, number>();
  const first = lines.map((pieces) => pieces.map((p) => layWall(p, ground, course)));
  lines.forEach((pieces, i) =>
    pieces.forEach((p, j) => {
      if (p.length < 2) return;
      for (const k of [0, p.length - 1]) {
        const key = endKey(p[k][0], p[k][1]);
        joins.set(key, Math.max(joins.get(key) ?? -Infinity, first[i][j].bases[k]));
      }
    })
  );
  return lines.map((pieces) => pieces.map((p) => layWall(p, ground, course, joins)));
}

/** The longest stretch of the line (metres) that one course of the layout leaves uncovered, ends included. */
export function longestGap(layout: WallLayout, row: number): number {
  const spans = layout.blocks.filter((b) => b.row === row).map((b) => [b.from, b.to] as [number, number]).sort((a, b) => a[0] - b[0]);
  let reach = 0;
  let gap = 0;
  for (const [a, b] of spans) {
    gap = Math.max(gap, a - reach);
    reach = Math.max(reach, b);
  }
  return Math.max(gap, layout.length - reach);
}
