import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { newPanjimRun } from "../src/levels/panjimRun";
import { POINT_VALUES, replayBuilds } from "../src/core/resiliencePoints";
import { PANJIM_POINTS_MODEL } from "../src/levels/panjimRun";

/** Section 52: St Inez creek's rule on the Section 41.6 renderer, one gameplay change at a time. */
describe("Section 52: the creek alone, on the old renderer", () => {
  it("draws the creek with its own tiles' colour: no new mesh, shader or water surface", () => {
    const session = readFileSync("src/app/gameSession.ts", "utf8");
    for (const heavy of ["waterSurface", "creekVisual", "ghostWater", "buildableOverlay"]) expect(session).not.toContain(`@render/${heavy}`);
    expect(session).toContain("terrain.setRestingColor(coord, color)");
  });

  it("puts Maya's creek warning ahead of her tips, behind a phase's first line", () => {
    const controller = readFileSync("src/app/panjimController.ts", "utf8");
    const nudge = controller.slice(controller.indexOf("  creekNudge(): void {"), controller.indexOf("  async dredge()"));
    expect(nudge).toContain("urgent: true");
    expect(nudge).toContain('line.id.startsWith("phase:")');
  });

  it("leaves the points as they are on the live board", () => {
    expect(POINT_VALUES).toMatchObject({ home: 10, place: 150, objective: 300 });
  });

  it("a retry of the storm brings back the creek as it was, and the server's replay takes the dredge", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    const before = run.snapshot();
    expect(run.dredge().ok).toBe(true);
    expect(run.dredge().ok).toBe(false);
    const log = [...run.buildLog];
    expect(replayBuilds(log, PANJIM_POINTS_MODEL).run.state.creek!.clean).toBe(true);
    run.restore(before);
    expect(run.state.creek!.clean).toBe(false);
    expect(run.canDredge()).toBe(true);
  });
});
