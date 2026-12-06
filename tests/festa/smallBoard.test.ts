import { describe, expect, it } from "vitest";
import { loadFestaDay, readScene } from "../../tools/festa/loadBoard";
import { HOMES_NEAR_FESTA, KHAZAN_FIELD_TILES, KHAZAN_OPEN_FIELD, PLAYABLE_CREEK_RADIUS, WALL } from "@core/festa/board";
import { cannotBuild } from "@core/festa/rules";

/** Section 44.1: a small board by the Festa. */
const { board, day } = loadFestaDay();
const playable = board.tiles.flatMap((t, i) => (t.playable ? [i] : []));

describe("Section 44.1: the playable tiles", () => {
  it("are the creek and bank tiles within 250 m of the Festa and the 8 khazan tiles of the field nearest it, and (Section 45.5) the 9 of the open field: 68", () => {
    expect(PLAYABLE_CREEK_RADIUS).toBe(250);
    expect(KHAZAN_FIELD_TILES).toBe(8);
    const kinds = (type: string) => playable.filter((i) => board.tiles[i].type === type).length;
    expect(kinds("creek")).toBe(20);
    expect(kinds("bank")).toBe(31);
    expect(KHAZAN_OPEN_FIELD).toEqual([1332, 1333, 1387, 1388, 1441, 1442, 1495, 1496, 1549]);
    expect(playable.filter((i) => board.tiles[i].type === "khazan").sort((a, b) => a - b)).toEqual([...KHAZAN_OPEN_FIELD, 1662, 1663, 1664, 1715, 1716, 1717, 1766, 1767]);
    expect(playable.length).toBe(68);
    const [fx, fz] = readScene().fest.centre;
    for (const i of playable) {
      const t = board.tiles[i];
      if (t.type === "khazan" && KHAZAN_OPEN_FIELD.includes(i)) expect(Math.hypot(t.x - fx, t.z - fz)).toBeLessThanOrEqual(PLAYABLE_CREEK_RADIUS + 60);
      if (t.type !== "khazan") expect(Math.hypot(t.x - fx, t.z - fz)).toBeLessThanOrEqual(PLAYABLE_CREEK_RADIUS);
    }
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
    // a bank far from the Festa, buildable before Section 44, is refused now
    const farBank = board.tiles.findIndex((t) => t.type === "bank" && !t.playable);
    expect(farBank).toBeGreaterThanOrEqual(0);
    expect(cannotBuild(board, [], farBank)).toBe("notBuildable");
  });

  it("homes are only within 300 m of the Festa: 170 in the zone; at risk with nothing built, 9 in the high tide and 79 in the big flood", () => {
    // Section 44.1 found 15 and 81; Section 44.5 put the standing mangroves in the base and retuned the high tide (2.0 m)
    // and the mangroves' reach (70 m), 17 and 81; Section 44's balance (the mangroves' reach 95 m, the big flood 3.1 m)
    expect(HOMES_NEAR_FESTA).toBe(300);
    expect(day.zone).toHaveLength(170);
    expect(day.atRisk[0].size).toBe(9);
    expect(day.atRisk[1].size).toBe(79);
  });
});
