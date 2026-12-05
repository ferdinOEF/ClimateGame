import { ACTION_KINDS, WALL, alongCreek, buildKind, buildTile, type ActionKind, type FestaBoard } from "./board";
import { FEST_WET_SHARE, floodDepth, festWetShare, footprintWet, type Hazard } from "./flood";

/**
 * Section 42: the Festa do Povo edition's game rules. One day: 15 actions, a high tide after action 5, and the tide,
 * the river and the rain together after action 15. Every number a player's result depends on is here, and every
 * screen reads it through the functions below, so the preview and the result are the same arithmetic.
 *
 * These are game rules ("In this game"), not science: real mangroves take years to grow, a khazan's storage and a
 * desilted creek's effect are simplified to a lower water level near them.
 */

export const ACTIONS = 15;
/** The floods come after these actions. */
export const FLOOD_AFTER = [5, 15] as const;
export type FloodIndex = 0 | 1;

/**
 * Hazard 1, the high tide; hazard 2, the tide, the river and the rain (Section 42.1). Section 42.2 tuned the high
 * tide from 2.33 m to 2.1 m: at 2.33 m five actions cannot keep every home by the creek dry; Section 43.4 lowered it to
 * 1.7 m with the new creek strip, so a mix of five can keep it (docs/qa/section42/tuning.md).
 */
export const HAZARDS: readonly [Hazard, Hazard] = [
  // Section 44.5: 2.0 m (at most the pipeline's 2.33 m), with the standing mangroves now protecting in the base
  { level: 2.0, fallPer100m: 1.0 },
  // Section 44 balance: 3.1 m (was 3.0), so a single kind of defence cannot keep the Festa dry on its own
  { level: 3.1, fallPer100m: 0.45 }
];

export interface ActionEffect {
  /** Metres from the tile within which it lowers the water level. */
  radius: number;
  /** The most this kind of action can lower the level anywhere, in each flood (metres). */
  cap: readonly [number, number];
  /** How much of the cap one tile gives at its own centre (several tiles of a kind add up towards the cap). */
  strength: number;
  /** Desilting acts along the creek: its effect fades to nothing this far from the creek (metres). */
  creekWidth?: number;
  /**
   * A wall acts only behind it (Section 43.2): on its own side of the creek, on ground no nearer the creek's centre line
   * than its tile less this many metres. Water still gets round its ends: past its reach it does nothing.
   */
  behind?: number;
}

/**
 * The four actions. Section 42.1 gave the reach (120, 250 and 300 m); Section 42.2 tuned every number, one change at
 * a time, until a perfect day exists while nothing built and any one kind alone lose; Section 43.4 tuned them again
 * with the creek strip and the wall, so any one kind alone floods the Festa with at most 3 stars, desilting helps
 * mostly in the second flood, and the median random day gets a star (docs/qa/section42/tuning.md).
 */
export const EFFECTS: Record<ActionKind, ActionEffect> = {
  // Section 44.5: a bank's mangroves act on their own stretch of bank and the streets right behind it (at 320 m, or
  // even 160 m, the standing ones filled the cap and planting more saved nothing)
  // Section 44 balance (tools/festa/tune44.ts): mangroves reach 95 m (was 70) so a planted bank keeps the homes just
  // behind it; khazans hold more in the big flood (1.3 m, was 0.9) but reach 470 m (was 520), so they help far from
  // the Festa and not at it; desilting (0.6 m, was 0.95) and walls (0.7 m, was 0.95) are weaker in the big flood
  mangrove: { radius: 95, cap: [1.2, 0.9], strength: 0.9 },
  khazan: { radius: 470, cap: [1.2, 1.3], strength: 0.7 },
  desilt: { radius: 500, cap: [0.05, 0.6], strength: 0.85, creekWidth: 260 },
  wall: { radius: 90, cap: [1.6, 0.7], strength: 1, behind: 6 }
};

/** Desilting done more than this many actions before a flood gives half its effect (silt builds back). */
export const SILT_BACK_AFTER = 8;

/**
 * Section 44.6 (owner decision, a game rule): a wall holds the water back, but the water has to go somewhere. It pushes
 * this share of what it holds (its cap in that flood) onto the opposite bank, across from it, and along its own bank
 * beyond the ends of its row. Khazans and mangroves push nothing.
 */
