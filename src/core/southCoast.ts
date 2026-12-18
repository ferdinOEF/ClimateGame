/**
 * Section 50.2 (owner decision of 18 December 2026, from the review of that day): nothing can be built on Panjim's
 * south shore, from Dona Paula eastward along the bottom of the map. A game rule.
 *
 * The region: every tile of the Panjim board in row `fromRow` or below (the sea's first tiles there, where only a
 * breakwater or seawall fitted, and the land on the shore, where only a seawall fitted), except `keep`: the Dona Paula
 * tip on the Miramar side (its beach tile, which belongs to the west coast with Miramar and Caranzalem). The west
 * coast keeps its tiles. No home there is in any storm's path (Section 50.2's check: none of the 7, 50 or 62 homes at
 * risk in the 2030, 2040 and 2050 storms is in row 29 or below), so no home needs these tiles.
 *
 * The tiles join the board's unbuildable set (levels/balance.ts `boardSetup`), which the placement rule
 * (`GameState.buildableAt`, so `canBuild` and every build card) reads: no rim, no fill, no ring, no build card.
 */
export const SOUTH_COAST_NO_BUILD = {
  /** The board it applies to (src/data/maps/panaji.json). */
  mapId: "panaji",
  /** The first row of the south shore. */
  fromRow: 31,
  /** Tiles in those rows that keep their builds: the Dona Paula tip on the Miramar side. */
  keep: ["-15,31"] as readonly string[]
} as const;

/** The south shore's tile keys on a board (empty on every other board). */
export function southCoastNoBuild(mapId: string, tiles: readonly { coord: { q: number; r: number } }[]): Set<string> {
  const out = new Set<string>();
  if (mapId !== SOUTH_COAST_NO_BUILD.mapId) return out;
  for (const { coord } of tiles) {
    const key = `${coord.q},${coord.r}`;
    if (coord.r >= SOUTH_COAST_NO_BUILD.fromRow && !SOUTH_COAST_NO_BUILD.keep.includes(key)) out.add(key);
  }
  return out;
}
