/**
 * Section 42: the Festa do Povo edition's board, from the pipeline's files (tools/festa/pipeline, public/festa/).
 *
 * Pure data and arithmetic: no renderer, no DOM, no network. The caller loads `scene.json` and `height.bin` (the game
 * by fetch, the server, the tests and the tools from disk) and hands them to `prepareBoard`, which works out once what
 * every flood needs: which cells are water at the start, how far each cell is from that water, how far from the Ourem
 * creek, the cells under each building and under the Festa ground, and which tiles take which action.
 */

/** The parts of public/festa/scene.json the rules read (the renderer reads the rest). */
export interface FestaSceneData {
  W: number;
  H: number;
  /** Metres per grid cell, east and south. */
  PX: number;
  PZ: number;
  /** [x, z, width, depth, height, rotation, roof, wall, roof colour, ground height, kind] in metres. */
  buildings: [number, number, number, number, number, number, string, string, string, number, string][];
  /** [x, z, type]: the 28 m hex tiles of the play zone. */
  tiles: [number, number, string][];
  fest: { tri: [number, number][]; stage: [number, number]; centre: [number, number]; h: number };
  /** The Ourem creek's traced centre line, in metres. */
  creek: [number, number][];
  /**
   * Section 44.3: on each side of the creek, where the mud bank meets dry land (03_scene_data.py), as runs of [x, z]
   * points in metres. West is creekSide 1.
   */
  bankTop?: { west: [number, number][][]; east: [number, number][][] };
  /** Section 44.5: the bank tiles whose standing mangrove fringe covers most of their mud edge (03_scene_data.py). */
  mangroveStanding?: number[];
  /** Section 45.11: the bridges over the creek and the river (03_scene_data.py); a and b are the deck's two ends. */
  bridges?: { name: string | null; a: number[]; b: number[] }[];
}

export type ActionKind = "mangrove" | "khazan" | "desilt" | "wall";

/** Every action, in the order the cards list them. */
export const ACTION_KINDS: readonly ActionKind[] = ["mangrove", "wall", "khazan", "desilt"];

/**
 * The tile type each action needs (Section 42.1; Section 43.2 added the wall): a bank takes mangroves or a wall, khazan
 * land a khazan, the creek desilting. Nothing else is buildable.
 */
export const ACTION_TILE: Record<ActionKind, string> = { mangrove: "bank", wall: "bank", khazan: "khazan", desilt: "creek" };

/** The tile type an action is built on, back to its first action (a bank's first is mangroves). */
export function actionForTile(type: string): ActionKind | null {
  if (type === "bank") return "mangrove";
  if (type === "khazan") return "khazan";
  if (type === "creek") return "desilt";
  return null;
}

/** Every action a tile type takes (a bank: mangroves or a wall). */
export function actionsForTile(type: string): ActionKind[] {
  return (Object.keys(ACTION_TILE) as ActionKind[]).filter((k) => ACTION_TILE[k] === type).sort((a, b) => ACTION_KINDS.indexOf(a) - ACTION_KINDS.indexOf(b));
}

/**
 * A build, as a plan holds it (Section 43.2): the tile index for the tile's first action, the tile index plus WALL for a
 * wall on a bank. One number a build keeps the plan, the server's replay and the stored rows as they were.
 */
export const WALL = 1 << 16;

/** The tile a build stands on. */
export function buildTile(build: number): number {
  return build >= WALL ? build - WALL : build;
}

/** The build that puts `kind` on `tile`. */
export function buildOf(tile: number, kind: ActionKind): number {
  return kind === "wall" ? tile + WALL : tile;
}

/** What a build is, or null when its tile cannot take it (or it is a gap, -1). */
export function buildKind(board: { tiles: { type: string; action: ActionKind | null }[] }, build: number): ActionKind | null {
  if (build < 0) return null;
  const t = board.tiles[buildTile(build)];
  if (!t || !t.action) return null;
  if (build >= WALL) return t.type === ACTION_TILE.wall ? "wall" : null;
  // Section 44.5: on a bank with standing mangroves the only build is a wall (tile plus WALL); planting is not offered
  return t.action === "wall" ? null : t.action;
}