export const PUSH_SHARE = 0.6;
/** The pushed water fades to nothing this far (metres) from where it is pushed. */
export const PUSH_RADIUS = 110;
/** The share of the push that goes across the creek: on a straight, and on a full bend (the rest goes along). */
export const PUSH_ACROSS: readonly [number, number] = [0.3, 0.7];
/** A full bend: the creek turns this many degrees between PUSH_BEND_SPAN metres before and after the wall. */
export const PUSH_BEND_DEG = 60;
export const PUSH_BEND_SPAN = 60;
/** Water is pushed only onto ground this close (metres) to the creek's centre line. */
export const PUSH_NEAR_CREEK = 160;
/** Along the bank, the push starts this far (metres, along the creek) past the end wall's own place. */
export const PUSH_END_GAP = 14;

/** Points: 10 a home kept dry in each flood, 300 when the Festa ground stays dry in the second flood. */
export const POINTS_PER_HOME = 10;
export const POINTS_FESTA_DRY = 300;

/**
 * Section 44.7 (owner decision, a game rule): nature on the creek. Each playable bank holds life: most with mangroves
 * (standing or planted), some as bare mud (crabs and mudskippers), little behind a wall. Nature on the creek is the
 * playable banks' life now against their life with nothing built, as a percentage (100% with nothing built; planting
 * takes it above 100%). Desilting and khazans leave it as it is.
 */
export const NATURE_LIFE = { mangrove: 4, mud: 2, wall: 1 } as const;
/** Section 44.7: 10 points for each playable bank with mangroves at the end of the day. */
export const POINTS_PER_MANGROVE_BANK = 10;
/** Section 44.7: the third star, at least this share of the homes dry in the big flood. */
export const STAR_HOMES_SHARE = 0.85;
/** Section 44.7: five stars at most in a day. */
export const STAR_COUNT = 5;

/** A plan: the tile index (into scene.tiles) built at action 1, 2, 3... */
export type Plan = readonly number[];

/**
 * Why a build (a tile index, or a tile index plus WALL for a wall: board.ts) cannot be made now, or null when it can.
 * A tile takes one build: a bank with mangroves on it takes no wall, and the other way round.
 */
export function cannotBuild(board: FestaBoard, plan: Plan, build: number): "notBuildable" | "taken" | "noActionsLeft" | null {
  if (!buildKind(board, build)) return "notBuildable";
  const tile = buildTile(build);
  if (plan.some((b) => b >= 0 && buildTile(b) === tile)) return "taken";
  if (plan.length >= ACTIONS) return "noActionsLeft";
  return null;
}

/** How much one tile of a kind lowers the level at a distance (1 at the tile, 0 at the radius and beyond). */
function falloff(distance: number, radius: number): number {
  const t = distance / radius;
  return t >= 1 ? 0 : 1 - t * t;
}

/**
 * What one build of `kind` on `tile` gives at grid cell `i` (centre x, z), before the caps: its strength, the falloff
 * with distance, desilting's fade away from the creek, a wall's "behind it only". The search (tools/festa/search.ts)
 * calls this too, so the two cannot drift apart.
 */
export function giveAt(board: FestaBoard, kind: ActionKind, tile: number, i: number, x: number, z: number): number {
  const e = EFFECTS[kind];
  const t = board.tiles[tile];
  let a = e.strength * falloff(Math.hypot(x - t.x, z - t.z), e.radius);
  if (a <= 0) return 0;
  if (e.creekWidth) a *= Math.max(0, 1 - board.distCreek[i] / e.creekWidth);
  if (e.behind !== undefined) {
    const own = Math.min(board.H - 1, Math.max(0, Math.round(t.z / board.PZ))) * board.W + Math.min(board.W - 1, Math.max(0, Math.round(t.x / board.PX)));
    if (board.creekSide[i] !== board.creekSide[own] || board.distCreek[i] < board.distCreek[own] - e.behind) return 0;
  }
  return a;
}

/**
 * Section 44.5: how the standing mangroves count in a field. "kept" (the game): each playable bank with standing
 * mangroves counts as a built mangrove bank in every flood, unless a wall cut it down before that flood. "uncut": as if
 * no wall had cut them (for "Cut mangroves: the water reached N more homes"). "none": as if they had never stood (for
 * "Standing nature", the homes they really kept).
 */
export type StandingMode = "kept" | "uncut" | "none";

/** Whether a playable bank's standing mangroves are cut down before a flood (a wall built on it by then). */
export function standingCut(plan: Plan, tile: number, flood: FloodIndex): boolean {
  const upTo = plan.slice(0, FLOOD_AFTER[flood]);
  return upTo.includes(tile + WALL);
}

