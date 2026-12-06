import { WALL, buildKind, buildTile, type ActionKind, type FestaBoard } from "./board";

/**
 * Section 46.1 (owner decisions of 6 December): the Festa do Povo edition's game rules. Save the Festa: one day of 10
 * actions, then one big surge. What counts is one number, how high the surge gets over the Festa ground, in
 * centimetres: the surge less what the builds take off. Every number a player's result depends on is named here, and
 * every caller (the HUD, the cards, the server's replay, the best plan, the tests) reads it through the functions below.
 *
 * These are game rules ("In this game ..."), not science: no real world number is claimed for any of them. Real
 * mangroves take years to grow; a khazan, a desilted creek and a wall are simplified to a set number of centimetres.
 */

export const ACTIONS = 10;
/** The one surge comes after this action (Section 46.1: no high tide any more). */
export const FLOOD_AFTER = [10] as const;
export type FloodIndex = 0;

/** The surge with nothing built, over the Festa ground (cm). The standing mangroves are already counted in it. */
export const SURGE_CM = 98;
/** Each khazan the player builds takes this much off (cm). */
export const KHAZAN_CM = 15;
/** Each bank where the player plants mangroves takes this much off (cm). */
export const MANGROVE_CM = 11;
/** Desilting: each of the first DESILT_FULL_COUNT creek tiles takes DESILT_FULL_CM off, each one after DESILT_LATER_CM. */
export const DESILT_FULL_CM = 6;
export const DESILT_FULL_COUNT = 2;
export const DESILT_LATER_CM = 3;
/**
 * Walls protect only the ground right behind them. For the Festa, every one of the banks in front of it (board.front)
 * must be walled: then they take this much off. One or two walls give the Festa nothing.
 */
export const FRONT_WALLS_CM = 45;
/** Each bank of standing mangroves cut down for a wall puts this much back on (cm). */
export const CUT_CM = 11;

/** The Festa's state: dry at 0 cm or below, partly flooded above 0 and up to PARTLY_UP_TO_CM, fully flooded above. */
export const PARTLY_UP_TO_CM = 10;
export type FestaState = "dry" | "partly" | "flooded";

/** The scoreboard (owner decision): the Festa's points by its state, and 10 for each playable bank with mangroves. */
export const POINTS_FESTA: Record<FestaState, number> = { dry: 500, partly: 200, flooded: 0 };
export const POINTS_PER_MANGROVE_BANK = 10;

/**
 * Section 44.7 (a game rule): nature on the creek. Each playable bank holds life: most with mangroves (standing or
 * planted), some as bare mud, little behind a wall. As a percentage of its value with nothing built (100%).
 */
export const NATURE_LIFE = { mangrove: 4, mud: 2, wall: 1 } as const;

/** A plan: the builds in action order (a tile index, or a tile index plus WALL for a wall: board.ts). */
export type Plan = readonly number[];

/**
 * Why a build cannot be made now, or null when it can. A tile takes one build: a bank with mangroves on it takes no
 * wall, and the other way round.
 */
export function cannotBuild(board: FestaBoard, plan: Plan, build: number): "notBuildable" | "taken" | "noActionsLeft" | null {
  if (!buildKind(board, build)) return "notBuildable";
  const tile = buildTile(build);
  if (plan.some((b) => b >= 0 && buildTile(b) === tile)) return "taken";
  if (plan.length >= ACTIONS) return "noActionsLeft";
  return null;
}

/** What a plan holds, in the terms the rule counts. */
export interface PlanCounts {
  khazans: number;
  planted: number;
  desilts: number;
  /** Walls on the banks in front of the Festa (0 to board.front.length). */
  frontWalls: number;
  /** Every bank in front of the Festa walled. */
  frontWalled: boolean;
  /** Walls anywhere (in front or not). */
  walls: number;
  /** Banks of standing mangroves a wall cut down. */
  cut: number;
}

export function planCounts(board: FestaBoard, plan: Plan): PlanCounts {
  const c = { khazans: 0, planted: 0, desilts: 0, frontWalls: 0, frontWalled: false, walls: 0, cut: 0 };
  for (const b of plan) {
    const kind = buildKind(board, b);
    if (kind === "khazan") c.khazans++;
    else if (kind === "mangrove") c.planted++;
    else if (kind === "desilt") c.desilts++;
    else if (kind === "wall") {
      c.walls++;
      const tile = buildTile(b);
      if (board.front.includes(tile)) c.frontWalls++;
      if (board.tiles[tile].standing) c.cut++;
    }
  }
  c.frontWalled = board.front.length > 0 && c.frontWalls === board.front.length;
  return c;
}

/** How much the desilted creek tiles take off: the first two DESILT_FULL_CM each, every one after DESILT_LATER_CM. */
export function desiltCm(n: number): number {
  const full = Math.min(n, DESILT_FULL_COUNT);
  return full * DESILT_FULL_CM + Math.max(0, n - DESILT_FULL_COUNT) * DESILT_LATER_CM;
}

/** Each part of the water over the Festa ground (cm; a negative part takes water off). */
export interface WaterParts {
  surge: number;
  khazans: number;
  mangroves: number;
  desilt: number;
  walls: number;
  cut: number;
}

