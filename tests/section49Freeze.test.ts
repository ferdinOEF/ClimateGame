import { describe, expect, it } from "vitest";
import { FIRST_LOOK_LOW_FPS, FrameSampler, firstLookStep } from "@core/quality";
import { boardSignature, buildFamilies } from "@core/buildableTiles";
import { newPanjimRun } from "../src/levels/panjimRun";

const loadLevelState = () => newPanjimRun({ objectives: false, points: false }).state;

describe("Section 49.1: Auto's first look", () => {
  it("goes straight to Low when the first frames are slow, and leaves a fast board alone", () => {
    expect(firstLookStep("high", FIRST_LOOK_LOW_FPS - 1)).toBe("low");
    expect(firstLookStep("medium", 5)).toBe("low");
    expect(firstLookStep("high", FIRST_LOOK_LOW_FPS)).toBe("high");
    expect(firstLookStep("high", 55)).toBe("high");
  });

  it("samples over its own length", () => {
    const sampler = new FrameSampler(2);
    let last: number | null = null;
    let out: number | null = null;
    for (let t = 0; t <= 2100 && out === null; t += 100) {
      out = sampler.frame(t, last);
      last = t;
    }
    expect(out).not.toBeNull();
    expect(out!).toBeCloseTo(10, 0);
  });
});

describe("Section 49.1: the buildable overlay recomputes only when the board changes", () => {
  it("keeps its signature while nothing changes, and changes it on a build and on the dredge", () => {
    const state = loadLevelState();
    const creek = () => (state.creek ? { keys: state.creek.keys, clean: state.creek.clean } : undefined);
    const before = boardSignature(state, creek());
    expect(boardSignature(state, creek())).toBe(before);
    const families = buildFamilies(state, creek());
    const [key] = [...families].find(([, family]) => family === "gold")!;
    const [q, r] = key.split(",").map(Number);
    const def = state.buildableAt({ q, r }).find((d) => d.id === "dune" || d.id === "sandy_vegetation")!;
    expect(state.build({ q, r }, def.id)).toBeTruthy();
    const afterBuild = boardSignature(state, creek());
    expect(afterBuild).not.toBe(before);
    if (state.creek) {
      state.creek.clean = true;
      expect(boardSignature(state, creek())).not.toBe(afterBuild);
    }
  });
});