/**
 * How far the plan's builds lower the water at every cell in a flood. Each kind adds up towards its own cap
 * (1 - the product of what each tile leaves), so more tiles of one kind help less and less, and no one kind does all.
 * Only builds made before the flood count; desilting more than SILT_BACK_AFTER actions before it counts half. Section
 * 44.5: the standing mangroves count as built mangrove banks (StandingMode).
 */
export function dropField(board: FestaBoard, plan: Plan, flood: FloodIndex, standing: StandingMode = "kept", push = true): Float32Array {
  const { W, H, PX, PZ } = board;
  const n = W * H;
  const drop = new Float32Array(n);
  const floodAt = FLOOD_AFTER[flood];
  for (const kind of ACTION_KINDS) {
    const e = EFFECTS[kind];
    const cap = e.cap[flood];
    let remain: Float32Array | null = null;
    const apply = (tile: number, half: number) => {
      const t = board.tiles[tile];
      remain ??= new Float32Array(n).fill(1);
      const x0 = Math.max(0, Math.floor((t.x - e.radius) / PX));
      const x1 = Math.min(W - 1, Math.ceil((t.x + e.radius) / PX));
      const z0 = Math.max(0, Math.floor((t.z - e.radius) / PZ));
      const z1 = Math.min(H - 1, Math.ceil((t.z + e.radius) / PZ));
      for (let gz = z0; gz <= z1; gz++) {
        for (let gx = x0; gx <= x1; gx++) {
          const i = gz * W + gx;
          const a = giveAt(board, kind, tile, i, gx * PX, gz * PZ) * half;
          if (a > 0) remain[i] *= 1 - a;
        }
      }
    };
    if (kind === "mangrove" && standing !== "none") {
      for (const tile of board.standing) if (standing === "uncut" || !standingCut(plan, tile, flood)) apply(tile, 1);
    }
    plan.forEach((build, index) => {
      const action = index + 1;
      if (buildKind(board, build) !== kind || action > floodAt) return;
      apply(buildTile(build), kind === "desilt" && floodAt - action > SILT_BACK_AFTER ? 0.5 : 1);
    });
    if (remain) {
      const r: Float32Array = remain;
      for (let i = 0; i < n; i++) if (r[i] < 1) drop[i] += cap * (1 - r[i]);
    }
  }
  // Section 44.6: the walls' push raises the water where it goes (a negative drop)
  if (push) {
    const sources = pushSources(board, plan, flood);
    if (sources.length) {
      const { s: along } = creekPlaces(board);
      for (const src of sources) {
        const x0 = Math.max(0, Math.floor((src.x - PUSH_RADIUS) / PX));
        const x1 = Math.min(W - 1, Math.ceil((src.x + PUSH_RADIUS) / PX));
        const z0 = Math.max(0, Math.floor((src.z - PUSH_RADIUS) / PZ));
        const z1 = Math.min(H - 1, Math.ceil((src.z + PUSH_RADIUS) / PZ));
        for (let gz = z0; gz <= z1; gz++) {
          for (let gx = x0; gx <= x1; gx++) {
            const i = gz * W + gx;
            drop[i] -= pushAt(board, src, i, gx * PX, gz * PZ, along[i]);
          }
        }
      }
    }
  }
  return drop;
}

/** Section 44.6: one place a wall's water is pushed to. */
export interface PushSource {
  x: number;
  z: number;
  /** The creek side the water goes to (creekSide). */
  side: 1 | -1;
  /** Metres it raises the level at the source (fading to 0 at PUSH_RADIUS). */
  amount: number;
  /** Along the bank: only past this place along the creek, below (-1) or above (1) it. */
  beyond?: { s: number; dir: 1 | -1 };
}

/** What a push source adds to the level at a cell (centre x, z, along-creek place s). */
export function pushAt(board: FestaBoard, src: PushSource, i: number, x: number, z: number, s: number): number {
  if (board.creekSide[i] !== src.side || board.distCreek[i] > PUSH_NEAR_CREEK || board.water0[i]) return 0;
  if (src.beyond && (s - src.beyond.s) * src.beyond.dir <= 0) return 0;
  const f = 1 - (Math.hypot(x - src.x, z - src.z) / PUSH_RADIUS) ** 2;
  return f > 0 ? src.amount * f : 0;
}

/** Section 44.6: each cell's place along the creek (metres from its start), and each bank tile's place, side and bend. */
interface CreekPlaces {
  s: Float32Array;
  banks: Map<number, { s: number; side: 1 | -1; k: number; bend: number }>;
}
const placesCache = new WeakMap<FestaBoard, CreekPlaces>();

