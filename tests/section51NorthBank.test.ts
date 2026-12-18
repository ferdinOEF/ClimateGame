import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { northBankKeys } from "../src/core/northBank";
import { mapById } from "../src/levels/levelMap";
import { newPanjimRun } from "../src/levels/panjimRun";
import { ELEMENT_BY_ID } from "../src/core/elements";
import { axialKey, neighbors } from "../src/core/hex";
import { previewLost } from "../tools/bestPlan/plan";
import { computeCombos } from "../src/core/combos";
import { shelterOf } from "../src/core/climate";
import { resolveChallenge } from "../src/core/zones";

/**
 * Section 51.2 (owner decision of 18 December 2026): the north bank of the Mandovi (Betim, Reis Magos, Porvorim) is out
 * of play. One region in the core (`core/northBank.ts`) for the rule and the drawing.
 */
const map = mapById("panaji")!;
const bank = new Set(map.tiles.filter((t) => t.northBank).map((t) => axialKey(t.coord)));
const terrainOf = new Map(map.tiles.map((t) => [axialKey(t.coord), t.terrainId]));

describe("51.2 the north bank is out of play", () => {
  it("is one region: 137 tiles across the Mandovi, the river not among them", () => {
    expect(bank.size).toBe(137);
    expect([...northBankKeys(map.tiles)].sort()).toEqual([...bank].sort());
    // The land of the generator's north of the Mandovi fill, and the three inlets it closes in.
    const unplayable = new Set(map.unplayable.map(([q, r]) => `${q},${r}`));
    expect([...bank].filter((key) => !unplayable.has(key)).sort()).toEqual(["0,1", "1,0", "6,0"]);
    expect([...bank].filter((key) => terrainOf.get(key) === "river")).toEqual([]);
    // Every north bank tile is scenery, and no other map has one.
    expect(map.tiles.filter((t) => t.northBank && !t.scenery)).toEqual([]);
    expect(mapById("tutorial")!.tiles.some((t) => t.northBank)).toBe(false);
  });

  it("takes no build of any kind, and makes no sea tile a first sea tile", () => {
    const state = newPanjimRun({ objectives: false, points: false }).state;
    for (const key of bank) {
      const [q, r] = key.split(",").map(Number);
      for (const def of ELEMENT_BY_ID.values()) expect(state.canBuild({ q, r }, def.id), `${def.id} at ${key}`).toBe(false);
    }
    for (const tile of map.tiles) {
      if (!state.isFirstSea(tile.coord)) continue;
      const land = neighbors(tile.coord).map(axialKey).filter((key) => ["land", "beach"].includes(terrainOf.get(key) ?? ""));
      expect(land.some((key) => !bank.has(key)), axialKey(tile.coord)).toBe(true);
    }
  });

  it("its 90 homes are never at risk and never counted, in any storm", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    const homes = [...bank].filter((key) => ELEMENT_BY_ID.get(run.state.elements.get(key)?.elementId ?? "")?.kind === "building");
    expect(homes).toHaveLength(90);
    const climate = run.climate!;
    for (const challenge of run.schedule) {
      expect(previewLost(run, run.state, challenge).filter((key) => bank.has(key)), challenge.id).toEqual([]);
      const board = run.state.clone();
      board.turn = challenge.turn - 1;
      const outcome = resolveChallenge(board, run.zones!, challenge.kind, run.intensityOf(challenge), climate.intensityPerStrength, computeCombos(board).bonus, run.houseStarsFor(challenge), run.houseRule, undefined, run.landfallOf(challenge), shelterOf(challenge), challenge.wind);
      expect(outcome.damagedHouses.filter((key) => bank.has(key)), challenge.id).toEqual([]);
    }
  });

  it("is drawn greyed out and takes no click or hover (the session and the terrain read the same flag)", () => {
    const session = readFileSync("src/app/gameSession.ts", "utf8");
    expect(session).toContain("if (state.placed.get(key)?.northBank) return;");
    const terrain = readFileSync("src/render/terrainMeshManager.ts", "utf8");
    expect(terrain).toContain("this.outOfPlay = new Set(mapTiles.filter((tile) => tile.northBank)");
  });
});
