import { axialToWorld } from "./hex";
import { ELEMENT_BY_ID } from "./elements";
import type { GameState } from "./gameState";
import type { ChallengeKind } from "./climate";
import { computeWater, damageAt, floodRoutes, floodsHouse, floodSources, routeTo, seawardOf, type StormInput, type WaterBoard } from "./hazardModel";

/**
 * The forecast cone at the start of a storm's phase (Section 6.1): where the
 * storm will come from and what it will reach, drawn from the hazard model
 * itself, never a separate picture.
 *
 *   - BANDS: every tile the storm's water reaches on a board with no
 *     defences at all (the worst a player can face), in three bands by how
 *     deep it would stand (`coneBands`): the deeper, the surer. So every house
 *     that could be lost lies inside the cone. At sea (a cyclone only), the
 *     same, inside the wedge the surge comes in through.
 *   - AREA TO PROTECT: the houses the storm takes with the defences standing
 *     now (the resolver's own answer, passed in): exactly what is at stake.
 *   - WHERE THEY MEET (the compound storm): the tiles where the surge and
 *     the river water stand at about the same height, so each holds the
 *     other back: the river mouth and the Mandovi waterfront.
 *   - TRACKS: a cyclone's comes from the open sea onto its landfall; a
 *     flood's runs from its source (the level's own, Section 16.5: Panaji's
 *     upstream Mandovi; else the most upstream river tile) down the channels
 *     to the wetland it floods deepest.
 *
 * Pure: no DOM, no renderer. Points are world coordinates (hex size 1).
 */
export type ConeBand = 1 | 2 | 3;

export interface ConeTrack {
  kind: "cyclone" | "flood";
  /** World x/z, from where the water comes to where it goes. */
  points: { x: number; z: number }[];
}

export interface ForecastCone {
  challengeId: string;
  kind: ChallengeKind;
  /** 3 most likely, 2 likely, 1 possible, by tile key. */
  bands: Map<string, ConeBand>;
  /** The houses the storm takes with the defences as they stand. */
  area: string[];
  /** Compound only: where the surge and the river water meet. */
  meet: string[];
  tracks: ConeTrack[];
}

/**
 * The bands by depth: the deepest third of the tiles the storm reaches is
 * Most likely, the next third Likely, the shallowest third Possible (equal
 * depths share the darker band). A rank, not a strength cut-off: the river
 * and the wetlands flood at any strength, so a cut-off by strength put almost
 * a whole flood in one band.
 */
export function coneBands(reached: readonly (readonly [string, number])[]): Map<string, ConeBand> {
  const sorted = [...reached].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const bands = new Map<string, ConeBand>();
  if (sorted.length === 0) return bands;
  const cut = (share: number) => sorted[Math.max(0, Math.ceil(sorted.length * share) - 1)][1];
  const mostLikely = cut(1 / 3);
  const likely = cut(2 / 3);
  for (const [key, depth] of sorted) bands.set(key, depth >= mostLikely ? 3 : depth >= likely ? 2 : 1);
  return bands;
}
/** Where they meet: the surge and the river water within this ratio of each other. */
export const MEET_RATIO = 0.75;
/** The wedge at sea a cyclone comes in through: its half-angle and its reach in hexes. */
export const SEA_WEDGE = { halfAngleDeg: 35, reachHex: 8 };

const WATER = new Set(["coast"]);

/**
 * A board with every defence the player built removed: the worst a player can face. Section 41.6: the nature that
 * stood from the first turn stays, as in the storm's path (core/zones.ts).
 */
function bare(state: GameState): GameState {
  const copy = state.clone();
  for (const [key, inst] of [...copy.elements]) {
    const def = ELEMENT_BY_ID.get(inst.elementId);
    if (def && (def.effects.resilience ?? 0) > 0 && !inst.fromStart) copy.elements.delete(key);
  }
  // Section 48.8: with nothing built, St Inez creek is choked.
  if (copy.creek) copy.creek.clean = false;
  return copy;
}

const world = (key: string): { x: number; z: number } => {
  const [q, r] = key.split(",").map(Number);
  return axialToWorld({ q, r }, 1);
};

/** The direction from a landfall site out to open sea (the hazard model's own, which the wind blows along). */
const seaward = seawardOf;

/** The cyclone's track: from open sea, through its landfall site, a little way inland (or on to `end`, the place it comes for). */
function cycloneTrack(board: WaterBoard, site: string, end?: string): ConeTrack {
  const at = world(site);
  const out = seaward(board, site);
  const unit = Math.sqrt(3);
  return {
    kind: "cyclone",
    points: [
      { x: at.x + out.x * unit * 7, z: at.z + out.z * unit * 7 },
      { x: at.x + out.x * unit * 3, z: at.z + out.z * unit * 3 },
      { x: at.x, z: at.z },
      end ? world(end) : { x: at.x - out.x * unit * 1.6, z: at.z - out.z * unit * 1.6 }
    ]
  };
}

/** Every other tile of a path, the ends kept: a smooth line, not a staircase. */
function trackOf(path: string[]): ConeTrack {
  return { kind: "flood", points: path.filter((_, i) => i % 2 === 0 || i === path.length - 1).map(world) };
}

