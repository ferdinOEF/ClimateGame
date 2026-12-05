import { describe, expect, it } from "vitest";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { previewBuild, resolveHomes, riskNow, scoreFlood, type Plan } from "@core/festa/rules";
import { mulberry } from "../../tools/festa/random";

/**
 * Section 42.1: preview equals result. The HUD's "Homes at risk" and the build card's "N homes and the Festa stay dry"
 * come from the function that resolves the flood: after the build, the HUD is the HUD before it less N, and when the
 * flood comes its result card counts exactly the homes the HUD said were at risk.
 */
const { board, day } = loadFestaDay();
const buildable = board.tiles.map((t, i) => (t.action ? i : -1)).filter((i) => i >= 0);
const WALL = 1 << 16;

describe("preview equals result", () => {
  it("over a random day, every preview matches the HUD after the build and the flood's result", () => {
    const rand = mulberry(7);
    const near = buildable.filter((i) => Math.hypot(board.tiles[i].x - 900, board.tiles[i].z - 900) < 500);
    const plan: number[] = [];
    while (plan.length < 15) {
      const t = near[Math.floor(rand() * near.length)];
      if (plan.some((b) => b % WALL === t)) continue;
      // Section 43.2: on a bank, a wall half the time.
      const tile = board.tiles[t].type === "bank" && rand() < 0.5 ? t + WALL : t;
      const p = previewBuild(day, plan, tile);
      plan.push(tile);
      const after = riskNow(day, plan, p.flood);
      expect(after.homesAtRisk).toBe(p.before.homesAtRisk - p.homes);
      expect(after.festWet).toBe(p.after.festWet);
      if (p.festa) expect(after.festWet).toBe(false);
      // At a flood, the result card counts the homes the HUD showed.
      if (plan.length === 5 || plan.length === 15) {
        const flood = plan.length === 5 ? 0 : 1;
        const result = scoreFlood(day, resolveHomes(day, plan as Plan, flood));
        expect(result.flooded).toBe(after.homesAtRisk);
        expect(result.festWet).toBe(after.festWet);
      }
    }
  });
});

/**
 * Section 43.8: when a build keeps no more homes dry on its own, the card says how far it lowers the water near it.
 * The number comes from dropField, the function the flood itself uses: the water's depth near the tile goes down by
 * that much after the build (where the water stays above the ground).
 */
describe("the build card's water line", () => {
  it("names the drop when no home is saved, from the same dropField as the flood", async () => {
    const { previewLine } = await import("../../src/festa/copy");
    const { resolveFlood, dropNear } = await import("@core/festa/rules");
    // Section 44.1: on the small board every bank saves homes on an empty day; after one bank is planted, the next
    // bank's card may save none and name the drop instead.
    // Section 44.5: a bare bank (standing ones take only a wall)
    const banks = board.tiles.flatMap((t, i) => (t.type === "bank" && t.playable && !t.standing ? [i] : []));
    const first = banks.reduce((m, i) => (previewBuild(day, [], i).homes > previewBuild(day, [], m).homes ? i : m));
    const base = [first];
    const bank = banks.find((i) => i !== first && previewBuild(day, base, i).homes === 0 && previewBuild(day, base, i).drop > 0.05) ?? -1;
    expect(bank).toBeGreaterThanOrEqual(0);
    const p = previewBuild(day, base, bank);
    expect(p.drop).toBe(dropNear(day, base, bank, p.flood));
    const line = previewLine(p.homes, p.festa, p.flood, "mangrove", p.drop);
    expect(line).toMatch(/^Lowers the water by about \d+ cm along this bank$/);
    // the flood with the build is lower near the tile by about that much
    const before = resolveFlood(board, base, p.flood).depth;
    const after = resolveFlood(board, [...base, bank], p.flood).depth;
    let most = 0;
    const t = board.tiles[bank];
    for (let i = 0; i < before.length; i++) {
      const x = (i % board.W) * board.PX;
      const z = Math.floor(i / board.W) * board.PZ;
      if (Math.hypot(x - t.x, z - t.z) <= 80) most = Math.max(most, before[i] - after[i]);
    }
    expect(most).toBeGreaterThan(0);
    // the line's figure is the typical drop near the tile: never more than the most the water falls there
    expect(p.drop).toBeLessThanOrEqual(most + 1e-6);
  });

  it("keeps the homes line when the build saves some", async () => {
    const { previewLine } = await import("../../src/festa/copy");
    expect(previewLine(3, false, 0, "mangrove", 0.4)).toBe("3 homes stay dry");
    expect(previewLine(0, false, 1, "wall", 0.31)).toBe("Lowers the water by about 30 cm behind this wall");
    expect(previewLine(0, false, 1, "khazan", 0.01)).toBe("No more homes dry in the second flood");
  });
});
