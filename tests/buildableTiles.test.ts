import { describe, expect, it } from "vitest";
import { buildFamilies, buildFamilyAt } from "../src/core/buildableTiles";
import { newPanjimRun } from "../src/levels/panjimRun";
import { axialKey } from "../src/core/hex";

/** Section 48.2: each tile where a build fits, in the colour of what fits there. */
describe("buildable tiles by family", () => {
  const run = newPanjimRun({ objectives: false, points: false });
  const state = run.state;
  const families = buildFamilies(state);

  it("marks only tiles where something fits", () => {
    for (const [key, family] of families) {
      const [q, r] = key.split(",").map(Number);
      if (family !== "sky") expect(state.buildableAt({ q, r }).length, key).toBeGreaterThan(0);
    }
    for (const tile of state.placed.values()) {
      if (!families.has(axialKey(tile.coord))) expect(state.buildableAt(tile.coord)).toEqual([]);
    }
  });

  it("gold on the beach, jade on the estuary, the dotted rim only at sea, white on the shore", () => {
    const by = (terrain: string): string[] => [...families].filter(([key]) => state.placed.get(key)!.terrainId === terrain).map(([, f]) => f);
    expect(new Set(by("beach"))).toEqual(new Set(["gold"]));
    expect(new Set(by("estuary"))).toEqual(new Set(["jade"]));
    expect(new Set(by("coast"))).toEqual(new Set(["sea"]));
    // Section 50.2: the first sea tiles off the south shore (nothing is built on the south shore).
    expect(by("coast").length).toBe([...state.placed.values()].filter((t) => state.isFirstSea(t.coord) && !state.unbuildable.has(axialKey(t.coord))).length);
    expect(new Set(by("land"))).toEqual(new Set(["white"]));
  });

  it("a full tile loses its family", () => {
    const beach = [...state.placed.values()].find((t) => t.terrainId === "beach" && state.buildableAt(t.coord).length > 0)!;
    const copy = state.clone();
    expect(buildFamilyAt(copy, beach.coord)).toBe("gold");
    copy.build(beach.coord, "dune", false);
    expect(buildFamilyAt(copy, beach.coord)).toBeNull();
  });

  it("the creek is sky until it is clean, then has nothing", () => {
    const keys = new Set(["7,9"]);
    expect(buildFamilyAt(state, { q: 7, r: 9 }, { keys, clean: false })).toBe("sky");
    expect(buildFamilyAt(state, { q: 7, r: 9 }, { keys, clean: true })).toBeNull();
  });
});