export function creekPlaces(board: FestaBoard): CreekPlaces {
  const hit = placesCache.get(board);
  if (hit) return hit;
  const creek = board.scene.creek;
  const { W, H, PX, PZ } = board;
  const s = new Float32Array(W * H);
  for (let gz = 0; gz < H; gz++) for (let gx = 0; gx < W; gx++) if (board.distCreek[gz * W + gx] <= PUSH_NEAR_CREEK + PUSH_RADIUS) s[gz * W + gx] = alongCreek(creek, gx * PX, gz * PZ).s;
  // the creek's heading at a place along it
  const runs: number[] = [0];
  for (let k = 0; k + 1 < creek.length; k++) runs.push(runs[k] + Math.hypot(creek[k + 1][0] - creek[k][0], creek[k + 1][1] - creek[k][1]));
  const heading = (at: number) => {
    let k = 0;
    while (k + 2 < creek.length && runs[k + 1] < at) k++;
    return Math.atan2(creek[k + 1][1] - creek[k][1], creek[k + 1][0] - creek[k][0]);
  };
  const banks = new Map<number, { s: number; side: 1 | -1; k: number; bend: number }>();
  const list = board.tiles.flatMap((t, i) => (t.type === "bank" ? [{ i, ...alongCreek(creek, t.x, t.z) }] : []));
  for (const side of [1, -1] as const) {
    list
      .filter((b) => b.side === side)
      .sort((a, b) => a.s - b.s)
      .forEach((b, k) => {
        let turn = heading(b.s + PUSH_BEND_SPAN) - heading(b.s - PUSH_BEND_SPAN);
        while (turn > Math.PI) turn -= 2 * Math.PI;
        while (turn < -Math.PI) turn += 2 * Math.PI;
        banks.set(b.i, { s: b.s, side, k, bend: Math.min(1, Math.abs(turn) / ((PUSH_BEND_DEG * Math.PI) / 180)) });
      });
  }
  const out = { s, banks };
  placesCache.set(board, out);
  return out;
}

/**
 * Section 44.6: where the plan's walls push their water in a flood. Each wall pushes PUSH_SHARE of its cap; of that, a
 * share by its bend (PUSH_ACROSS) goes across, onto the opposite bank across from it. Walls on neighbouring banks of a
 * side make a row, and a row pushes the rest along its own bank from its two ends only, half beyond each.
 */
export function pushSources(board: FestaBoard, plan: Plan, flood: FloodIndex): PushSource[] {
  const upTo = plan.slice(0, FLOOD_AFTER[flood]);
  const walls = upTo.filter((b) => buildKind(board, b) === "wall").map(buildTile);
  if (!walls.length) return [];
  const { banks } = creekPlaces(board);
  const held = PUSH_SHARE * EFFECTS.wall.cap[flood] * EFFECTS.wall.strength;
  const across = (bend: number) => PUSH_ACROSS[0] + (PUSH_ACROSS[1] - PUSH_ACROSS[0]) * bend;
  const out: PushSource[] = [];
  const info = walls.map((tile) => ({ tile, ...banks.get(tile)! })).filter((w) => w.s !== undefined);
  for (const w of info) {
    const t = board.tiles[w.tile];
    out.push({ x: t.x, z: t.z, side: w.side === 1 ? -1 : 1, amount: held * across(w.bend) });
  }
  for (const side of [1, -1] as const) {
    const mine = info.filter((w) => w.side === side).sort((a, b) => a.k - b.k);
    let start = 0;
    for (let k = 1; k <= mine.length; k++) {
      if (k < mine.length && mine[k].k === mine[k - 1].k + 1) continue;
      const row = mine.slice(start, k);
      start = k;
      const along = row.reduce((sum, w) => sum + held * (1 - across(w.bend)), 0);
      const lo = board.tiles[row[0].tile];
      const hi = board.tiles[row[row.length - 1].tile];
      out.push({ x: lo.x, z: lo.z, side, amount: along / 2, beyond: { s: row[0].s - PUSH_END_GAP, dir: -1 } });
      out.push({ x: hi.x, z: hi.z, side, amount: along / 2, beyond: { s: row[row.length - 1].s + PUSH_END_GAP, dir: 1 } });
    }
  }
  return out;
}

/**
 * Section 44.6: "Walls pushed water onto N homes", the homes flooded in a flood with the plan that its walls' push
 * floods (dry had the walls pushed nothing).
 */
