import type { AxialCoord } from "./hex";
import { axialKey } from "./hex";
import type { GameState } from "./gameState";

/**
 * Section 48.2 (option C, owner decision): every tile where at least one build fits is marked in the colour of what
 * fits there. A game display rule, read by the renderer only.
 *
 *   - `gold`: a dune or a pandanus fits;
 *   - `jade`: a mangrove or a khazan fits;
 *   - `sky`: St Inez creek, until it is dredged (Section 48.4: its one action);
 *   - `white`: only an engineered defense fits (a seawall on the shore, a small dam upstream);
 *   - `sea`: a sea tile where only a sea defense fits: a faint dotted rim, so the sea is not crowded.
 *
 * A tile where nothing fits (a full tile, a dredged creek, the sea beyond the first tile) has no family.
 */
export type BuildFamily = "gold" | "jade" | "sky" | "white" | "sea";

/** The creek's tiles and whether it has been cleaned (Section 48.4). */
export interface CreekMarks {
  keys: ReadonlySet<string>;
  clean: boolean;
}

const GOLD = new Set(["dune", "sandy_vegetation"]);
const JADE = new Set(["mangrove", "khazan"]);

export function buildFamilyAt(state: GameState, coord: AxialCoord, creek?: CreekMarks): BuildFamily | null {
  const key = axialKey(coord);
  if (creek?.keys.has(key)) return creek.clean ? null : "sky";
  const fits = state.buildableAt(coord);
  if (fits.length === 0) return null;
  if (fits.some((def) => GOLD.has(def.id))) return "gold";
  if (fits.some((def) => JADE.has(def.id))) return "jade";
  if (state.placed.get(key)?.terrainId === "coast") return "sea";
  return "white";
}

/** Every tile's family, by tile key; tiles with none are absent. */
export function buildFamilies(state: GameState, creek?: CreekMarks): Map<string, BuildFamily> {
  const out = new Map<string, BuildFamily>();
  for (const tile of state.placed.values()) {
    const family = buildFamilyAt(state, tile.coord, creek);
    if (family) out.set(axialKey(tile.coord), family);
  }
  return out;
}

/**
 * Section 49.1: what the families depend on, as one string: the builds (and whether each is broken), the claimed,
 * reserved and unbuildable tiles, the excluded elements and the creek. The overlay recomputes the families only when
 * this changes (it used to check every tile every 400 ms). The tiles themselves never change during a game.
 */
export function boardSignature(state: GameState, creek?: CreekMarks): string {
  const parts: string[] = [
    String(state.claimed.size),
    String(state.reserved.size),
    String(state.unbuildable.size),
    [...state.excludedElements].join("+"),
    creek ? (creek.clean ? "clean" : "choked") : "-"
  ];
  for (const [key, inst] of state.elements) parts.push(`${key}=${inst.elementId}${inst.broken ? "!" : ""}`);
  return parts.join("|");
}