/**
 * Homes by the creek (Section 42.2): buildings whose centre is at most this far (metres) from the creek's centre line.
 * The floods also reach the Mandovi's own shore and its islands, where no action reaches; those are not in the game.
 */
export const HOMES_BY_CREEK = 150;

/** Section 44.1: a home counts only if some of its footprint is at most this far (metres) from the Festa's centre. */
export const HOMES_NEAR_FESTA = 300;

/** A building whose footprint reaches ground lower than this (metres) stands on the mud bank or the river's edge. */
export const HOME_GROUND_MIN = 0.5;

/** The tiles are 28 m across, flat to flat (03_scene_data.py). */
export const TILE_ACROSS = 28;
export const TILE_RADIUS = TILE_ACROSS / Math.sqrt(3);

/** A stable random number per building (the viewer's HS), so every render and every rule sees the same house. */
export function buildingRandom(b: { 0: number; 1: number }, k: number): number {
  const v = Math.sin(b[0] * 12.9898 + b[1] * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
}

/** A building's footprint as drawn (the viewer widens or narrows each house by its own random number). */
export function footprintOf(b: FestaSceneData["buildings"][number]): { x: number; z: number; w: number; d: number; rot: number } {
  let w = b[2];
  let d = b[3];
  if (b[6] === "hip") {
    w *= 0.75 + buildingRandom(b, 3) * 0.6;
    d *= 0.75 + buildingRandom(b, 4) * 0.6;
  } else if (b[10] === "podium") {
    w *= 1.12;
    d *= 1.12;
  }
  return { x: b[0], z: b[1], w, d, rot: b[5] };
}

export interface FestaBoard {
  W: number;
  H: number;
  PX: number;
  PZ: number;
  /** Ground height in metres, row major (z then x). */
  heights: Float32Array;
  /** 1 where water stands at the start: the Mandovi, the creek channel, the ponds (height below -0.3 m). */
  water0: Uint8Array;
  /** Distance in metres from the nearest starting water (scipy's distance_transform_edt, times PX, as 04_floods.py). */
  distWater: Float32Array;
  /** Distance in metres from the creek's centre line. */
  distCreek: Float32Array;
  /** Which side of the creek's centre line each cell is on (1 or -1; Section 43.2, for a wall's "behind"). */
  creekSide: Int8Array;
  /** Every building's grid cells (index = the building's place in scene.buildings). */
  footprints: Int32Array[];
  /** 1 for a building by the creek (HOMES_BY_CREEK). */
  inPlayZone: Uint8Array;
  /**
   * 1 for a building on land. The pipeline draws a few buildings with an edge over the creek's mud bank or the river's
   * edge (ground from -0.22 to 0.32 m; every other building's lowest ground is 0.65 m or more): no action can keep
   * ground at river level dry, so those are not homes (Section 42.2).
   */
  onLand: Uint8Array;
  /** The cells inside the Festa ground triangle. */
  festCells: Int32Array;
  /**
   * Every tile. Section 44.1: only `playable` tiles take an action (their `action` and `actions`); every other tile has
   * none, and nothing can be built there.
   */
  tiles: { x: number; z: number; type: string; playable: boolean; standing: boolean; action: ActionKind | null; actions: ActionKind[] }[];
  /** Section 44.5: the playable banks with standing mangroves, in tile order. */
  standing: number[];
  /** Section 44.3: each tile's wall line (wallLines; empty but for banks). */
  walls: [number, number][][][];
  /** Section 46.1: the creek side the Festa stands on (creekSide's 1 or -1). */
  festaSide: 1 | -1;
  /** Section 46.1: the three banks in front of the Festa (frontBanks), in order along the creek. */
  front: number[];
  scene: FestaSceneData;
}

/**
 * Section 46.2 (owner decision of 6 December): the khazans, five tiles only. Each is khazan land in the game (1386, a
 * bank in scene.json, and the four open land tiles); nothing stands there at the start, the player builds each one.
 * Every other khazan tile of scene.json is switched off.
 */
export const KHAZAN_TILES: readonly number[] = [1386, 1387, 1388, 1441, 1442];
const KHAZANS = new Set(KHAZAN_TILES);

/**
 * Section 46.2: the playable stretch of the Ourem creek starts at this bridge (scene.json bridges[1], the narrow road
 * bridge north of the Festa) and ends level with this khazan tile. Nothing north of the bridge is playable.
 */
export const STRETCH_BRIDGE = 1;
export const STRETCH_END_TILE = 1441;
/** A tile whose place along the creek is at most this far (metres) before the bridge still counts (half a tile, 28 m across). */
export const STRETCH_MARGIN = TILE_ACROSS / 2;

/** Section 46.2: a tile's type in the game: scene.json's own, but khazan land on the five khazan tiles. */
export function gameTileType(scene: FestaSceneData, i: number): string {
  if (KHAZANS.has(i)) return "khazan";
  const type = scene.tiles[i][2];
  return type === "khazan" ? "land" : type;
}

/** Section 46.2: the playable stretch's two ends, as places along the creek (metres from its start). */
export function stretchOf(scene: FestaSceneData): { from: number; to: number } {
  const br = scene.bridges?.[STRETCH_BRIDGE];
  const end = scene.tiles[STRETCH_END_TILE];
  if (!br || !end) throw new Error("Festa board: scene.json has no bridge or end tile for the playable stretch");
  const from = alongCreek(scene.creek, (br.a[0] + br.b[0]) / 2, (br.a[1] + br.b[1]) / 2).s - STRETCH_MARGIN;
  const to = alongCreek(scene.creek, end[0], end[1]).s;
  return { from, to };
}

/**
 * Section 46.2 (owner decision): which tiles are playable. Only the Festa's side of the creek is in play: the creek tiles
 * whose place along the creek lies in the stretch (stretchOf), the bank tiles on the Festa's side in it, and the five
 * khazans. The far bank counts as safe in this game: none of its banks is buildable.
 */
export function playableTiles(scene: FestaSceneData): boolean[] {
  const { from, to } = stretchOf(scene);
  const festa = alongCreek(scene.creek, scene.fest.centre[0], scene.fest.centre[1]).side;
  return scene.tiles.map(([x, z], i) => {
    const type = gameTileType(scene, i);
    if (type === "khazan") return true;
    if (type !== "creek" && type !== "bank") return false;
    const a = alongCreek(scene.creek, x, z);
    if (a.s < from || a.s > to) return false;
    return type === "creek" || a.side === festa;
  });
}

/**
 * The exact Euclidean distance transform (Felzenszwalb and Huttenlocher), in cells: for every cell, the distance to the
 * nearest cell where `source` is 1. The same numbers as scipy.ndimage.distance_transform_edt(~source).
 */
export function distanceTransform(source: Uint8Array, W: number, H: number): Float32Array {
  const INF = 1e20;
  const f = new Float64Array(Math.max(W, H));
  const d = new Float64Array(Math.max(W, H));
  const v = new Int32Array(Math.max(W, H));
  const z = new Float64Array(Math.max(W, H) + 1);
  const grid = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) grid[i] = source[i] ? 0 : INF;
  const pass = (n: number) => {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
    }
  };
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) f[y] = grid[y * W + x];
    pass(H);
    for (let y = 0; y < H; y++) grid[y * W + x] = d[y];
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) f[x] = grid[y * W + x];
    pass(W);
    for (let x = 0; x < W; x++) grid[y * W + x] = d[x];
  }
  const out = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) out[i] = Math.sqrt(grid[i]);
  return out;
}

