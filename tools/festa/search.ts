/**
 * Section 42.2: a best plan search for the Festa day.
 *
 * The exact model (src/core/festa/rules.ts) floods the whole board, about 0.1 s a plan; a search needs many thousand
 * plans. So the search scores plans by a sufficient test: a cell cannot be under more than 5 cm of water when the
 * builds lower the level there by at least (its depth with nothing built) - 5 cm. A plan that keeps every home dry by
 * that test keeps it dry in the exact model too (connection to the water can only help); the exact model then gives
 * the real numbers. The search: greedy, one action at a time, then swaps until no swap helps.
 */
import { ACTION_KINDS, WALL, buildKind, buildOf, buildTile, type ActionKind } from "../../src/core/festa/board";
import { HOME_WET_DEPTH, FEST_WET_SHARE } from "../../src/core/festa/flood";
import { ACTIONS, EFFECTS, FLOOD_AFTER, HAZARDS, NATURE_LIFE, POINTS_FESTA_DRY, POINTS_PER_MANGROVE_BANK, POINTS_PER_HOME, SILT_BACK_AFTER, STAR_HOMES_SHARE, creekPlaces, giveAt, pushAt, pushSources, type FestaDay, type FloodIndex } from "../../src/core/festa/rules";

interface Target {
  flood: FloodIndex;
  /** Cell indices into the search's own cell list, and the drop each needs. */
  cells: Int32Array;
  need: Float32Array;
  weight: number;
  /** For the Festa: how many cells may stay wet. */
  allowWet: number;
  /** For a home: how much water (metres, summed over its cells) may stay. */
  budget: number;
  /**
   * Section 44.6: a home dry with nothing built. `need` holds each cell's margin (metres the level may rise there and
   * leave it dry); the home floods when the water over its cells, summed, passes `budget`.
   */
  guard?: boolean;
}

export interface SearchSpace {
  day: FestaDay;
  /** Builds (tile indices, or tile indices plus WALL for walls). */
  candidates: number[];
  /** Per candidate, per cell: what the build gives at that cell (its strength times the falloff, before caps). */
  give: Map<number, { cells: Int32Array; a: Float32Array }>;
  targets: Target[];
  cellCount: number;
  /**
   * Section 44.5: what each playable bank's standing mangroves give at each cell (as a mangrove build), and, per flood,
   * the mangrove drop they all give with nothing built (the base the targets' depths already include).
   */
  standing: Map<number, { cells: Int32Array; a: Float32Array }>;
  /** Section 44.7: the playable banks, for nature on the creek. */
  banks: number[];
  baseMangrove: [Float32Array, Float32Array];
  /** Section 44.6: each search cell's board cell, centre and place along the creek (for the walls' push). */
  cellOf: Int32Array;
  cellX: Float32Array;
  cellZ: Float32Array;
  cellS: Float32Array;
  /** The push for a set of walls in a flood, by search cell (cached by the walls built before the flood). */
  pushCache: Map<string, Float32Array>;
}