export function pushedHomes(day: FestaDay, plan: Plan, flood: FloodIndex): { homes: number; festa: boolean } {
  const upTo = plan.slice(0, FLOOD_AFTER[flood]);
  if (!pushSources(day.board, upTo, flood).length) return { homes: 0, festa: false };
  const all = resolveHomes(day, upTo, flood);
  const still = resolveFlood(day.board, upTo, flood, day.zone, "kept", false);
  let homes = 0;
  for (const h of day.zone) if (all.wetBuildings.has(h) && !still.wetBuildings.has(h)) homes++;
  return { homes, festa: all.festWet && !still.festWet };
}

/** One flood resolved for a plan. */
export interface FloodOutcome {
  flood: FloodIndex;
  depth: Float32Array;
  /** Building indices (into scene.buildings) whose footprint is under water. */
  wetBuildings: Set<number>;
  festShare: number;
  festWet: boolean;
}

/** The one function that resolves a flood: the HUD, the build card, the result card, the bots and the server use it. */
export function resolveFlood(board: FestaBoard, plan: Plan, flood: FloodIndex, among?: readonly number[], standing: StandingMode = "kept", push = true): FloodOutcome {
  const builtBefore = plan.slice(0, FLOOD_AFTER[flood]);
  const field = builtBefore.length || (board.standing.length && standing !== "none") ? dropField(board, builtBefore, flood, standing, push) : undefined;
  const depth = floodDepth(board, HAZARDS[flood], field);
  const wetBuildings = new Set<number>();
  const list = among ?? board.footprints.map((_, i) => i);
  for (const b of list) if (footprintWet(depth, board.footprints[b], board.water0)) wetBuildings.add(b);
  const festShare = festWetShare(board, depth);
  return { flood, depth, wetBuildings, festShare, festWet: festShare > FEST_WET_SHARE };
}

/**
 * The day with nothing built, worked out once: which buildings are homes and which are at risk in each flood. A home is
 * a house or block in the play zone (the homes by the creek, FestaBoard.inPlayZone) whose footprint any flood could
 * reach with nothing built. The Mandovi's own shore floods too, but no action reaches it, so it is not part of the game. The marsh and the standing mangrove fringe are part of this base, so the
 * homes they alone keep dry are never at risk and never counted as saved (as Panjim, Section 41.6).
 */
export interface FestaDay {
  board: FestaBoard;
  /** Building indices that are homes, in order: the zone's homes that a flood reaches with nothing built. */
  homes: number[];
  /**
   * Section 44.5: every home in the zone (by the creek, near the Festa, on land), whether a flood reaches it with nothing
   * built or not. Water a build lets in (a cut mangrove bank, 44.6's push) can reach a home that was safe, and it counts
   * as flooded.
   */
  zone: number[];
  /** Per flood, the homes at risk with nothing built. */
  atRisk: [Set<number>, Set<number>];
  /** Per flood, the Festa ground with nothing built. */
  festWetBase: [boolean, boolean];
  base: [FloodOutcome, FloodOutcome];
}

export function prepareDay(board: FestaBoard): FestaDay {
  const zone = board.footprints.map((_, i) => i).filter((i) => board.inPlayZone[i] && board.onLand[i]);
  const base: [FloodOutcome, FloodOutcome] = [resolveFlood(board, [], 0, zone), resolveFlood(board, [], 1, zone)];
  const homes = zone.filter((i) => base[0].wetBuildings.has(i) || base[1].wetBuildings.has(i));
  return {
    board,
    homes,
    zone,
    atRisk: [new Set(base[0].wetBuildings), new Set(base[1].wetBuildings)],
    festWetBase: [base[0].festWet, base[1].festWet],
    base
  };
}

/** A flood's numbers for the cards and the points. */
export interface FloodScore {
  flood: FloodIndex;
  atRisk: number;
  /**
   * Homes flooded with the plan (Section 44.5): at risk homes still flooded, and any home in the zone that the water
   * reaches only because of the plan (`extra`).
   */
  flooded: number;
  /** At risk homes kept dry. */
  kept: number;
  /** Homes flooded that were safe with nothing built (a cut mangrove bank, a wall's push). */
  extra: number;
  festWet: boolean;
  stars: number;
  points: number;
}

/**
 * Section 44.7: the five stars, each a line of its own. A flood's own stars: the high tide holds star 2; the big flood
 * stars 1, 3 and 4. Star 5 (nature) is the day's.
 *   1. The Festa stays dry in the big flood.
 *   2. Every home dry at the high tide.
 *   3. At least 85% of homes dry in the big flood.
 *   4. Every home dry in the big flood.
 *   5. Nature on the creek at 100% or more at the end of the day.
 * "Homes dry" counts the at risk homes and any home the plan floods that was safe with nothing built.
 */
