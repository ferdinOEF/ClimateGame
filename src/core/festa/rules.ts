import { ACTION_KINDS, WALL, buildKind, buildTile, type ActionKind, type FestaBoard } from "./board";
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
  { level: 3.0, fallPer100m: 0.45 }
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
  mangrove: { radius: 70, cap: [1.2, 0.9], strength: 0.9 },
  khazan: { radius: 520, cap: [1.2, 0.9], strength: 0.7 },
  desilt: { radius: 500, cap: [0.05, 0.95], strength: 0.85, creekWidth: 260 },
  wall: { radius: 90, cap: [1.6, 0.95], strength: 1, behind: 6 }
};

/** Desilting done more than this many actions before a flood gives half its effect (silt builds back). */
export const SILT_BACK_AFTER = 8;

/** Points: 10 a home kept dry in each flood, 300 when the Festa ground stays dry in the second flood. */
export const POINTS_PER_HOME = 10;
export const POINTS_FESTA_DRY = 300;
/** Stars for a flood at these shares of its at risk homes kept dry (1, 2, 3 stars). */
export const STAR_SHARES = [0.3, 0.55, 0.85] as const;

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
export function dropField(board: FestaBoard, plan: Plan, flood: FloodIndex, standing: StandingMode = "kept"): Float32Array {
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
  return drop;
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
export function resolveFlood(board: FestaBoard, plan: Plan, flood: FloodIndex, among?: readonly number[], standing: StandingMode = "kept"): FloodOutcome {
  const builtBefore = plan.slice(0, FLOOD_AFTER[flood]);
  const field = builtBefore.length || (board.standing.length && standing !== "none") ? dropField(board, builtBefore, flood, standing) : undefined;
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

export function starsFor(kept: number, atRisk: number): number {
  if (atRisk <= 0) return 3;
  const share = kept / atRisk;
  return STAR_SHARES.filter((s) => share >= s).length;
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
    stars: starsFor(kept, risk.size),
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
  before: RiskNow;
  after: RiskNow;
}

export const DROP_NEAR = 80;

export function previewBuild(day: FestaDay, plan: Plan, tile: number): BuildPreview {
  const flood = nextFlood(plan.length) ?? 1;
  const before = riskNow(day, plan, flood);
  const after = riskNow(day, [...plan, tile], flood);
  return { flood, homes: before.homesAtRisk - after.homesAtRisk, festa: before.festWet && !after.festWet, drop: dropNear(day, plan, tile, flood), before, after };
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
  points: number;
  stars: number;
  /** Homes dry through both floods, of every home. */
  homesDryAllDay: number;
  homes: number;
  festDry: boolean;
}

export function resolveDay(day: FestaDay, plan: Plan): DayResult {
  const f0 = scoreFlood(day, resolveHomes(day, plan, 0));
  const o1 = resolveHomes(day, plan, 1);
  const f1 = scoreFlood(day, o1);
  const o0 = resolveHomes(day, plan, 0);
  let wetAny = 0;
  for (const h of day.homes) if (o0.wetBuildings.has(h) || o1.wetBuildings.has(h)) wetAny++;
  return {
    floods: [f0, f1],
    points: f0.points + f1.points,
    stars: f0.stars + f1.stars,
    homesDryAllDay: day.homes.length - wetAny,
    homes: day.homes.length,
    festDry: !f1.festWet
  };
}

/** The most points a day can give: every at risk home dry in both floods and the Festa dry. */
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
