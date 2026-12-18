import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { newPanjimRun } from "../src/levels/panjimRun";
import { buildMomentTags } from "../src/ui/panjim/buildMoment";

/**
 * Section 48.6: the build moment's tags. "Homes at risk A → B" is the HUD's count (`ActionRun.homesAtRisk`) before and
 * after the build, and A − B is what the build card previewed (`riskChangeBy`): preview equals result.
 */
describe("Section 48.6: the build moment's tags", () => {
  it("say the biodiversity change and the homes at risk before and after, in the house style", () => {
    expect(buildMomentTags(3, { before: 8, after: 5 })).toEqual([
      { text: "+3 biodiversity", tone: "good" },
      { text: "Homes at risk 8 → 5", tone: "good" }
    ]);
    expect(buildMomentTags(-5, { before: 8, after: 8 })).toEqual([
      { text: "−5 biodiversity", tone: "bad" },
      { text: "Homes at risk 8 → 8", tone: "plain" }
    ]);
    expect(buildMomentTags(0, null)).toEqual([]);
  });

  it("A and B are the HUD's homes at risk, and A − B the build card's preview, on the guided dune by the school (Section 49.3: -5,21)", () => {
    const run = newPanjimRun();
    const next = run.nextChallenge()!;
    const coord = { q: -5, r: 21 };
    const before = run.homesAtRisk(next);
    const preview = run.riskChangeBy(next, coord, "dune");
    const bio = run.state.biodiversity;
    expect(run.build(coord, "dune").ok).toBe(true);
    const after = run.homesAtRisk(next);
    const tags = buildMomentTags(run.state.biodiversity - bio, { before, after });
    expect(tags.find((t) => t.text.startsWith("Homes at risk"))!.text).toBe(`Homes at risk ${before} → ${after}`);
    expect(before - after).toBe((preview?.saved.length ?? 0) - (preview?.added.length ?? 0));
    expect(before - after).toBeGreaterThan(0);
    expect(tags[0].text).toBe(`+${run.state.biodiversity - bio} biodiversity`);
  });

  it("the controller takes both counts from the run, around the build", () => {
    const controller = readFileSync("src/app/panjimController.ts", "utf8");
    expect(controller).toContain("const riskBefore = riskFor && !this.run.landed.has(riskFor.id) ? this.run.homesAtRisk(riskFor) : null;");
    expect(controller).toContain("{ before: riskBefore, after: this.run.homesAtRisk(riskFor) }");
  });
});