export function floodStarLines(s: { flood: FloodIndex; atRisk: number; flooded: number; festWet: boolean }): boolean[] {
  if (s.flood === 0) return [s.flooded === 0];
  return [!s.festWet, s.flooded <= s.atRisk * (1 - STAR_HOMES_SHARE) + 1e-9, s.flooded === 0];
}

/** What each playable bank is now: mangroves (standing and uncut, or planted), bare mud, or a wall. */
export type BankState = "mangrove" | "mud" | "wall";

export function bankStates(board: FestaBoard, plan: Plan): Map<number, BankState> {
  const out = new Map<number, BankState>();
  board.tiles.forEach((t, i) => {
    if (t.playable && t.type === "bank") out.set(i, t.standing ? "mangrove" : "mud");
  });
  for (const b of plan) {
    if (b < 0) continue;
    const tile = buildTile(b);
    if (!out.has(tile)) continue;
    const kind = buildKind(board, b);
    if (kind === "wall") out.set(tile, "wall");
    else if (kind === "mangrove") out.set(tile, "mangrove");
  }
  return out;
}

export interface Nature {
  /** Nature on the creek, as a percentage of its value with nothing built (100 with nothing built). */
  percent: number;
  life: number;
  base: number;
  /** Playable banks with mangroves. */
  mangroveBanks: number;
  /** Banks with standing mangroves that a wall cut down. */
  cut: number;
}

export function natureOf(board: FestaBoard, plan: Plan): Nature {
  const now = bankStates(board, plan);
  const was = bankStates(board, []);
  let life = 0;
  let base = 0;
  let mangroveBanks = 0;
  let cut = 0;
  for (const [tile, state] of now) {
    life += NATURE_LIFE[state];
    base += NATURE_LIFE[was.get(tile)!];
    if (state === "mangrove") mangroveBanks++;
    if (state === "wall" && board.tiles[tile].standing) cut++;
  }
  return { percent: base ? (100 * life) / base : 100, life, base, mangroveBanks, cut };
}

export function scoreFlood(day: FestaDay, outcome: FloodOutcome): FloodScore {
  const risk = day.atRisk[outcome.flood];
  let wetAtRisk = 0;
  let extra = 0;
  for (const h of day.zone) if (outcome.wetBuildings.has(h)) (risk.has(h) ? wetAtRisk++ : extra++);
  const kept = risk.size - wetAtRisk;
  const flooded = wetAtRisk + extra;
  const festPoints = outcome.flood === 1 && !outcome.festWet ? POINTS_FESTA_DRY : 0;
  return {
    flood: outcome.flood,
    atRisk: risk.size,
    flooded,
    kept,
    extra,
    festWet: outcome.festWet,
    stars: floodStarLines({ flood: outcome.flood, atRisk: risk.size, flooded, festWet: outcome.festWet }).filter(Boolean).length,
    points: kept * POINTS_PER_HOME + festPoints
  };
}

/** The flood outcome for a plan, counting only homes (Section 44.5: every home in the zone). */
export function resolveHomes(day: FestaDay, plan: Plan, flood: FloodIndex, standing: StandingMode = "kept"): FloodOutcome {
  return resolveFlood(day.board, plan, flood, day.zone, standing);
}

/** The next flood still to come after `actionsDone` actions (1 after the high tide), or null when the day is over. */
export function nextFlood(actionsDone: number): FloodIndex | null {
  if (actionsDone < FLOOD_AFTER[0]) return 0;
  if (actionsDone < FLOOD_AFTER[1]) return 1;
  return null;
}

/** What the HUD shows before the next flood: its homes at risk with the plan as it stands, and the Festa ground. */
export interface RiskNow {
  flood: FloodIndex;
  homesAtRisk: number;
  festWet: boolean;
}

export function riskNow(day: FestaDay, plan: Plan, flood: FloodIndex): RiskNow {
  const s = scoreFlood(day, resolveHomes(day, plan, flood));
  return { flood, homesAtRisk: s.flooded, festWet: s.festWet };
}

/**
 * The build card's preview: with this tile built next, how many more homes stay dry in the next flood, and whether it
 * keeps the Festa ground dry there. The same resolveFlood as the HUD and the result: the HUD after the build is the
 * HUD before it less `homes` (tests/festa/preview.test.ts).
 */
