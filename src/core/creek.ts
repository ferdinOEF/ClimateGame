import MODEL_DATA from "@data/hazardModel.json";
import { axialDistance, axialKey, neighbor, type AxialCoord } from "./hex";
import type { GameState } from "./gameState";
import { ELEMENT_BY_ID } from "./elements";

/**
 * St Inez creek. All of it is a game rule (Section 48.4, owner decision of 17 December 2026; the surge rule, Section
 * 49.2, owner decision of 18 December 2026).
 *
 * The creek side homes (`creekSideHomes`: within `CREEK_SIDE_HEX` of the creek, on its low banks at or below
 * `CREEK_BANK_M`, and not on the shore's front line, beside a beach or the sea) are not hit by the storm itself: no wind, no surge over the land
 * from the beaches, no flood water from the Mandovi. What takes them is water coming up the creek from its mouth on the
 * Mandovi at Campal: the surge a cyclone pushes up the creek, and the flood water. This holds in all three storms.
 *
 *   - The water enters at the mouth: in a cyclone, the surge's level there; in a flood, the flood's level there; in the
 *     storm that brings both, the higher of the two. "There" is the Mandovi at Campal: its water within
 *     `CREEK_MOUTH_REACH_HEX` of the creek's mouth tile, which land rings. Never below the creek's bed at the mouth (a
 *     storm that does not reach Campal leaves the creek its own water, the rain it holds).
 *   - Choked (as the game starts): the creek cannot carry it away, so it stands `CREEK_CHOKED_M` above that level all
 *     along the creek, overflows, and spreads over the banks into the creek side homes.
 *   - Clean (after Dredge and clean): the creek carries the water away to the Mandovi, and no water stands on its banks:
 *     every creek side home stays dry, in every storm after the dredge.
 *
 * Dredge and clean is one action (a year, as a build), once a game, for the whole creek. It is the only action on the
 * creek: no build stands on a creek tile, and nothing built on the banks or the beaches changes the creek's water. The
 * one place the rule is applied is `pass` in core/hazardModel.ts, so the preview, the resolver, the animation and the
 * server's replay all see it.
 */
const CREEK_DATA = (MODEL_DATA as unknown as { creek: { chokedM: number; mouthReachHex: number } }).creek;
/** How far above the water at its mouth a choked creek's water stands, game metres. */
export const CREEK_CHOKED_M: number = CREEK_DATA.chokedM;
/** The Mandovi "at the mouth": its water tiles within this many hexes of the creek's mouth tile (which land rings). */
export const CREEK_MOUTH_REACH_HEX: number = CREEK_DATA.mouthReachHex;

/** The build log's name for the action (Section 35.1's log, the server's replay). */
export const DREDGE = "dredge";

/** How far from the creek a home counts as a creek side home (the reference study's two tiles). */
export const CREEK_SIDE_HEX = 2;
/** A creek side home stands on the creek's low banks: ground at or below this, game metres (the hills above are not). */
export const CREEK_BANK_M = 4;

/** A board's creek: its tiles, mouth first, and whether it has been cleaned. */
export interface CreekState {
  name: string;
  /** Tile keys, mouth (on the Mandovi) first. */
  order: string[];
  keys: Set<string>;
  clean: boolean;
}

export function newCreek(creek: { name: string; tiles: [number, number][] }): CreekState {
  const order = creek.tiles.map(([q, r]) => `${q},${r}`);
  return { name: creek.name, order, keys: new Set(order), clean: false };
}

/** The creek's tile at its mouth (where the action is logged and the dredger arrives). */
export function creekMouth(creek: CreekState): AxialCoord {
  const [q, r] = creek.order[0].split(",").map(Number);
  return { q, r };
}

/**
 * Section 49.2: the creek's banks: land within `CREEK_SIDE_HEX` of the creek, at or below `CREEK_BANK_M`, in play (not
 * scenery), not the creek itself, and not on the shore's front line (a tile with a beach or the sea beside it: Miramar's
 * and Caranzalem's front homes, and Campal's water edge on the Mandovi, stay the shore defenses' to answer for). Fixed
 * for a map; worked out once.
 */
let bankCache: { first: unknown; order: string; keys: ReadonlySet<string> } | null = null;
export function creekBankTiles(state: GameState): ReadonlySet<string> {
  const creek = state.creek;
  if (!creek) return new Set();
  const first = state.placed.values().next().value;
  const order = creek.order.join(";");
  if (bankCache && bankCache.first === first && bankCache.order === order) return bankCache.keys;
  const coords = creek.order.map((key) => {
    const [q, r] = key.split(",").map(Number);
    return { q, r };
  });
  const keys = new Set<string>();
  for (const [key, tile] of state.placed) {
    if (tile.scenery || creek.keys.has(key) || (tile.elevationM ?? 0) > CREEK_BANK_M) continue;
    if (tile.terrainId !== "land") continue;
    if (!coords.some((c) => axialDistance(c, tile.coord) <= CREEK_SIDE_HEX)) continue;
    let beachFront = false;
    for (let dir = 0; dir < 6 && !beachFront; dir++) {
      const n = neighbor(tile.coord, dir);
      const there = state.placed.get(axialKey(n))?.terrainId;
      if (there === "beach" || there === "coast") beachFront = true;
    }
    if (!beachFront) keys.add(key);
  }
  bankCache = { first, order, keys };
  return keys;
}

/** The homes on the creek's banks (`creekBankTiles`): the creek side homes. */
export function creekSideHomes(state: GameState): string[] {
  const out: string[] = [];
  for (const key of creekBankTiles(state)) {
    const inst = state.elements.get(key);
    if (inst && ELEMENT_BY_ID.get(inst.elementId)?.kind === "building") out.push(key);
  }
  return out;
}