export function buildSpace(day: FestaDay, onlyKinds?: ActionKind[]): SearchSpace {
  const board = day.board;
  const cellIndex = new Map<number, number>();
  const cellList: number[] = [];
  const idOf = (c: number) => {
    let id = cellIndex.get(c);
    if (id === undefined) {
      id = cellList.length;
      cellIndex.set(c, id);
      cellList.push(c);
    }
    return id;
  };
  const targets: Target[] = [];
  for (const flood of [0, 1] as FloodIndex[]) {
    const depth = day.base[flood].depth;
    for (const h of day.atRisk[flood]) {
      const cells: number[] = [];
      const need: number[] = [];
      let land = 0;
      for (const c of board.footprints[h]) {
        if (board.water0[c]) continue;
        land++;
        if (depth[c] <= 0) continue;
        cells.push(idOf(c));
        need.push(depth[c]);
      }
      // A home is dry when its mean depth is at most HOME_WET_DEPTH: the water left over its land cells, summed, at most this.
      if (cells.length) targets.push({ flood, cells: Int32Array.from(cells), need: Float32Array.from(need), weight: POINTS_PER_HOME, allowWet: 0, budget: HOME_WET_DEPTH * land - 1e-5 });
    }
    // Section 44.5 and 44.6: the homes the flood does not reach with nothing built. A cut mangrove bank or a wall's
    // push can still flood them: a guard target (weight 0) whose cells may lose at most their margin (filled in below)
    for (const h of day.zone) {
      if (day.atRisk[flood].has(h)) continue;
      const cells: number[] = [];
      let land = 0;
      for (const c of board.footprints[h]) {
        if (board.water0[c]) continue;
        land++;
        cells.push(idOf(c));
      }
      if (cells.length) targets.push({ flood, cells: Int32Array.from(cells), need: new Float32Array(cells.length), weight: 0, allowWet: 0, budget: HOME_WET_DEPTH * land - 1e-5, guard: true });
    }
    {
      const cells: number[] = [];
      const need: number[] = [];
      for (const c of board.festCells) {
        if (board.water0[c] || depth[c] <= HOME_WET_DEPTH) continue;
        cells.push(idOf(c));
        need.push(depth[c] - HOME_WET_DEPTH + 1e-4);
      }
      const allowWet = Math.floor(FEST_WET_SHARE * board.festCells.length);
      if (cells.length > allowWet) targets.push({ flood, cells: Int32Array.from(cells), need: Float32Array.from(need), weight: flood === 1 ? POINTS_FESTA_DRY : 0, allowWet, budget: 0 });
    }
  }
  const candidates: number[] = [];
  const give = new Map<number, { cells: Int32Array; a: Float32Array }>();
  board.tiles.forEach((t, i) => {
    for (const kind of t.actions) {
      if (onlyKinds && !onlyKinds.includes(kind)) continue;
      const cells: number[] = [];
      const a: number[] = [];
      cellList.forEach((c, id) => {
        const v = giveAt(board, kind, i, c, (c % board.W) * board.PX, Math.floor(c / board.W) * board.PZ);
        if (v > 0) {
          cells.push(id);
          a.push(v);
        }
      });
      if (cells.length) {
        const b = buildOf(i, kind);
        candidates.push(b);
        give.set(b, { cells: Int32Array.from(cells), a: Float32Array.from(a) });
      }
    }
  });
  const standing = new Map<number, { cells: Int32Array; a: Float32Array }>();
  for (const tile of board.standing) {
    const cells: number[] = [];
    const a: number[] = [];
    cellList.forEach((c, id) => {
      const v = giveAt(board, "mangrove", tile, c, (c % board.W) * board.PX, Math.floor(c / board.W) * board.PZ);
      if (v > 0) {
        cells.push(id);
        a.push(v);
      }
    });
    standing.set(tile, { cells: Int32Array.from(cells), a: Float32Array.from(a) });
  }
  const baseMangrove = ([0, 1] as FloodIndex[]).map((flood) => {
    const remain = new Float32Array(cellList.length).fill(1);
    for (const g of standing.values()) for (let k = 0; k < g.cells.length; k++) remain[g.cells[k]] *= 1 - g.a[k];
    return remain.map((r) => EFFECTS.mangrove.cap[flood] * (1 - r));
  }) as [Float32Array, Float32Array];
  // The guards' margins: how far below each cell's ground the level stands with nothing built (the standing mangroves'
  // drop included), by the flood model's own level (flood.ts)
  for (const t of targets) {
    if (!t.guard) continue;
    const hz = HAZARDS[t.flood];
    for (let k = 0; k < t.cells.length; k++) {
      const c = cellList[t.cells[k]];
      const level = hz.level - (hz.fallPer100m / 100) * board.distWater[c] - baseMangrove[t.flood][t.cells[k]];
      t.need[k] = Math.max(0, board.heights[c] - level);
    }
  }
  const { s: along } = creekPlaces(board);
  const cellOf = Int32Array.from(cellList);
  const cellX = Float32Array.from(cellList, (c) => (c % board.W) * board.PX);
  const cellZ = Float32Array.from(cellList, (c) => Math.floor(c / board.W) * board.PZ);
  const cellS = Float32Array.from(cellList, (c) => along[c]);
  return { day, candidates, give, targets, cellCount: cellList.length, standing, banks: day.board.tiles.flatMap((t, i) => (t.playable && t.type === "bank" ? [i] : [])), baseMangrove, cellOf, cellX, cellZ, cellS, pushCache: new Map() };
}

