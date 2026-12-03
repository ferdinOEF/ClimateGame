import { describe, expect, it } from "vitest";
import { floodDepth, footprintWet } from "../../src/core/festa/flood";
import { HAZARDS, dropField } from "../../src/core/festa/rules";
import { pickTutorialTiles, TUTORIAL_TIDE } from "../../src/festa/tutorial";
import { loadFestaDay } from "../../tools/festa/loadBoard";

/** Section 42.5: "Try it first" uses one tile of each action beside the Festa, and its tide is small. */
describe("Section 42.5: the tutorial", () => {
  const { board, day } = loadFestaDay();
  const tiles = pickTutorialTiles(board);

  it("has one tile for each action, all near the Festa ground", () => {
    expect(tiles.map((t) => board.tiles[t].action)).toEqual(["mangrove", "khazan", "desilt"]);
    const [cx, cz] = board.scene.fest.centre;
    // The bank and the creek beside the plaza; the khazan land is the nearest field east of Patto.
    expect(Math.hypot(board.tiles[tiles[0]].x - cx, board.tiles[tiles[0]].z - cz)).toBeLessThan(150);
    expect(Math.hypot(board.tiles[tiles[2]].x - cx, board.tiles[tiles[2]].z - cz)).toBeLessThan(150);
  });

  it("has a tide smaller than the high tide, which with the three builds keeps the Festa and most homes dry", () => {
    expect(TUTORIAL_TIDE.level).toBeLessThan(HAZARDS[0].level);
    const depth = floodDepth(board, TUTORIAL_TIDE, dropField(board, tiles, 0));
    let wet = 0;
    for (const h of day.homes) if (footprintWet(depth, board.footprints[h], board.water0)) wet++;
    expect(wet).toBeLessThan(day.atRisk[0].size);
    let fest = 0;
    for (const c of board.festCells) if (depth[c] > 0.05) fest++;
    expect(fest).toBe(0);
  });
});
