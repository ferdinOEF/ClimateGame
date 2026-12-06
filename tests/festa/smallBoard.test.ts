import { describe, expect, it } from "vitest";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { KHAZAN_TILES, STRETCH_BRIDGE, STRETCH_END_TILE, WALL, alongCreek, stretchOf } from "@core/festa/board";
import { cannotBuild } from "@core/festa/rules";

/** Section 46.2 (owner decision of 6 December): a smaller board, on the Festa's side of the creek. */
const { board } = loadFestaDay();
const playable = board.tiles.flatMap((t, i) => (t.playable ? [i] : []));
const of = (f: (t: (typeof board.tiles)[number]) => boolean) => playable.filter((i) => f(board.tiles[i]));

describe("Section 46.2: the playable tiles", () => {
  it("the creek from the bridge north of the Festa down to the khazans: 18 tiles", () => {
    expect(STRETCH_BRIDGE).toBe(1);
    expect(STRETCH_END_TILE).toBe(1441);
    expect(of((t) => t.type === "creek")).toEqual([544, 588, 635, 689, 744, 797, 850, 902, 955, 1005, 1057, 1112, 1166, 1221, 1275, 1330, 1385, 1439]);
    // nothing north of the bridge
    const { from } = stretchOf(board.scene);
    for (const i of playable) if (board.tiles[i].type !== "khazan") expect(alongCreek(board.scene.creek, board.tiles[i].x, board.tiles[i].z).s).toBeGreaterThanOrEqual(from);
  });

  it("the Festa side banks along it: 11 bare and 4 with standing mangroves; none on the far bank", () => {
    expect(of((t) => t.type === "bank" && !t.standing)).toEqual([589, 636, 690, 745, 798, 851, 1058, 1113, 1167, 1222, 1440]);
    expect(of((t) => t.standing)).toEqual([545, 903, 956, 1006]);
    for (const i of of((t) => t.type === "bank")) expect(alongCreek(board.scene.creek, board.tiles[i].x, board.tiles[i].z).side).toBe(board.festaSide);
    const farBanks = board.tiles.filter((t) => t.type === "bank" && alongCreek(board.scene.creek, t.x, t.z).side !== board.festaSide);
    expect(farBanks.length).toBeGreaterThan(0);
    for (const t of farBanks) expect(t.playable).toBe(false);
  });

  it("five khazans only, 1386, 1387, 1388, 1441 and 1442; 1386 is khazan land and takes no mangrove or wall", () => {
    expect([...KHAZAN_TILES]).toEqual([1386, 1387, 1388, 1441, 1442]);
    expect(of((t) => t.type === "khazan")).toEqual([1386, 1387, 1388, 1441, 1442]);
    expect(board.tiles[1386].actions).toEqual(["khazan"]);
    expect(cannotBuild(board, [], 1386 + WALL)).toBe("notBuildable");
    for (const i of [1662, 1663, 1664, 1715, 1716, 1717, 1766, 1767, 1332, 1333, 1495, 1496, 1549]) {
      expect(board.tiles[i].playable, `tile ${i}`).toBe(false);
      expect(cannotBuild(board, [], i)).toBe("notBuildable");
    }
    expect(playable).toHaveLength(18 + 15 + 5);
  });

  it("only playable tiles have an action; the rest refuse every build, walls too", () => {
    board.tiles.forEach((t, i) => {
      if (t.playable) expect(t.actions.length).toBeGreaterThan(0);
      else {
        expect(t.action).toBeNull();
        expect(t.actions).toEqual([]);
        expect(cannotBuild(board, [], i)).toBe("notBuildable");
        expect(cannotBuild(board, [], i + WALL)).toBe("notBuildable");
      }
    });
  });
});
