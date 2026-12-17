import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { edgeSpot, EDGE_MARGIN } from "../src/ui/panjim/edgeArrow";
import { GO_THERE } from "../src/ui/panjim/getReady";

/**
 * Section 48.6 (owner decision of 17 December 2026): the camera stays still after a build or an objective. The
 * objective card has "Go there"; a place Maya names off screen gets an arrow at the edge with its name. The three
 * exceptions: the storm's framing, the forecast and the dredging.
 */
describe("Section 48.6: the still camera", () => {
  it("the edge arrow hides while the place is on screen and sits on the margin toward it when not", () => {
    expect(edgeSpot({ x: 500, y: 400 }, 1366, 768)).toBeNull();
    const right = edgeSpot({ x: 3000, y: 384 }, 1366, 768)!;
    expect(right.x).toBeCloseTo(1366 - EDGE_MARGIN, 5);
    expect(right.y).toBeCloseTo(384, 5);
    expect(right.angle).toBeCloseTo(0, 5);
    const up = edgeSpot({ x: 683, y: -900 }, 1366, 768)!;
    expect(up.y).toBeCloseTo(EDGE_MARGIN, 5);
    expect(up.angle).toBeCloseTo(-Math.PI / 2, 5);
  });

  it("Last call points the arrow; it no longer moves the camera", () => {
    const director = readFileSync("src/app/mayaDirector.ts", "utf8");
    expect(director).toContain("onShow: () => this.ctx.pointTo?.(coord, place)");
    expect(director).not.toMatch(/onShow: \(\) => this\.ctx\.focus\(/);
  });

  it("the objective card has Go there, which goes through the row click (an asked move)", () => {
    expect(GO_THERE).toBe("Go there");
    const panel = readFileSync("src/ui/panjim/getReady.ts", "utf8");
    expect(panel).toContain('<button type="button" class="get-ready-go">${GO_THERE}</button>');
    expect(panel).toContain("if (job) this.click?.(job);");
  });

  it("a build moves the camera nowhere: the controller's moves are the heat framing (the forecast), the row click, Go there and the arrow", () => {
    const controller = readFileSync("src/app/panjimController.ts", "utf8");
    const moves = controller.split("\n").filter((l) => l.includes("this.host.moveCamera("));
    expect(moves.length).toBeLessThanOrEqual(6);
    expect(controller).toContain("this.edgeArrow = new EdgeArrow(host.container, (coord) => this.host.moveCamera([coord], coord, true));");
  });
});

describe("Section 48.7: the storm's banner", async () => {
  const { bannerTitle, stageOf, STAGE_WORDS, SKIP_TO_RESULT } = await import("../src/ui/panjim/stormBanner");
  const { STORM_PLAY_SECONDS } = await import("../src/app/stormDirector");
  it("names the storm, fills Wind, Surge, After, and offers Skip to result", () => {
    expect(bannerTitle("cyclone", 2030)).toBe("Cyclone, 2030");
    expect(STAGE_WORDS.cyclone).toEqual(["Wind", "Surge", "After"]);
    expect(stageOf("Approach", 0)).toBe(0);
    expect(stageOf("Landfall", 1)).toBe(1);
    expect(stageOf("Recede", 2)).toBe(2);
    expect(SKIP_TO_RESULT).toBe("Skip to result");
    expect(STORM_PLAY_SECONDS).toBe(8);
  });

  it("counts homes hit from the storm's own houses lost, held as the rest of its path (the card's homes kept safe at the end)", () => {
    const controller = readFileSync("src/app/panjimController.ts", "utf8");
    expect(controller).toContain("this.stormBanner.setCounts(lost, outcome.housesTotal - lost);");
    expect(controller).toContain("if (!this.tutorial && !this.skippedToResult) await this.replay(challenge, record);");
  });
});
