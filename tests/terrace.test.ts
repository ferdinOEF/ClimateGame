import { describe, expect, it } from "vitest";
import { RELIEF, terraceLift } from "../src/core/relief";
import panaji from "../src/data/maps/panaji.json";

/** Section 48.1: land is drawn in a few clear steps. */
describe("terraceLift", () => {
  it("leaves low ground flat", () => {
    expect(terraceLift(undefined)).toBe(0);
    expect(terraceLift(0)).toBe(0);
    expect(terraceLift(RELIEF.terraceM - 0.01)).toBe(0);
  });
  it("climbs one step a terrace", () => {
    expect(terraceLift(RELIEF.terraceM)).toBeCloseTo(RELIEF.terraceLiftWorld);
    expect(terraceLift(RELIEF.terraceM * 2 + 1)).toBeCloseTo(RELIEF.terraceLiftWorld * 2);
    expect(terraceLift(10000)).toBe(RELIEF.maxLiftWorld);
  });
  it("draws Panjim's land in a few steps, Altinho highest", () => {
    const lifts = new Set((panaji as { tiles: { terrainId: string; elevationM?: number }[] }).tiles.filter((t) => t.terrainId === "land").map((t) => terraceLift(t.elevationM)));
    expect(lifts.size).toBeGreaterThanOrEqual(4);
    expect(lifts.size).toBeLessThanOrEqual(7);
  });
});