/** The flood's track: the shortest way along the channels from its source to `target`. */
function floodTrack(board: WaterBoard, target: string): ConeTrack | null {
  // The level's source when it names one; else the most upstream river tile.
  let starts: string[] = board.floodSource ? floodSources(board) : [];
  if (starts.length === 0) {
    let start: string | null = null;
    for (const [key, index] of board.riverIndex) {
      if (board.tiles.get(key)!.terrainId !== "river") continue;
      if (start === null || index < board.riverIndex.get(start)!) start = key;
    }
    starts = start ? [start] : [];
  }
  if (starts.length === 0) return null;
  const from = new Map<string, string | null>(starts.map((key) => [key, null]));
  const queue = [...starts];
  for (let i = 0; i < queue.length && !from.has(target); i++) {
    for (const n of board.tiles.get(queue[i])!.neighbours) {
      if (from.has(n)) continue;
      const terrain = board.tiles.get(n)!.terrainId;
      if (n !== target && terrain !== "river" && terrain !== "estuary") continue;
      from.set(n, queue[i]);
      queue.push(n);
    }
  }
  if (!from.has(target)) return null;
  const path: string[] = [];
  for (let at: string | null = target; at; at = from.get(at) ?? null) path.unshift(at);
  return trackOf(path);
}

/**
 * The cone for one storm. `storm` is its kind, strength and landfall; `lost`
 * is the resolver's houses lost on the board as it stands (the area to
 * protect); `isHouse` says which tiles hold a house.
 */
export function forecastCone(
  challengeId: string,
  state: GameState,
  board: WaterBoard,
  storm: StormInput,
  lost: readonly string[],
  options: {
    combos?: ReadonlyMap<string, number>;
    landfallZoneTiles?: readonly string[];
    /** The storm's own area (Section 16.5): the flood's track runs into it, to the home at risk there the water reaches last. */
    trackInto?: ReadonlySet<string>;
    /** The place a cyclone comes for (Section 16.4: Sharada Mandir School): its track ends there. */
    trackEnd?: string;
  } = {}
): ForecastCone {
  const water = computeWater(bare(state), storm, { landfallZoneTiles: options.landfallZoneTiles });
  const site = storm.kind !== "flood" && storm.landfall !== null ? board.sites[storm.landfall] : null;
  // At sea only the wedge a cyclone comes in through; the open sea elsewhere is not the forecast.
  const at = site ? world(site) : null;
  const out = site ? seaward(board, site) : null;
  const cos = Math.cos((SEA_WEDGE.halfAngleDeg * Math.PI) / 180);
  const inWedge = (key: string): boolean => {
    if (!at || !out) return false;
    const p = world(key);
    const dx = p.x - at.x;
    const dz = p.z - at.z;
    const distance = Math.hypot(dx, dz);
    if (distance > SEA_WEDGE.reachHex * Math.sqrt(3)) return false;
    return distance < 0.01 || (dx * out.x + dz * out.z) / distance >= cos;
  };
  // Never scenery (the north bank, the east edge): not part of the game.
  // Water and wind together (Section 12): every house the storm could take is inside the cone.
  const reached = [...new Set([...water.depth.keys(), ...water.wind.keys()])].filter((key) => !state.isScenery(key) && (!WATER.has(board.tiles.get(key)!.terrainId) || inWedge(key)));
  const bands = coneBands(reached.map((key) => [key, damageAt(water, key)] as const));
  const tracks: ConeTrack[] = [];
  if (site) tracks.push(cycloneTrack(board, site, options.trackEnd));
  let meet: string[] = [];
  if (storm.kind !== "cyclone") {
    // From the level's own source (Section 16.5): along the water's own route to the home the flood
    // reaches last of those it would take with nothing built (so the line stays put as the player
    // builds), in the storm's own area when it has one.
    let track: ConeTrack | null = null;
    if (board.floodSource) {
      const routes = floodRoutes(board, storm);
      const into = (key: string): boolean => (options.trackInto ? options.trackInto.has(key) : true);
      const homes = [...state.elements]
        .filter(([key, inst]) => ELEMENT_BY_ID.get(inst.elementId)?.kind === "building" && inst.degradeAmount < 1 && !state.isScenery(key) && water.flood.has(key) && floodsHouse(damageAt(water, key)))
        .map(([key]) => key);
      const paths = homes.filter(into).map((key) => routeTo(routes, key)).filter((path) => path.length > 1);
      paths.sort((a, b) => b.length - a.length || (a[a.length - 1] < b[b.length - 1] ? -1 : 1));
      if (paths.length > 0) track = trackOf(paths[0]);
    }
    if (!track) {
      // Else the track ends in the wetland it floods deepest.
      let target: string | null = null;
      for (const [key, depth] of water.flood) {
        if (board.tiles.get(key)!.terrainId !== "estuary") continue;
        if (target === null || depth > water.flood.get(target)! || (depth === water.flood.get(target)! && key < target)) target = key;
      }
      track = target ? floodTrack(board, target) : null;
    }
    if (track) tracks.push(track);
  }
  if (storm.kind === "compound") {
    meet = [...water.surge.keys()].filter((key) => {
      if (WATER.has(board.tiles.get(key)!.terrainId)) return false;
      const surge = water.surge.get(key)!;
      const flood = water.flood.get(key) ?? 0;
      return flood > 0 && Math.min(surge, flood) / Math.max(surge, flood) >= MEET_RATIO;
    });
  }
  return { challengeId, kind: storm.kind, bands, area: [...lost], meet, tracks };
}

/**
 * The line over the forecast's map (Section 8), on the start popup and the
 * result cards: "The first cyclone lands in 5 years", "The flood comes in 10
 * years", "The cyclone and flood arrive together in 10 years".
 */
export function forecastLine(kind: ChallengeKind, years: number, first: boolean): string {
  const span = `${years} year${years === 1 ? "" : "s"}`;
  if (kind === "cyclone") return `The ${first ? "first " : ""}cyclone lands in ${span}`;
  if (kind === "flood") return `The flood comes in ${span}`;
  return `The cyclone and flood arrive together in ${span}`;
}
