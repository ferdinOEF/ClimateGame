import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { LEVEL_BY_ID } from "../src/levels/levels";
import { PANJIM_LEVEL_ID } from "../src/levels/panjimRun";
import { sessionRun } from "./helpers/sessionRun";
import { CREEK_LINES } from "../src/app/panjimController";
import { DREDGE_ROW_LABEL } from "../src/core/phaseObjectives";
import { prepProgress } from "../src/core/prep";

const read = (p: string): string => readFileSync(p, "utf8");

describe("Section 49.3: St Inez creek in storm 1", () => {
  const level = LEVEL_BY_ID.get(PANJIM_LEVEL_ID)!;

  it("the first objective (before the 2030 cyclone) has Dredge and clean as its second row, after the school", () => {
    const run = sessionRun(level);
    expect(run.nextChallenge()!.kind).toBe("cyclone");
    expect(run.prep.map((row) => row.label)).toEqual(["Plant 1 pandanus in front of Sharada Mandir School", DREDGE_ROW_LABEL]);
    expect(run.prep[1]).toMatchObject({ templateId: "dredge", homes: 4 });
    // The dredge's homes are not credited to a build too: the pick saves the 3 beach homes, the dredge the 4 creek side ones.
    expect(run.objective!.picks.map((p) => p.homes)).toEqual([3]);
  });

  it("once dredged, no phase asks for it again; while choked, the next phase still does", () => {
    const dredged = sessionRun(level);
    expect(dredged.dredge().ok).toBe(true);
    // This phase's row is done; the phases after it are chosen on a clean creek and have none.
    expect(prepProgress(dredged.prep[1], dredged.state, dredged.zones!).done).toBe(true);
    const spots0 = [...dredged.state.placed.keys()].sort();
    for (const key of spots0) {
      if (dredged.landed.has(dredged.schedule[0].id)) break;
      const [q, r] = key.split(",").map(Number);
      if (dredged.state.canBuild({ q, r }, "dune")) dredged.build({ q, r }, "dune");
    }
    expect(dredged.landed.has(dredged.schedule[0].id)).toBe(true);
    expect(dredged.prep.some((row) => row.templateId === "dredge")).toBe(false);
    const choked = sessionRun(level);
    const spots = [...choked.state.placed.keys()].sort();
    for (const key of spots) {
      if (choked.landed.has(choked.schedule[0].id)) break;
      const [q, r] = key.split(",").map(Number);
      if (choked.state.canBuild({ q, r }, "dune")) choked.build({ q, r }, "dune");
    }
    expect(choked.landed.has(choked.schedule[0].id)).toBe(true);
    expect(choked.state.creek!.clean).toBe(false);
    expect(choked.nextChallenge()!.kind).toBe("flood");
    expect(choked.prep.some((row) => row.templateId === "dredge")).toBe(true);
  });

  it("Maya's creek warning is the owner's line, said before every storm while the creek is choked, once a phase, never sticky", () => {
    expect(CREEK_LINES.choked).toBe("St Inez creek is full of plastic and mud. When the cyclone comes, its surge will push up the creek, and the water will have nowhere to go.");
    const controller = read("src/app/panjimController.ts");
    expect(controller).toContain("if (this.tutorial || !creek || creek.clean || !next || this.host.uiBlocked()) return;");
    expect(controller).toContain('this.maya.say({ id: `creek:choked:${next.id}`, text, state: "warning" });');
    // Section 49.8: the line names the storm that is coming, and a waiting warning goes when the creek is dredged.
    expect(CREEK_LINES.chokedFlood).toBe("St Inez creek is full of plastic and mud. When the flood comes, the Mandovi's water will push up the creek, and the water will have nowhere to go.");
    expect(CREEK_LINES.chokedStorm).toBe("St Inez creek is full of plastic and mud. When the storm comes, its surge will push up the creek, and the water will have nowhere to go.");
    expect(controller).toContain('next.kind === "flood" ? CREEK_LINES.chokedFlood : next.kind === "compound" ? CREEK_LINES.chokedStorm : CREEK_LINES.choked');
    expect(controller).toContain('this.maya.withdraw((line) => line.id.startsWith("creek:choked"));');
    // Held back while the guided start runs, said as it hands over.
    expect(read("src/app/gameSession.ts")).toContain("panjim.creekNudge();");
  });
});
