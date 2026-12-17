import MODEL_DATA from "@data/hazardModel.json";
import { axialDistance, axialKey, type AxialCoord } from "./hex";
import type { GameState } from "./gameState";
import { ELEMENT_BY_ID } from "./elements";

/**
 * Section 48.4: St Inez creek (owner decision of 17 December 2026). All of it is a game rule.
 *
 * The creek starts choked. In a storm that brings a flood (Panjim's 2040 flood and 2050 storm), the water along a
 * choked creek stands `CREEK_CHOKED_M` higher than the flood alone would bring it, so it overflows into the creek side
 * homes; nothing built on the banks or the beaches stops this. Dredge and clean the creek is one action (a year, as a
 * build), once a game, for the whole creek; after it the creek is clean for the rest of the game, and the water on its
 * tiles stands `CREEK_CLEAN_M` lower than the flood alone would bring it. It is the only action on the creek: no build
 * stands on a creek tile. The one place the water rule is applied is `pass` in core/hazardModel.ts, so the preview,
 * the resolver, the animation and the server's replay all see it.
 */
const CREEK_DATA = (MODEL_DATA as unknown as { creek: { chokedM: number; cleanM: number } }).creek;
/** How much higher the water along a choked creek stands, game metres. */
export const CREEK_CHOKED_M: number = CREEK_DATA.chokedM;
/** How much lower the water on a clean creek stands, game metres. */
export const CREEK_CLEAN_M: number = CREEK_DATA.cleanM;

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

/** The homes within `CREEK_SIDE_HEX` of the creek on its low banks (`CREEK_BANK_M`), not on scenery: the creek side homes. */
export function creekSideHomes(state: GameState): string[] {
  const creek = state.creek;
  if (!creek) return [];
  const coords = creek.order.map((key) => {
    const [q, r] = key.split(",").map(Number);
    return { q, r };
  });
  const out: string[] = [];
  for (const [key, inst] of state.elements) {
    if (ELEMENT_BY_ID.get(inst.elementId)?.kind !== "building") continue;
    const tile = state.placed.get(key);
    if (!tile || tile.scenery || (tile.elevationM ?? 0) > CREEK_BANK_M) continue;
    if (coords.some((c) => axialDistance(c, tile.coord) <= CREEK_SIDE_HEX)) out.push(axialKey(tile.coord));
  }
  return out;
}