/** Section 44.6: the walls' push for a plan in a flood, by search cell (the game's own pushSources and pushAt). */
function pushFor(space: SearchSpace, plan: readonly number[], flood: FloodIndex): Float32Array | null {
  const board = space.day.board;
  const walls = plan.slice(0, FLOOD_AFTER[flood]).filter((b) => b >= 0 && buildKind(board, b) === "wall");
  if (!walls.length) return null;
  const key = `${flood}:${[...walls].sort((a, b) => a - b).join(",")}`;
  let raise = space.pushCache.get(key);
  if (!raise) {
    raise = new Float32Array(space.cellCount);
    for (const src of pushSources(board, walls, flood)) {
      for (let k = 0; k < space.cellCount; k++) raise[k] += pushAt(board, src, space.cellOf[k], space.cellX[k], space.cellZ[k], space.cellS[k]);
    }
    if (space.pushCache.size > 20000) space.pushCache.clear();
    space.pushCache.set(key, raise);
  }
  return raise;
}

/** The search's score of a plan: points by the sufficient test, plus a little for progress towards each home. */
export function proxyScore(space: SearchSpace, plan: readonly number[]): { points: number; score: number; dry: [number, number]; festDry: [boolean, boolean] } {
  const n = space.cellCount;
  const drops: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)];
  for (const flood of [0, 1] as FloodIndex[]) {
    const floodAt = FLOOD_AFTER[flood];
    for (const kind of ACTION_KINDS) {
      const remain = new Float32Array(n).fill(1);
      let any = false;
      // Section 44.5: the standing mangroves no wall has cut down by this flood; the targets count from the base, so
      // the drop is what the plan adds to (or, where a wall cut them, takes from) the base's
      if (kind === "mangrove") {
        const upTo = plan.slice(0, floodAt);
        for (const [tile, g] of space.standing) {
          if (upTo.includes(tile + WALL)) continue;
          for (let k = 0; k < g.cells.length; k++) remain[g.cells[k]] *= 1 - g.a[k];
        }
        any = space.standing.size > 0;
      }
      plan.forEach((build, index) => {
        const action = index + 1;
        if (action > floodAt || build < 0) return;
        if (buildKind(space.day.board, build) !== kind) return;
        const g = space.give.get(build);
        if (!g) return;
        any = true;
        const half = kind === "desilt" && floodAt - action > SILT_BACK_AFTER ? 0.5 : 1;
        for (let k = 0; k < g.cells.length; k++) remain[g.cells[k]] *= 1 - g.a[k] * half;
      });
      if (any) {
        const cap = EFFECTS[kind].cap[flood];
        const d = drops[flood];
        const base = kind === "mangrove" ? space.baseMangrove[flood] : null;
        for (let i = 0; i < n; i++) d[i] += cap * (1 - remain[i]) - (base ? base[i] : 0);
      }
    }
    const raise = pushFor(space, plan, flood);
    if (raise) for (let i = 0; i < n; i++) drops[flood][i] -= raise[i];
  }
  let points = 0;
  let shaping = 0;
  const dry: [number, number] = [0, 0];
  const festDry: [boolean, boolean] = [false, false];
  // Section 44.7: the stars a flood's homes win (every home dry in either flood; 85% in the big flood)
  const homes: [number, number] = [0, 0];
  const guardsWet: [number, number] = [0, 0];
  for (const t of space.targets) {
    const d = drops[t.flood];
    if (t.guard) {
      // water over the margin, summed: past the budget the home floods (the search wants none of that)
      let over = 0;
      for (let k = 0; k < t.cells.length; k++) over += Math.max(0, -d[t.cells[k]] - t.need[k]);
      if (over > t.budget) {
        shaping -= POINTS_PER_HOME * 2;
        guardsWet[t.flood]++;
      }
      continue;
    }
    if (!t.allowWet) homes[t.flood]++;
    let wet = 0;
    let worst = 1;
    let progress = 0;
    let left = 0;
    let total = 0;
    for (let k = 0; k < t.cells.length; k++) {
      const r = d[t.cells[k]] / t.need[k];
      if (r < 1) wet++;
      worst = Math.min(worst, r);
      progress += Math.min(1, r);
      left += Math.max(0, t.need[k] - d[t.cells[k]]);
      total += t.need[k];
    }
    const ok = t.allowWet || !t.budget ? wet <= t.allowWet : left <= t.budget;
    if (!t.allowWet && t.budget) worst = Math.max(0, 1 - (left - t.budget) / Math.max(1e-6, total - t.budget));
    if (ok) {
      points += t.weight;
      // The Festa in the high tide earns no points, but the search should still want it dry.
      if (t.allowWet && t.flood === 0) shaping += 30;
      if (t.allowWet) festDry[t.flood] = true;
      else dry[t.flood]++;
    } else {
      shaping += t.allowWet ? (Math.max(t.weight, 30) * 0.5 * progress) / t.cells.length : t.weight * 0.5 * Math.max(0, worst);
    }
  }
  // Section 44.7: nature on the creek. 10 points a mangrove bank; star 5 wants the banks' life at least what it was, so
  // every unit of life short of that costs the search about a star's worth.
  let life = 0;
  let base = 0;
  let mangroveBanks = 0;
  for (const tile of space.banks) {
    const standing = space.day.board.tiles[tile].standing;
    const was = standing ? "mangrove" : "mud";
    let state: keyof typeof NATURE_LIFE = was;
    for (const b of plan) if (b >= 0 && buildTile(b) === tile) state = b >= WALL ? "wall" : "mangrove";
    life += NATURE_LIFE[state];
    base += NATURE_LIFE[was];
    if (state === "mangrove") mangroveBanks++;
  }
  points += mangroveBanks * POINTS_PER_MANGROVE_BANK;
  for (const f of [0, 1] as FloodIndex[]) {
    const lost = homes[f] - dry[f] + guardsWet[f];
    if (lost === 0) shaping += NATURE_STAR;
    if (f === 1 && lost <= homes[1] * (1 - STAR_HOMES_SHARE)) shaping += NATURE_STAR;
  }
  shaping += life >= base ? NATURE_STAR : -NATURE_STAR * 0.5 * (base - life);
  return { points, score: points + shaping, dry, festDry };
}

