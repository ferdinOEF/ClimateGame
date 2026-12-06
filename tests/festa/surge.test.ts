import { describe, expect, it } from "vitest";
import { BOATS, BOATS_LITE, KHAZAN_MARKER, MARKER_AT, SURGE_MS, SURGE_PARTS, SURGE_SHOTS, driftMetres, festaRise, khazanRise, surgePart, surgeRise, swayAmount, toppleAmount } from "@core/festa/surge";

/** Section 46.5: the surge's timeline, about 27 s in five parts, the same in lite. */
describe("Section 46.5: the surge's timeline", () => {
  it("five parts, end to end, 27 s in all: calm, front, sway, fill, ending", () => {
    expect(SURGE_MS).toBe(27000);
    expect(SURGE_PARTS.map((p) => p.part)).toEqual(["calm", "front", "sway", "fill", "ending"]);
    expect(SURGE_PARTS.map((p) => [p.from / 1000, p.to / 1000])).toEqual([[0, 3], [3, 9], [9, 15], [15, 21], [21, 27]]);
    expect(surgePart(1500)).toBe("calm");
    expect(surgePart(12000)).toBe("sway");
    expect(surgePart(26999)).toBe("ending");
  });

  it("the calm is calm: no water, no sway, khazans and Festa ground untouched", () => {
    for (const t of [0, 1000, 2999]) {
      expect(surgeRise(t)).toBe(0);
      expect(festaRise(t)).toBe(0);
      expect(khazanRise(t)).toBe(0);
      expect(swayAmount(t)).toBe(0);
    }
  });

  it("the front comes in from 3 s; the water only ever rises; all of it is up by 21 s", () => {
    expect(surgeRise(3500)).toBeGreaterThan(0);
    let last = 0;
    for (let t = 0; t <= SURGE_MS; t += 100) {
      expect(surgeRise(t)).toBeGreaterThanOrEqual(last);
      last = surgeRise(t);
    }
    expect(surgeRise(21000)).toBe(1);
  });

  it("the boats and mangroves move from the third part, hardest through it", () => {
    expect(swayAmount(8000)).toBeLessThan(0.2);
    expect(swayAmount(12000)).toBe(1);
    expect(swayAmount(15000)).toBe(1);
  });

  it("the khazans fill in the fourth part, the Festa ground only in the ending", () => {
    expect(khazanRise(15000)).toBe(0);
    expect(khazanRise(18000)).toBeGreaterThan(0.3);
    expect(khazanRise(21000)).toBe(1);
    expect(festaRise(20999)).toBe(0);
    expect(festaRise(23000)).toBeGreaterThan(0);
    expect(festaRise(25000)).toBe(1);
  });

  it("a fully flooded Festa's stilt walker falls in the ending, then floats away", () => {
    expect(toppleAmount(22900)).toBe(0);
    expect(toppleAmount(24600)).toBe(1);
    expect(driftMetres(24600)).toBe(0);
    expect(driftMetres(SURGE_MS)).toBeGreaterThan(5);
  });

  it("the markers show in their parts: the khazans' as they fill, the Festa's as the water settles", () => {
    expect(surgePart(KHAZAN_MARKER[0])).toBe("fill");
    expect(MARKER_AT).toBeGreaterThanOrEqual(21000);
    expect(MARKER_AT).toBeLessThan(SURGE_MS);
  });

  it("four to six boats, fewer in lite", () => {
    expect(BOATS).toBeGreaterThanOrEqual(4);
    expect(BOATS).toBeLessThanOrEqual(6);
    expect(BOATS_LITE).toBeLessThan(BOATS);
  });

  it("the camera glides (never snaps): every shot takes time and ends before the next begins", () => {
    for (let k = 0; k < SURGE_SHOTS.length; k++) {
      expect(SURGE_SHOTS[k].ms).toBeGreaterThan(1000);
      const next = k + 1 < SURGE_SHOTS.length ? SURGE_SHOTS[k + 1].at : SURGE_MS;
      expect(SURGE_SHOTS[k].at + SURGE_SHOTS[k].ms).toBeLessThanOrEqual(next);
    }
  });
});
