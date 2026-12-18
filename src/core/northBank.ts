import { axialKey, neighbors, type AxialCoord } from "./hex";

/*
 * Section 51.2, owner decision of 18 December 2026: the north bank of the Mandovi (Betim, Reis Magos, Porvorim: the
 * whole top of Panjim's map across the river) is out of play. It is drawn greyed out, as tiles outside the play area
 * are; nothing is built there, nothing there is hovered or clicked, and its homes are never at risk and never counted
 * (homes at risk, points, stars, the bots, the server's replay). A sea tile does not become a first sea tile by
 * touching it (`GameState.isFirstSea`). The Mandovi itself is not part of it and stays as it is.
 *
 * This is the one place the region is defined; the rule and the drawing both read it (`PlacedTile.northBank`, set by
 * `levels/levelMap.ts`).
 */

/** The ground the north bank is made of: what the map generator's north of the Mandovi fill walks (buildPanajiMap.ts). */
const BANK_TERRAINS = new Set(["land", "beach", "estuary"]);

/**
 * The north bank's tiles: the land, beach and estuary joined to the board's top two rows (the generator's own north of
 * the Mandovi rule, so it never crosses the river), and any tile it closes in, cut off from the rest of the board (the
 * little inlets inside Reis Magos). Empty on a map whose top rows are not land.
 */
export function northBankKeys(tiles: readonly { coord: AxialCoord; terrainId: string }[]): Set<string> {
  const terrain = new Map(tiles.map((tile) => [axialKey(tile.coord), tile.terrainId]));
  const bank = new Set(tiles.filter((tile) => tile.coord.r <= 1 && BANK_TERRAINS.has(tile.terrainId)).map((tile) => axialKey(tile.coord)));
  const walk = (start: Iterable<string>, into: Set<string>, step: (key: string) => boolean): void => {
    const queue = [...start];
    while (queue.length > 0) {
      const [q, r] = queue.pop()!.split(",").map(Number);
      for (const n of neighbors({ q, r })) {
        const key = axialKey(n);
        if (terrain.has(key) && !into.has(key) && step(key)) {
          into.add(key);
          queue.push(key);
        }
      }
    }
  };
  if (bank.size === 0) return bank;
  walk(bank, bank, (key) => BANK_TERRAINS.has(terrain.get(key)!));
  // What the rest of the board reaches from its southern half without crossing the bank; anything left is closed in.
  const bottom = Math.max(...tiles.map((tile) => tile.coord.r));
  const reached = new Set(tiles.filter((tile) => tile.coord.r >= bottom / 2 && !bank.has(axialKey(tile.coord))).map((tile) => axialKey(tile.coord)));
  walk(reached, reached, (key) => !bank.has(key));
  for (const key of terrain.keys()) if (!reached.has(key)) bank.add(key);
  return bank;
}
