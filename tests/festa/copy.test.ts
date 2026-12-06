import { describe, expect, it } from "vitest";
import * as T from "../../src/festa/copy";
import { QUESTIONS as PANJIM_QUESTIONS } from "../../src/core/lastCard";
import { RULE_LINES, tryNext, placeName, PRAISE_MIX } from "../../src/core/festa/advice";
import { loadFestaDay } from "../../tools/festa/loadBoard";

/**
 * Section 42.4: every line a Festa player reads obeys the brief: no date, year or clock; no "·", no spaced dashes, no
 * hyphens joining words; "defense", never "monsoon" or "defence"; the mangrove line exactly; each game rule labelled
 * "In this game"; the four questions are Panjim's own.
 */
function lines(): string[] {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") out.push(v);
    else if (typeof v === "function") {
      for (const args of [[0], [3], [1, 1], [12, 68], [true, 0], [false, 5], [5, true, 0, "desilt"], [0, false, 0, "desilt"], [0, false, 1, "khazan"], [1, false, 1, "mangrove"]]) {
        try {
          walk((v as (...a: unknown[]) => unknown)(...args));
        } catch {
          /* a sample that does not fit */
        }
      }
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(T);
  walk(RULE_LINES);
  const { day } = loadFestaDay();
  const b = day.board;
  const byKind = (k: string) => b.tiles.map((t, i) => (t.action === k ? i : -1)).filter((i) => i >= 0);
  for (const plan of [[], byKind("mangrove").slice(0, 10), byKind("khazan").slice(0, 10), byKind("desilt").slice(0, 10), [...byKind("mangrove").slice(0, 5), ...byKind("desilt").slice(0, 10)]]) walk(tryNext(b, plan));
  for (const k of ["mangrove", "khazan", "desilt"]) walk(byKind(k).slice(0, 40).map((t) => placeName(b, t)));
  // Section 44.8: the last card's praise and its cost tips (walls that push water, cut mangroves, silt back, nature down)
  walk(PRAISE_MIX);
  const WALL = 1 << 16;
  const banks = b.tiles.map((t, i) => (t.actions.includes("wall") ? i : -1)).filter((i) => i >= 0);
  for (const plan of [[743 + WALL], [b.standing[0] + WALL], banks.slice(0, 10).map((t) => t + WALL), byKind("desilt").slice(0, 3), b.front.map((t) => t + WALL)]) walk(tryNext(b, plan));
  for (const cm of [-30, -2, 0, 4, 10, 28, 98]) walk(T.waterLine(cm));
  return out;
}

describe("Section 42: the Festa's words", () => {
  const all = lines();

  it("has lines to check", () => {
    expect(all.length).toBeGreaterThan(80);
  });

  it("names no date, year, month or clock", () => {
    for (const l of all) {
      expect(l, l).not.toMatch(/\b(19|20)\d\d\b/);
      expect(l, l).not.toMatch(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Dec)\b/);
      expect(l, l).not.toMatch(/\b\d{1,2}:\d\d\b|\b\d{1,2} ?(am|pm)\b/i);
      expect(l, l).not.toMatch(/\b(5|6)(th)? (of )?Dec/i);
    }
  });

  it("has no middle dot, no spaced dash, no hyphen joining words, no monsoon, no defence", () => {
    for (const l of all) {
      expect(l, l).not.toContain("·");
      expect(l, l).not.toMatch(/ [-–—] /);
      expect(l, l).not.toMatch(/\p{L}-\p{L}/u);
      expect(l, l).not.toMatch(/monsoon/i);
      expect(l, l).not.toMatch(/defence/i);
    }
  });

  it("says the mangrove line exactly and labels every game rule", () => {
    expect(T.ACTION_COPY.mangrove.rule).toBe("In this game they work at once. Real mangroves take years to grow.");
    expect(RULE_LINES.mangrove).toBe(T.ACTION_COPY.mangrove.rule);
    for (const k of ["mangrove", "wall", "khazan", "desilt"] as const) expect(RULE_LINES[k]).toBe(T.ACTION_COPY[k].rule);
    for (const k of ["mangrove", "wall", "khazan", "desilt"] as const) expect(T.ACTION_COPY[k].rule.startsWith("In this game")).toBe(true);
  });

  it("asks its own first question about the creek, then Panjim's other three, word for word (Section 43.9)", () => {
    expect(T.QUESTIONS[0]).toBe("How much did the game help you see how the creek floods?");
    expect(T.QUESTIONS).toHaveLength(4);
    expect([...T.QUESTIONS].slice(1)).toEqual([...PANJIM_QUESTIONS].slice(1));
    expect(T.QUESTIONS.join(" ")).not.toMatch(/cyclone/i);
  });
});

describe("Section 46.3: the Festa only", () => {
  const all = lines();
  it("no homes anywhere a player sees, and no second flood or high tide", () => {
    for (const l of all) {
      expect(l, l).not.toMatch(/\bhomes?\b/i);
      expect(l, l).not.toMatch(/second flood|two floods|high tide after|15 actions|fifteen/i);
    }
  });

  it("the owner's lines: Maya's opening, desilting's catch, the khazan's storm, heavy rain or super high tide", () => {
    expect(T.MAYA.greet).toBe("Ten actions, one big surge. Keep the Festa dry!");
    expect(T.ACTION_COPY.desilt.catch).toBe("Each extra stretch helps less.");
    expect(T.BUILD_MENU.khazan.line).toContain("a storm, heavy rain or a super high tide");
    expect(T.SEE_RESULT).toBe("See result");
  });
});

describe("Section 46.3: the last card's headline, by the Festa's state", () => {
  it("dry, partly flooded and fully flooded, in the owner's words", () => {
    expect(T.LAST_TITLE.dry).toBe("The Festa stayed dry!");
    expect(T.LAST_TITLE.partly).toBe("So close! The water reached the Festa ground.");
    expect(T.LAST_TITLE.flooded).toBe("The Festa flooded.");
    expect(T.waterLine(-2)).toBe("The water stopped 2 cm short of the Festa ground.");
    expect(T.waterLine(4)).toBe("It rose 4 cm over it.");
    expect(T.waterLine(28)).toBe("The water rose 28 cm over the Festa ground.");
  });
});
