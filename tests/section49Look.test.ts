import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { frameStats } from "../src/ui/panjim/fpsReadout";

const read = (p: string): string => readFileSync(p, "utf8");

describe("Section 49.6: the look and the small fixes", () => {
  it("?fps=1: the readout's mean and 95th percentile frame times", () => {
    expect(frameStats([])).toEqual({ mean: 0, p95: 0 });
    const gaps = Array.from({ length: 100 }, (_, i) => (i < 95 ? 16 : 50));
    const { mean, p95 } = frameStats(gaps);
    expect(mean).toBeCloseTo((95 * 16 + 5 * 50) / 100, 6);
    expect(p95).toBe(16);
    expect(frameStats([10, 20, 30, 40]).p95).toBe(40);
    expect(read("src/app/gameSession.ts")).toContain("const fpsReadout = fpsReadoutOn() ? new FpsReadout(container) : null;");
  });

  it("flat ground is flat: only Altinho's hill keeps its terraces, and the land round the board is level", () => {
    const session = read("src/app/gameSession.ts");
    expect(session).toContain("terrain.setTerraceArea(");
    expect(read("src/render/terrainMeshManager.ts")).toContain("(this.terraceArea.has(key) ? terraceLift(elevationM) : 0)");
    expect(read("src/render/boardSkirtManager.ts")).toContain("const terraced = baseHeight + tile.lift - (tile.out ? UNCLAIMED_SINK : 0);");
  });

  it("the far sea is open water: the forecast bands are drawn on land only on the golden hour board", () => {
    expect(read("src/app/gameSession.ts")).toContain('bands: new Map([...cone.bands].filter(([key]) => state.placed.get(key)?.terrainId !== "coast"))');
  });

  it("buildable tiles are calmer: a thinner, lighter rim and a 10% fill, but full colour in the next storm's path and under the pointer", () => {
    const overlay = read("src/render/buildableOverlay.ts");
    expect(overlay).toContain("const CALM_FILL_OPACITY = 0.1;");
    expect(overlay).toContain("hexRing(0.925, 0.96)");
    expect(overlay).toContain("if (!strong.has(key)) {");
    expect(read("src/app/gameSession.ts")).toContain("buildableOverlay.update(families, path);");
  });

  it("Maya is the torso in the start brief too, and Skip the help moves focus on", () => {
    const panel = read("src/ui/objectivesPanel.ts");
    expect(panel).toContain("torsoUrl()");
    expect(panel).not.toContain("fullFigureUrl");
    expect(read("src/ui/panjim/maya.ts")).toContain("(next ?? this.bubble).focus({ preventScroll: true });");
  });

  it("golden hour: a lower, warmer sun", () => {
    expect(read("src/render/scene.ts")).toContain("const SUN_OFFSET = new THREE.Vector3(-30, 8, 10);");
  });
});

describe("Section 49.8: the calm buildable tiles are drawn (the reviewer's MAJOR 1)", () => {
  it("every buildable tile off the storm's path is a calm instance, every one on it a strong one", async () => {
    const { BuildableOverlay } = await import("../src/render/buildableOverlay");
    const overlay = new BuildableOverlay(() => 0);
    const families = new Map([["0,0", "gold"], ["1,0", "jade"], ["2,0", "sky"], ["3,0", "sea"]] as [string, never][]);
    overlay.update(families, new Set(["1,0"]));
    const meshes = overlay as unknown as Record<"fills" | "rims" | "calmFills" | "calmRims" | "dots", { count: number }>;
    expect([meshes.calmFills.count, meshes.calmRims.count]).toEqual([2, 2]);
    expect([meshes.fills.count, meshes.rims.count, meshes.dots.count]).toEqual([1, 1, 1]);
    overlay.update(families, new Set());
    expect([meshes.calmFills.count, meshes.fills.count]).toEqual([3, 0]);
  });
});