export function waterParts(c: Pick<PlanCounts, "khazans" | "planted" | "desilts" | "frontWalled" | "cut">): WaterParts {
  return {
    surge: SURGE_CM,
    khazans: -c.khazans * KHAZAN_CM,
    mangroves: -c.planted * MANGROVE_CM,
    desilt: -desiltCm(c.desilts),
    walls: c.frontWalled ? -FRONT_WALLS_CM : 0,
    cut: c.cut * CUT_CM
  };
}

/** The water over the Festa ground in the surge (cm): the surge less what the builds take off. 0 or less is dry. */
export function waterFromCounts(c: Pick<PlanCounts, "khazans" | "planted" | "desilts" | "frontWalled" | "cut">): number {
  const p = waterParts(c);
  return p.surge + p.khazans + p.mangroves + p.desilt + p.walls + p.cut;
}

/** The one function the result, the HUD, the server, the best plan and the tests use: cm over the Festa ground. */
export function festaWater(board: FestaBoard, plan: Plan): number {
  return waterFromCounts(planCounts(board, plan));
}

export function festaState(cm: number): FestaState {
  if (cm <= 0) return "dry";
  return cm <= PARTLY_UP_TO_CM ? "partly" : "flooded";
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
  /** Playable banks with mangroves (standing and not cut, or planted). */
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

/** The day's result: what the server stores and the last card shows. */
export interface DayResult {
  /** The water over the Festa ground at the surge's highest (cm; 0 or less is dry). */
  cm: number;
  state: FestaState;
  parts: WaterParts;
  counts: PlanCounts;
  festaPoints: number;
  naturePoints: number;
  points: number;
  nature: Nature;
  /** The `stars` column stays internal (Section 45.1, no table change): always 0 now. */
  stars: number;
}

export function resolveDay(board: FestaBoard, plan: Plan): DayResult {
  const counts = planCounts(board, plan);
  const parts = waterParts(counts);
  const cm = waterFromCounts(counts);
  const state = festaState(cm);
  const nature = natureOf(board, plan);
  const festaPoints = POINTS_FESTA[state];
  const naturePoints = nature.mangroveBanks * POINTS_PER_MANGROVE_BANK;
  return { cm, state, parts, counts, festaPoints, naturePoints, points: festaPoints + naturePoints, nature, stars: 0 };
}

/** The most points a day can give: the Festa dry and every playable bank with mangroves. */
export function maxPoints(board: FestaBoard): number {
  const banks = board.tiles.filter((t) => t.playable && t.type === "bank").length;
  return POINTS_FESTA.dry + banks * POINTS_PER_MANGROVE_BANK;
}

/**
 * What the HUD shows during play: the Festa ground "Safe now" when the plan as it stands would keep it dry if the surge
 * came now, "At risk" otherwise. The same festaWater as the result (tests/festa/preview.test.ts).
 */
export function festaSafeNow(board: FestaBoard, plan: Plan): boolean {
  return festaWater(board, plan) <= 0;
}

/** Walls in the plan on standing mangrove banks (Section 44.5's "cut"). */
export function standingCut(plan: Plan, tile: number): boolean {
  return plan.includes(tile + WALL);
}

/**
 * The surge's slope inland (metres the level loses per 100 m from the water it started in), for the picture only: the
 * water stands highest by the creek and fades inland, as the old flood model did.
 */
export const SURGE_FALL_PER_100M = 0.45;

/**
 * Section 46.1: the surge as the picture shows it, a depth in metres at every grid cell. The level falls inland by
 * SURGE_FALL_PER_100M and is set so that the deepest water over the Festa ground is exactly `cm` (or, for a dry Festa,
 * the water stops `-cm` short of its lowest edge). Only ground connected to the starting water floods, and nothing
 * floods on the far bank of the creek from the Festa (Section 46.2: it counts as safe in this game); the creek itself
 * rises. The same `cm` as the result.
 */
export function surgeDepth(board: FestaBoard, cm: number): Float32Array {
  const { W, H, heights, water0, distWater, creekSide, festCells } = board;
  const n = W * H;
  const k = SURGE_FALL_PER_100M / 100;
  // the Festa's wettest ground: the cell where the level stands highest over the ground
  let key = Infinity;
  for (let j = 0; j < festCells.length; j++) {
    const c = festCells[j];
    if (!water0[c]) key = Math.min(key, heights[c] + k * distWater[c]);
  }
  if (!Number.isFinite(key)) key = 2;
  const edge = key + cm / 100;
  const allowed = (i: number) => water0[i] === 1 || creekSide[i] === board.festaSide;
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
      if (!seen[j] && allowed(j) && heights[j] < edge - k * distWater[j]) {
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
  for (let i = 0; i < n; i++) if (seen[i]) depth[i] = Math.max(edge - k * distWater[i] - Math.max(heights[i], -0.05), 0);
  return depth;
}

/** The deepest water over the Festa ground in a depth field (metres; cells that were water to begin with left out). */
export function festaDepthOf(board: FestaBoard, depth: Float32Array): number {
  let most = 0;
  for (let j = 0; j < board.festCells.length; j++) {
    const c = board.festCells[j];
    if (!board.water0[c]) most = Math.max(most, depth[c]);
  }
  return most;
}

/** The kinds in the order the cards list their parts. */
export const PART_KINDS: readonly ActionKind[] = ["khazan", "mangrove", "desilt", "wall"];

/** The board as the server and the tools hold it, made once (Section 46.1: nothing else to work out in advance). */
export interface FestaDay {
  board: FestaBoard;
}

export function prepareDay(board: FestaBoard): FestaDay {
  return { board };
}