/** Section 44.3: a bank tile's wall reaches at most this far (metres, along the creek) either side of its centre. */
export const WALL_HALF_SPAN = 21;

/** Where a point is along the creek's centre line (metres from its start) and which side it is on (1 west, -1 east). */
export function alongCreek(creek: [number, number][], x: number, z: number): { s: number; side: 1 | -1 } {
  let best = Infinity;
  let at = 0;
  let side: 1 | -1 = 1;
  let run = 0;
  for (let k = 0; k + 1 < creek.length; k++) {
    const [ax, az] = creek[k];
    const [bx, bz] = creek[k + 1];
    const vx = bx - ax;
    const vz = bz - az;
    const L2 = vx * vx + vz * vz;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2));
    const d = Math.hypot(x - ax - t * vx, z - az - t * vz);
    if (d < best) {
      best = d;
      at = run + t * Math.sqrt(L2);
      side = vx * (z - az) - vz * (x - ax) >= 0 ? 1 : -1;
    }
    run += Math.sqrt(L2);
  }
  return { s: at, side };
}

/**
 * Section 46.4: one side's bank top as one continuous line, in order along the creek. The pipeline traced the bank top
 * in runs, cut wherever a building's footprint touched it; here the runs are joined end to end in order along the creek
 * and every gap between them is bridged straight, so a wall passes in front of a building rather than stopping at it.
 * Where two runs overlap along the creek, the one nearer the creek's centre line is kept.
 */