export interface BuildPreview {
  flood: FloodIndex;
  homes: number;
  festa: boolean;
  /**
   * Section 43.8: how far this build lowers the water near it in that flood (metres): the median of what it lowers the
   * level by, over the ground within DROP_NEAR of the tile that the flood reaches with nothing built and that the build
   * lowers at all. The same dropField as the result.
   */
  drop: number;
  /** Section 44.6: homes this build keeps dry, and homes it floods (a wall's push, a cut mangrove bank). */
  dried: number;
  wetted: number;
  before: RiskNow;
  after: RiskNow;
}

export const DROP_NEAR = 80;

export function previewBuild(day: FestaDay, plan: Plan, tile: number): BuildPreview {
  const flood = nextFlood(plan.length) ?? 1;
  const o0 = resolveHomes(day, plan, flood);
  const o1 = resolveHomes(day, [...plan, tile], flood);
  const s0 = scoreFlood(day, o0);
  const s1 = scoreFlood(day, o1);
  const before = { flood, homesAtRisk: s0.flooded, festWet: s0.festWet };
  const after = { flood, homesAtRisk: s1.flooded, festWet: s1.festWet };
  // Section 44.6: a wall can keep homes dry behind it and push water onto others
  let dried = 0;
  let wetted = 0;
  for (const h of day.zone) {
    const was = o0.wetBuildings.has(h);
    const now = o1.wetBuildings.has(h);
    if (was && !now) dried++;
    else if (!was && now) wetted++;
  }
  return { flood, homes: before.homesAtRisk - after.homesAtRisk, festa: before.festWet && !after.festWet, drop: dropNear(day, plan, tile, flood), dried, wetted, before, after };
}

/** How far a build lowers the water near its tile in a flood (metres): the median drop where it acts (see BuildPreview). */
export function dropNear(day: FestaDay, plan: Plan, build: number, flood: FloodIndex): number {
  const b = day.board;
  const t = b.tiles[buildTile(build)];
  if (!t) return 0;
  const was = dropField(b, plan, flood);
  const now = dropField(b, [...plan, build], flood);
  // Review: only where the water stands now (with the plan so far), and never more than its depth there, so a second
  // build beside a bank that is already dry does not claim to lower water that has gone
  const wet = resolveFlood(b, plan, flood).depth;
  const drops: number[] = [];
  const r = Math.ceil(DROP_NEAR / b.PX);
  const gx = Math.round(t.x / b.PX);
  const gz = Math.round(t.z / b.PZ);
  for (let z = Math.max(0, gz - r); z <= Math.min(b.H - 1, gz + r); z++) {
    for (let x = Math.max(0, gx - r); x <= Math.min(b.W - 1, gx + r); x++) {
      if (Math.hypot((x - gx) * b.PX, (z - gz) * b.PZ) > DROP_NEAR) continue;
      const i = z * b.W + x;
      const d = Math.min(now[i] - was[i], wet[i]);
      if (wet[i] > 0.05 && d > 0.01) drops.push(d);
    }
  }
  if (!drops.length) return 0;
  drops.sort((x, y) => x - y);
  return drops[drops.length >> 1];
}

/** The whole day for a finished (or partly finished) plan: what the server stores and the last card shows. */
export interface DayResult {
  floods: [FloodScore, FloodScore];
  /** Homes, the Festa and nature (Section 44.7: 10 for each playable bank with mangroves at the end of the day). */
  points: number;
  naturePoints: number;
  nature: Nature;
  /** Section 44.7: the five star lines, in order (see floodStarLines), and how many are won. */
  starLines: boolean[];
  stars: number;
  /** Homes at risk (day.homes) less every home in the zone that went under in either flood, pushed water included. */
  homesDryAllDay: number;
  homes: number;
  festDry: boolean;
}

export function resolveDay(day: FestaDay, plan: Plan): DayResult {
  const f0 = scoreFlood(day, resolveHomes(day, plan, 0));
  const o1 = resolveHomes(day, plan, 1);
  const f1 = scoreFlood(day, o1);
  const o0 = resolveHomes(day, plan, 0);
  // every home in the zone that went under in either flood, a home a wall pushed water onto included (Section 44 review):
  // the cards' "every home stayed dry" agrees with the star lines and the red marks
  let wetAny = 0;
  for (const h of day.zone) if (o0.wetBuildings.has(h) || o1.wetBuildings.has(h)) wetAny++;
  const nature = natureOf(day.board, plan);
  const naturePoints = nature.mangroveBanks * POINTS_PER_MANGROVE_BANK;
  const [festa, most, every] = floodStarLines(f1);
  const starLines = [festa, floodStarLines(f0)[0], most, every, nature.life >= nature.base];
  return {
    floods: [f0, f1],
    points: f0.points + f1.points + naturePoints,
    naturePoints,
    nature,
    starLines,
    stars: starLines.filter(Boolean).length,
    homesDryAllDay: Math.max(0, day.homes.length - wetAny),
    homes: day.homes.length,
    festDry: !f1.festWet
  };
}

