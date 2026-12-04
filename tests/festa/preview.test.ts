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