export function bankLine(scene: FestaSceneData, runs: [number, number][][]): { x: number; z: number; s: number }[] {
  const dist = (x: number, z: number) => {
    let best = Infinity;
    for (let k = 0; k + 1 < scene.creek.length; k++) best = Math.min(best, segmentDistance(x, z, scene.creek[k][0], scene.creek[k][1], scene.creek[k + 1][0], scene.creek[k + 1][1]));
    return best;
  };
  const items = runs
    .map((run) => {
      let pts = run.map(([x, z]) => ({ x, z, s: alongCreek(scene.creek, x, z).s }));
      if (pts.length > 1 && pts[pts.length - 1].s < pts[0].s) pts = pts.reverse();
      return { pts, lo: Math.min(...pts.map((p) => p.s)), hi: Math.max(...pts.map((p) => p.s)), d: pts.reduce((sum, p) => sum + dist(p.x, p.z), 0) / pts.length };
    })
    .filter((r) => r.pts.length > 0);
  // nearest the creek first: a run that overlaps one already kept is left out
  const kept: typeof items = [];
  for (const r of [...items].sort((a, b) => a.d - b.d)) if (!kept.some((k) => r.lo < k.hi && r.hi > k.lo)) kept.push(r);
  return kept.sort((a, b) => a.lo - b.lo).flatMap((r) => r.pts);
}

/**
 * Section 44.3: each bank tile's wall, as runs of [x, z] points on its side's bank top. The bank tiles of a side share
 * that side's bank top out along the creek: a tile takes the stretch from halfway to the bank tile before it to halfway
 * to the one after (at most WALL_HALF_SPAN from its own place), so neighbouring walls meet end to end. Section 46.4: on
 * the side's continuous bank line (bankLine), so each wall is one piece with no gap, and neighbours share their ends.
 * Empty for a tile that is not a bank, or where its stretch lies beyond either end of the bank line.
 */
export function wallLines(scene: FestaSceneData): [number, number][][][] {
  const out: [number, number][][][] = scene.tiles.map(() => []);
  const top = scene.bankTop;
  if (!top) return out;
  const banks = scene.tiles.flatMap(([x, z, type], i) => (type === "bank" ? [{ i, ...alongCreek(scene.creek, x, z) }] : []));
  for (const [name, sideOf] of [["west", 1], ["east", -1]] as const) {
    const line = [bankLine(scene, top[name])];
    const mine = banks.filter((b) => b.side === sideOf).sort((a, b) => a.s - b.s);
    mine.forEach((b, k) => {
      const lo = Math.max(b.s - WALL_HALF_SPAN, k > 0 ? (mine[k - 1].s + b.s) / 2 : -Infinity);
      const hi = Math.min(b.s + WALL_HALF_SPAN, k + 1 < mine.length ? (b.s + mine[k + 1].s) / 2 : Infinity);
      out[b.i] = clipAlong(line, lo, hi);
    });
  }
  return out;
}

