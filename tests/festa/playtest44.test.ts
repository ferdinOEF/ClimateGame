import { describe, expect, it } from "vitest";
import * as T from "../../src/festa/copy";

/** Section 44.9: the words that follow the result. */
describe("Section 44.9: Maya's words follow the result", () => {
  it("'So close!' only at 85% of homes dry or more (or every home, with the Festa lost)", () => {
    expect(T.closeOrLost(81, 81)).toBe("So close! Want another go?");
    expect(T.closeOrLost(69, 81)).toBe("So close! Want another go?");
    expect(T.closeOrLost(68, 81)).toBe("The creek won this time. Try building nearer the Festa!");
    expect(T.closeOrLost(36, 81)).toBe(T.MAYA.lost);
  });

  it("after the high tide she says what comes next", () => {
    expect(T.MAYA.afterTide).toBe("Ten actions left. The big flood comes after action 15!");
  });

  it("the big flood's title and the last card's judge the same day count", () => {
    // 45 homes lost over the day: both say so
    expect(T.floodTitle(true, 45, 81)).toBe("The Festa stayed dry, but the water reached 45 homes.");
    expect(T.lastTitle(true, 81 - 45, 81)).toBe("The Festa stayed dry, but the water reached 45 homes.");
  });
});