/** The most points homes and the Festa can give: every at risk home dry in both floods and the Festa dry (nature points come on top). */
export function maxPoints(day: FestaDay): number {
  return (day.atRisk[0].size + day.atRisk[1].size) * POINTS_PER_HOME + POINTS_FESTA_DRY;
}

/** "What kept the water out": for each kind the player built, the homes (and the Festa) that flood without it. */
export interface KeptRow {
  kind: ActionKind;
  tiles: number;
  homes: number;
  festa: boolean;
}

export function whatKeptWaterOut(day: FestaDay, plan: Plan, flood: FloodIndex): KeptRow[] {
  const upTo = plan.slice(0, FLOOD_AFTER[flood]);
  const all = resolveHomes(day, upTo, flood);
  const rows: KeptRow[] = [];
  for (const kind of ACTION_KINDS) {
    const mine = upTo.filter((b) => buildKind(day.board, b) === kind);
    if (!mine.length) continue;
    // Leave the kind out but keep every other build at its own action number.
    const o = resolveFlood(day.board, withoutKind(upTo, day, kind), flood, day.zone);
    let homes = 0;
    for (const h of day.zone) if (!all.wetBuildings.has(h) && o.wetBuildings.has(h)) homes++;
    rows.push({ kind, tiles: mine.length, homes, festa: !all.festWet && o.festWet });
  }
  return rows.sort((a, b) => b.homes - a.homes || Number(b.festa) - Number(a.festa));
}

/** A plan with one kind's tiles taken out and the others kept at their own action numbers (a gap tile, -1, builds nothing). */
function withoutKind(plan: Plan, day: FestaDay, kind: ActionKind): number[] {
  return plan.map((b) => (buildKind(day.board, b) === kind ? -1 : b));
}

/**
 * Section 44.5: "Standing nature", the homes (and the Festa) the standing mangroves really kept dry in a flood with the
 * plan: dry with them, flooded had they never stood. A bank cut down before the flood keeps nothing.
 */
export function standingKept(day: FestaDay, plan: Plan, flood: FloodIndex): { homes: number; festa: boolean } {
  const upTo = plan.slice(0, FLOOD_AFTER[flood]);
  const all = resolveHomes(day, upTo, flood);
  const none = resolveHomes(day, upTo, flood, "none");
  let homes = 0;
  for (const h of day.zone) if (!all.wetBuildings.has(h) && none.wetBuildings.has(h)) homes++;
  return { homes, festa: !all.festWet && none.festWet };
}

/**
 * Section 44.5: "Cut mangroves: the water reached N more homes", the homes flooded in a flood with the plan that would
 * have stayed dry had its walls not cut the standing mangroves down (the walls themselves kept).
 */
export function cutCost(day: FestaDay, plan: Plan, flood: FloodIndex): { banks: number; homes: number; festa: boolean } {
  const upTo = plan.slice(0, FLOOD_AFTER[flood]);
  const banks = day.board.standing.filter((t) => standingCut(upTo, t, flood)).length;
  if (!banks) return { banks: 0, homes: 0, festa: false };
  const all = resolveHomes(day, upTo, flood);
  const uncut = resolveHomes(day, upTo, flood, "uncut");
  let homes = 0;
  for (const h of day.zone) if (all.wetBuildings.has(h) && !uncut.wetBuildings.has(h)) homes++;
  return { banks, homes, festa: all.festWet && !uncut.festWet };
}

/**
 * Section 44.8: the desilted stretches whose silt had come back by this flood (desilted more than SILT_BACK_AFTER
 * actions before it, so they count half).
 */
export function siltBack(board: FestaBoard, plan: Plan, flood: FloodIndex): number {
  const floodAt = FLOOD_AFTER[flood];
  let n = 0;
  plan.forEach((b, i) => {
    if (i + 1 <= floodAt && b >= 0 && buildKind(board, b) === "desilt" && floodAt - (i + 1) > SILT_BACK_AFTER) n++;
  });
  return n;
}