/** What a star is worth to the search. */
const NATURE_STAR = 150;

/** True when the plan already builds on c's tile (leaving out action `skip`, the one being replaced). */
function taken(plan: readonly number[], c: number, skip = -1): boolean {
  const tile = buildTile(c);
  return plan.some((b, i) => i !== skip && buildTile(b) === tile);
}

/** Greedy, then swaps and moves, until nothing improves. Returns the best plan found (tile indices in action order). */
export function searchPlan(space: SearchSpace, options: { passes?: number; start?: number[]; length?: number; restarts?: number; seed?: number } = {}): number[] {
  const restarts = options.restarts ?? 1;
  let best: number[] = [];
  let bestScore = -Infinity;
  let seed = options.seed ?? 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let r = 0; r < restarts; r++) {
    const plan = improvePlan(space, greedyPlan(space, options, r === 0 ? null : rand), options.passes ?? 6);
    const s = proxyScore(space, plan).score;
    if (s > bestScore) {
      bestScore = s;
      best = plan;
    }
  }
  return best;
}

/** One action at a time, the tile that helps most (or, with `rand`, one of the three that help most). */
function greedyPlan(space: SearchSpace, options: { start?: number[]; length?: number }, rand: (() => number) | null): number[] {
  const cands = space.candidates;
  const plan: number[] = options.start ? [...options.start] : [];
  while (plan.length < (options.length ?? ACTIONS)) {
    const top: { c: number; s: number }[] = [];
    for (const c of cands) {
      if (taken(plan, c)) continue;
      const s = proxyScore(space, [...plan, c]).score;
      top.push({ c, s });
    }
    if (!top.length) break;
    top.sort((a, b) => b.s - a.s);
    plan.push(rand ? top[Math.floor(rand() * Math.min(3, top.length))].c : top[0].c);
  }
  return plan;
}

function improvePlan(space: SearchSpace, start: number[], passes: number): number[] {
  const cands = space.candidates;
  let plan = start;
  let current = proxyScore(space, plan).score;
  for (let pass = 0; pass < passes; pass++) {
    let improved = false;
    for (let i = 0; i < plan.length; i++) {
      // Replace action i by another tile.
      for (const c of cands) {
        if (taken(plan, c, i)) continue;
        const trial = [...plan];
        trial[i] = c;
        const s = proxyScore(space, trial).score;
        if (s > current + 1e-6) {
          plan = trial;
          current = s;
          improved = true;
        }
      }
      // Move action i to another place in the order (which flood it meets, how fresh a desilt is).
      for (let j = 0; j < plan.length; j++) {
        if (j === i) continue;
        const trial = [...plan];
        const [t] = trial.splice(i, 1);
        trial.splice(j, 0, t);
        const s = proxyScore(space, trial).score;
        if (s > current + 1e-6) {
          plan = trial;
          current = s;
          improved = true;
        }
      }
    }
    if (!improved) break;
  }
  return plan;
}