/** The parts of the runs whose along-creek place is between lo and hi, cut exactly at lo and hi. */
function clipAlong(runs: { x: number; z: number; s: number }[][], lo: number, hi: number): [number, number][][] {
  const pieces: [number, number][][] = [];
  const at = (p: { x: number; z: number; s: number }, q: { x: number; z: number; s: number }, s: number): [number, number] => {
    const t = (s - p.s) / (q.s - p.s);
    return [p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t];
  };
  for (const run of runs) {
    let cur: [number, number][] = [];
    const flush = () => {
      if (cur.length > 1) pieces.push(cur);
      cur = [];
    };
    for (let k = 0; k + 1 < run.length; k++) {
      const p = run[k];
      const q = run[k + 1];
      const pin = p.s >= lo && p.s <= hi;
      const qin = q.s >= lo && q.s <= hi;
      if (pin && !cur.length) cur.push([p.x, p.z]);
      if (pin && qin) cur.push([q.x, q.z]);
      else if (pin && !qin) {
        cur.push(at(p, q, q.s > hi ? hi : lo));
        flush();
      } else if (!pin && qin) {
        flush();
        cur.push(at(p, q, p.s < lo ? lo : hi), [q.x, q.z]);
      } else if ((p.s < lo && q.s > hi) || (p.s > hi && q.s < lo)) {
        flush();
        pieces.push([at(p, q, p.s < lo ? lo : hi), at(p, q, p.s < lo ? hi : lo)]);
      }
    }
    flush();
  }
  return pieces;
}

/**
 * Section 46.1: the banks in front of the Festa. The bank tiles on the Festa's side of the creek whose place along the
 * creek lies within the plaza triangle's own stretch along the creek (fest.tri, each corner's place), so their bank top
 * faces the Festa ground. In order along the creek. On the board of 6 December: 798, 851 and 903.
 */
export function frontBanks(scene: FestaSceneData): number[] {
  const festa = alongCreek(scene.creek, scene.fest.centre[0], scene.fest.centre[1]);
  const span = scene.fest.tri.map(([x, z]) => alongCreek(scene.creek, x, z).s);
  const lo = Math.min(...span);
  const hi = Math.max(...span);
  return scene.tiles
    .flatMap(([x, z, type], i) => (type === "bank" ? [{ i, ...alongCreek(scene.creek, x, z) }] : []))
    .filter((b) => b.side === festa.side && b.s >= lo && b.s <= hi)
    .sort((a, b) => a.s - b.s)
    .map((b) => b.i);
}

export function segmentDistance(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(px - ax - t * vx, pz - az - t * vz);
}

function pointInTriangle(px: number, pz: number, tri: [number, number][]): boolean {
  const [[x1, z1], [x2, z2], [x3, z3]] = tri;
  const d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3);
  const a = ((z2 - z3) * (px - x3) + (x3 - x2) * (pz - z3)) / d;
  const b = ((z3 - z1) * (px - x3) + (x1 - x3) * (pz - z3)) / d;
  return a >= 0 && b >= 0 && 1 - a - b >= 0;
}

/** The cells (index z * W + x, centre at x * PX, z * PZ) under a rotated rectangle; at least the one under its centre. */
export function cellsUnder(fp: { x: number; z: number; w: number; d: number; rot: number }, W: number, H: number, PX: number, PZ: number): Int32Array {
  const c = Math.cos(fp.rot);
  const s = Math.sin(fp.rot);
  const r = Math.hypot(fp.w, fp.d) / 2;
  const out: number[] = [];
  const x0 = Math.max(0, Math.floor((fp.x - r) / PX));
  const x1 = Math.min(W - 1, Math.ceil((fp.x + r) / PX));
  const z0 = Math.max(0, Math.floor((fp.z - r) / PZ));
  const z1 = Math.min(H - 1, Math.ceil((fp.z + r) / PZ));
  for (let gz = z0; gz <= z1; gz++) {
    for (let gx = x0; gx <= x1; gx++) {
      const dx = gx * PX - fp.x;
      const dz = gz * PZ - fp.z;
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      if (Math.abs(lx) <= fp.w / 2 && Math.abs(lz) <= fp.d / 2) out.push(gz * W + gx);
    }
  }
  if (!out.length) {
    const gx = Math.min(W - 1, Math.max(0, Math.round(fp.x / PX)));
    const gz = Math.min(H - 1, Math.max(0, Math.round(fp.z / PZ)));
    out.push(gz * W + gx);
  }
  return Int32Array.from(out);
}

