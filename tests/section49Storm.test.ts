import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { newPanjimRun } from "../src/levels/panjimRun";
import { CREEK_BANK_LAG, CREEK_WAVE_PER_TILE } from "../src/core/hazard";
import { creekSideHomes } from "../src/core/creek";
import type { ActionRun } from "../src/core/actionRun";

/** Lands every storm with builds in key order (the first defense each tile takes), the creek dredged first if `dredge`. */
function playThrough(dredge: boolean): ActionRun {
  const run = newPanjimRun();
  if (dredge) expect(run.dredge().ok).toBe(true);
  const keys = [...run.state.placed.keys()].sort();
  let guard = 0;
  while (!run.finished && guard++ < 40) {
    let built = false;
    for (const k of keys) {
      const [q, r] = k.split(",").map(Number);
      const def = run.state.buildableAt({ q, r })[0];
      if (def && run.build({ q, r }, def.id).ok) {
        built = true;
        break;
      }
    }
    if (!built) break;
  }
  return run;
}

describe("Section 49.5: the wave up St Inez creek, in the storm's depth field", () => {
  const choked = playThrough(false);
  const clean = playThrough(true);

  it("in every storm the creek's wave starts at the mouth and the banks fill in order along the creek, after it", () => {
    for (const c of choked.schedule) {
      const field = choked.stormRecords.get(c.id)!.field;
      expect(field.creek, c.id).toBeDefined();
      const creek = field.creek!;
      expect(creek.perTile).toBe(CREEK_WAVE_PER_TILE);
      expect(creek.clean).toBe(false);
      expect(creek.order[0]).toBe("7,9");
      for (const key of creekSideHomes(choked.state)) {
        const tile = field.tiles.get(key)!;
        const arrival = Math.min(tile.surgePeak > 0 ? tile.surgeArrival : Infinity, tile.floodPeak > 0 ? tile.floodArrival : Infinity);
        if (!Number.isFinite(arrival)) continue;
        expect(arrival, `${c.id} ${key}`).toBeGreaterThanOrEqual(creek.start + CREEK_BANK_LAG - 1e-9);
        expect(arrival).toBeLessThanOrEqual(creek.start + creek.order.length * CREEK_WAVE_PER_TILE + CREEK_BANK_LAG);
      }
      // The storm plays long enough for the wave to reach the creek's head.
      expect(field.duration).toBeGreaterThan(creek.start + creek.order.length * creek.perTile);
    }
  });

  it("a clean creek's banks take no water in any storm (the wave stays in the channel)", () => {
    for (const c of clean.schedule) {
      const field = clean.stormRecords.get(c.id)!.field;
      expect(field.creek!.clean).toBe(true);
      for (const key of field.creek!.banks) {
        const tile = field.tiles.get(key);
        expect((tile?.surgePeak ?? 0) + (tile?.floodPeak ?? 0), `${c.id} ${key}`).toBe(0);
      }
    }
  });

  it("the director draws the wave from the core's timing and the core's bank depth, and the camera takes in the creek", () => {
    const director = readFileSync("src/app/stormDirector.ts", "utf8");
    expect(director).toContain("const banks = creek.banks.map((key) => Math.min(1, combinedDepth(field, key, t) / DAMAGE_DEPTH));");
    expect(director).toContain("if (this.creekInPath() && centres.length > 0) {");
    expect(readFileSync("src/app/gameSession.ts", "utf8")).toContain("creek: { setSurge: (surge) => creekVisual.setSurge(surge), centres: creekVisual.centres }");
  });
});
