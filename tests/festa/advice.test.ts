import { describe, expect, it } from "vitest";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { allMixes, planFor } from "../../tools/festa/bestPlan";
import { tryNext } from "@core/festa/advice";
import { KHAZAN_CM } from "@core/festa/rules";

/** Section 46.7 (review): "Try this next time" never claims more than the game's rule gives. */
const { board } = loadFestaDay();

describe("Section 46.7: the khazan tips are true", () => {
  it("a tip that says khazans 'would have soaked up the rest' names enough khazans to make the day dry", () => {
    let claims = 0;
    for (const { mix, result } of allMixes(board)) {
      if (result.state === "dry") continue;
      const line = tryNext(board, planFor(board, mix)!).line;
      if (!line.includes("soaked up the rest")) continue;
      claims++;
      const n = line.startsWith("Two") ? 2 : 1;
      expect(mix.khazans + n).toBeLessThanOrEqual(5);
      expect(n * KHAZAN_CM).toBeGreaterThanOrEqual(result.cm);
    }
    expect(claims).toBeGreaterThan(0);
  });

  it("the reviewer's cases get the general line", () => {
    for (const mix of [
      { khazans: 2, planted: 0, desilts: 8, front: false, extraWalls: 0 },
      { khazans: 0, planted: 0, desilts: 10, front: false, extraWalls: 0 },
      { khazans: 1, planted: 0, desilts: 9, front: false, extraWalls: 0 }
    ]) expect(tryNext(board, planFor(board, mix)!).line).not.toContain("soaked up the rest");
  });
});