/** Everything the floods need, worked out once from the pipeline's files. */
export function prepareBoard(scene: FestaSceneData, heights: Float32Array): FestaBoard {
  const { W, H, PX, PZ } = scene;
  if (heights.length !== W * H) throw new Error(`Festa board: height.bin has ${heights.length} cells, scene.json says ${W * H}`);
  const water0 = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) water0[i] = heights[i] < -0.3 ? 1 : 0;
  const cells = distanceTransform(water0, W, H);
  const distWater = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) distWater[i] = cells[i] * PX;
  const distCreek = new Float32Array(W * H);
  const creekSide = new Int8Array(W * H);
  const creek = scene.creek;
  for (let gz = 0; gz < H; gz++) {
    for (let gx = 0; gx < W; gx++) {
      let best = Infinity;
      let side = 1;
      for (let k = 0; k + 1 < creek.length; k++) {
        const dd = segmentDistance(gx * PX, gz * PZ, creek[k][0], creek[k][1], creek[k + 1][0], creek[k + 1][1]);
        if (dd < best) {
          best = dd;
          const vx = creek[k + 1][0] - creek[k][0];
          const vz = creek[k + 1][1] - creek[k][1];
          side = vx * (gz * PZ - creek[k][1]) - vz * (gx * PX - creek[k][0]) >= 0 ? 1 : -1;
        }
      }
      distCreek[gz * W + gx] = best;
      creekSide[gz * W + gx] = side;
    }
  }
  const footprints = scene.buildings.map((b) => cellsUnder(footprintOf(b), W, H, PX, PZ));
  const fest: number[] = [];
  const tri = scene.fest.tri;
  const xs = tri.map((p) => p[0]);
  const zs = tri.map((p) => p[1]);
  for (let gz = Math.floor(Math.min(...zs) / PZ); gz <= Math.ceil(Math.max(...zs) / PZ); gz++) {
    for (let gx = Math.floor(Math.min(...xs) / PX); gx <= Math.ceil(Math.max(...xs) / PX); gx++) {
      if (gx >= 0 && gx < W && gz >= 0 && gz < H && pointInTriangle(gx * PX, gz * PZ, tri)) fest.push(gz * W + gx);
    }
  }
  const playable = playableTiles(scene);
  // Section 44.5: a playable bank with standing mangroves offers only the wall ("Cut the mangroves and build a wall")
  const standingSet = new Set(scene.mangroveStanding ?? []);
  const tiles = scene.tiles.map(([x, z], i) => {
    const type = gameTileType(scene, i);
    const standing = playable[i] && type === "bank" && standingSet.has(i);
    const actions = !playable[i] ? [] : standing ? (["wall"] as ActionKind[]) : actionsForTile(type);
    return { x, z, type, playable: playable[i], standing, action: actions[0] ?? null, actions };
  });
  const standing = tiles.flatMap((t, i) => (t.standing ? [i] : []));
  const inPlayZone = new Uint8Array(scene.buildings.length);
  const [fx, fz] = scene.fest.centre;
  scene.buildings.forEach((b, i) => {
    const gx = Math.min(W - 1, Math.max(0, Math.round(b[0] / PX)));
    const gz = Math.min(H - 1, Math.max(0, Math.round(b[1] / PZ)));
    // by the creek (Section 42.2), and Section 44.1: some of its footprint near the Festa
    const nearFesta = [...footprints[i]].some((c) => Math.hypot((c % W) * PX - fx, Math.floor(c / W) * PZ - fz) <= HOMES_NEAR_FESTA);
    inPlayZone[i] = distCreek[gz * W + gx] <= HOMES_BY_CREEK && nearFesta ? 1 : 0;
  });
  const onLand = new Uint8Array(scene.buildings.length);
  footprints.forEach((cells, i) => {
    let low = Infinity;
    for (const c of cells) if (!water0[c]) low = Math.min(low, heights[c]);
    onLand[i] = low >= HOME_GROUND_MIN ? 1 : 0;
  });
  const festaSide = alongCreek(scene.creek, fx, fz).side;
  return { W, H, PX, PZ, heights, water0, distWater, distCreek, creekSide, footprints, inPlayZone, onLand, festCells: Int32Array.from(fest), tiles, standing, walls: wallLines(scene), festaSide, front: frontBanks(scene), scene };
}
