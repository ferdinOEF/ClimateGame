import { describe, expect, it } from "vitest";
import { newPanjimRun } from "../src/levels/panjimRun";
import { SOUTH_COAST_NO_BUILD, southCoastNoBuild } from "../src/core/southCoast";
import { buildFamilies } from "../src/core/buildableTiles";
import { mapById } from "../src/levels/levelMap";

/** Section 50.2 (owner decision of 18 December 2026): nothing can be built on Panjim's south shore. */
describe("Section 50.2: no buildable tiles on the south coast", () => {
  const run = newPanjimRun({ objectives: false, points: false });
  const state = run.state;
  const families = buildFamilies(state);

  it("no tile in the south shore's rows takes a build, except the Dona Paula tip on the Miramar side", () => {
    for (const tile of state.placed.values()) {
      if (tile.coord.r < SOUTH_COAST_NO_BUILD.fromRow) continue;
      const key = `${tile.coord.q},${tile.coord.r}`;
      if (key === "-15,31") continue;
      expect(state.buildableAt(tile.coord), key).toEqual([]);
      expect(families.has(key), key).toBe(false);
    }
  });

  it("the west coast keeps its tiles: Miramar, Caranzalem and the Dona Paula tip", () => {
    for (const key of ["-15,31", "-13,29", "-12,28", "-11,28", "-10,27", "-9,26", "-10,26", "-13,27", "-13,28"]) {
      expect(families.has(key), key).toBe(true);
    }
    expect(families.get("-15,31")).toBe("gold");
  });

  it("is one named region in core, joined to the board's unbuildable tiles; other boards are untouched", () => {
    const map = mapById("panaji")!;
    const keys = southCoastNoBuild("panaji", map.tiles);
    for (const key of keys) expect(state.unbuildable.has(key)).toBe(true);
    expect(keys.has("-15,31")).toBe(false);
    expect(southCoastNoBuild("tutorial", map.tiles).size).toBe(0);
  });

  it("no home on the south shore is in any storm's path, so no home needs those tiles", () => {
    for (const challenge of run.schedule) {
      const south = run.homesAtRiskKeys(challenge).filter((key) => Number(key.split(",")[1]) >= 29);
      expect(south, challenge.id).toEqual([]);
    }
  });
});
