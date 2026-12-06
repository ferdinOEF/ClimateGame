import { describe, expect, it } from "vitest";
import { festaSafeNow, festaWater, resolveDay } from "@core/festa/rules";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { randomKindPlan } from "../../tools/festa/bestPlan";
import { mulberry } from "../../tools/festa/random";

/**
 * Preview equals result (Section 46.1): the build options show no numbers any more (46.3); what the player sees before
 * the surge is the HUD's Festa ground, Safe now or At risk. Over random days, at every action, it says what the result
 * would be if the surge came then, and the day's result is the same festaWater the server replays.
 */
describe("preview equals result", () => {
  const { board } = loadFestaDay();
  it("over random days, the HUD's Festa ground after every build matches the result of that plan", () => {
    const rand = mulberry(7);
    for (let d = 0; d < 40; d++) {
      const plan = randomKindPlan(board, rand);
      for (let i = 0; i <= plan.length; i++) {
        const upTo = plan.slice(0, i);
        const r = resolveDay(board, upTo);
        expect(festaSafeNow(board, upTo)).toBe(r.state === "dry");
        expect(festaWater(board, upTo)).toBe(r.cm);
      }
    }
  });
});
