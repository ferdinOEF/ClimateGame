import { describe, expect, it } from "vitest";
import { festaDepthOf, surgeDepth } from "../../src/core/festa/rules";
import { pickTutorialTiles, TUTORIAL_CM } from "../../src/festa/tutorial";
import { loadFestaDay } from "../../tools/festa/loadBoard";

/** Section 42.5: "Try it first" uses one tile of each action beside the Festa, and its tide is small. */
describe("Section 42.5: the tutorial", () => {
  const { board } = loadFestaDay();
  const tiles = pickTutorialTiles(board);

  it("has one tile for each action, all near the Festa ground", () => {
    expect(tiles.map((t) => board.tiles[t].action)).toEqual(["mangrove", "khazan", "desilt"]);
    const [cx, cz] = board.scene.fest.centre;
    expect(Math.hypot(board.tiles[tiles[0]].x - cx, board.tiles[tiles[0]].z - cz)).toBeLessThan(150);
    expect(Math.hypot(board.tiles[tiles[2]].x - cx, board.tiles[tiles[2]].z - cz)).toBeLessThan(150);
  });

  it("Section 46.1: its small tide stops short of the Festa ground", () => {
    expect(TUTORIAL_CM).toBeLessThan(0);
    expect(festaDepthOf(board, surgeDepth(board, TUTORIAL_CM))).toBe(0);
  });
});
