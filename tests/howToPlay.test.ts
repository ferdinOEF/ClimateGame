import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  howToHelpHtml, howToLead, howToYear, howToPlayHtml, howToPlayModel, howToPlayScale, HOWTO_HEADING, HOWTO_MAYA, HOWTO_PLAY, HOWTO_SIZE, STORM_CARD, stormWhen
} from "../src/ui/panjim/howToPlay";
import { CARD_ICON, CARD_LINES, CARD_NAME, DEFENCE_ORDER } from "../src/ui/panjim/defenceCards";
import { POINT_VALUES } from "../src/core/resiliencePoints";
import { LEVEL_BY_ID } from "../src/levels/levels";
import { ELEMENT_BY_ID } from "../src/core/elements";

/**
 * Section 39.3 (owner decision): How to play in place of Play Panjim's start popup. Its numbers come from the level and
 * the element data; "Let's Play!" is the popup's Begin (class `brief-cta`, the same handler).
 * Section 40.3 (owner decision): three screens in the one card; Next and Back move between them.
 * Section 48.6 (owner decision of 17 December 2026): one screen; the builds and the icons moved into the ? help.
 */
const panjim = LEVEL_BY_ID.get("l01-first-rains")!;

describe("How to play's numbers", () => {
  const m = howToPlayModel(panjim);

  it("takes the years and the builds from the level", () => {
    expect(m.startYear).toBe(panjim.timeline!.startYear);
    expect(m.endYear).toBe(panjim.timeline!.endYear);
    expect(m.builds).toBe(25);
  });

  it("lists the three storms with their years, kinds, places and the turns between them", () => {
    expect(m.storms.map((s) => `${s.year} ${s.label}`)).toEqual(["2030 Cyclone", "2040 Flood", "2050 Both"]);
    // Section 40.7 (owner): the place alone, from the level's own storms.
    expect(m.storms.map((s) => s.where)).toEqual(["Miramar beach", "Ribandar to Taleigao", "Campal"]);
    expect(m.storms.map((s) => s.where)).toEqual([...panjim.climate!.challenges].sort((a, b) => a.year - b.year).map((c) => c.where));
    expect(m.storms.map((s) => s.turns)).toEqual([5, 10, 10]);
    // The turns add up to the run's builds: the last storm comes at the end of the last year.
    expect(m.storms.reduce((n, s) => n + s.turns, 0)).toBe(m.builds);
  });

  it("takes the chips from the element data: the dune's, mangrove's and seawall's biodiversity", () => {
    expect(m.duneBio).toBe(ELEMENT_BY_ID.get("dune")!.effects.biodiversity);
    expect(m.mangroveBio).toBe(ELEMENT_BY_ID.get("mangrove")!.effects.biodiversity);
    expect(m.seawallBio).toBe(ELEMENT_BY_ID.get("seawall")!.effects.biodiversity);
    expect([m.duneBio, m.mangroveBio, m.seawallBio]).toEqual([2, 3, -5]);
  });

  it("Section 40.3: the seven defenses, their first lines and their chips come from the build cards' data", () => {
    expect(m.defences.map((d) => d.id)).toEqual([...DEFENCE_ORDER]);
    expect(m.defences).toHaveLength(7);
    for (const d of m.defences) {
      expect(d.name).toBe(CARD_NAME[d.id]);
      expect(d.line).toBe(CARD_LINES[d.id][0]);
      expect(d.bio).toBe(ELEMENT_BY_ID.get(d.id)!.effects.biodiversity);
    }
  });

  it("Section 40.3: the two point numbers come from the points config", () => {
    expect(m.homePoints).toBe(POINT_VALUES.home);
    expect(m.bioPoints).toBe(POINT_VALUES.biodiversity);
    expect([m.homePoints, m.bioPoints]).toEqual([30, 5]);
  });
});

describe("How to play's size", () => {
  it("Section 48.6: drawn at 1040 x 490 (mockup 02 at 1440x900), scaled with the window and inside a margin", () => {
    expect(HOWTO_SIZE).toEqual({ width: 1040, height: 490 });
    expect(howToPlayScale(1440, 900)).toBeCloseTo(1, 5);
    for (const [w, h] of [[1280, 600], [1280, 720], [1366, 768], [1920, 1080], [2560, 1440]]) {
      const s = howToPlayScale(w, h);
      expect(HOWTO_SIZE.width * s).toBeLessThanOrEqual(w - 80 + 0.01);
      expect(HOWTO_SIZE.height * s).toBeLessThanOrEqual(h - 60 + 0.01);
    }
    expect(howToPlayScale(1920, 1080)).toBeGreaterThan(1);
  });
});

describe("How to play in the start popup's place", () => {
  const panel = readFileSync("src/ui/objectivesPanel.ts", "utf8");
  const card = readFileSync("src/ui/panjim/howToPlay.ts", "utf8");

  it("is Play Panjim's only (the Tutorial keeps its brief), and Let's play is the brief-cta with Begin's handler", () => {
    expect(panel).toContain('const howTo = level.timeModel === "years" && !level.tutorial ? howToPlayCard(level) : null;');
    expect(panel).toContain('shown.querySelector(".brief-cta")!.addEventListener("click", () => this.hideBrief());');
    expect(card).toContain('<button type="button" class="brief-cta howto-cta">${HOWTO_PLAY}</button>');
    expect(HOWTO_PLAY).toBe("Let's play");
  });

  it("each open focuses Let's play (after the name card too)", () => {
    expect(panel).toContain("if (this.howTo) openHowToPlay(this.howTo);");
    expect((panel.match(/this\.focusBrief\(\)/g) ?? []).length).toBe(2);
    expect(card).toContain('card.querySelector<HTMLButtonElement>(".howto-cta")?.focus({ preventScroll: true });');
    expect(card).toContain('if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();');
  });
});

/** What a player reads or hears: the text between the tags and the labels, no drawings. */
const said = (part: string): string => {
  const labels = [...part.matchAll(/aria-label="([^"]*)"/g)].map((x) => x[1]).join(" ");
  return `${part.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ")} ${labels}`.replace(/&amp;/g, "&").replace(/\s+/g, " ");
};

describe("Section 48.6: How to play is one screen (mockup 02)", () => {
  const m = howToPlayModel(panjim);
  const html = howToPlayHtml(m);
  const text = said(html);

  it("has the band, the heading, the lead, three storm cards, Maya's line and Let's play, and nothing to page through", () => {
    expect(html).toContain('<div class="howto-band"><span>How to play</span><span class="howto-span">Panjim, 2026 to 2050</span></div>');
    expect(HOWTO_HEADING).toBe("Three storms are coming");
    expect(html).toContain(`<h2 class="howto-title" id="howto-heading">${HOWTO_HEADING}</h2>`);
    // Section 50.3 (owner decision of 18 December 2026): the first line, above the heading, says the year.
    expect(howToYear(m)).toBe("The year is 2026.");
    expect(html).toContain(`<p class="howto-year">The year is 2026.</p>\n      <h2 class="howto-title" id="howto-heading">${HOWTO_HEADING}</h2>`);
    expect(text.indexOf("The year is 2026.")).toBeLessThan(text.indexOf(HOWTO_HEADING));
    expect(howToLead(m)).toBe("Each build is one year. Build where Panjim is at risk, and keep its homes standing till 2050.");
    expect(text).toContain(howToLead(m));
    expect(HOWTO_MAYA).toBe("You learn the builds as you play. Maya shows you the first two at Miramar.");
    expect(text).toContain(HOWTO_MAYA);
    expect((html.match(/class="brief-cta/g) ?? []).length).toBe(1);
    expect(html).not.toMatch(/howto-next|howto-back|data-screen|1 of 3|Next|Back/);
    expect(html).not.toMatch(/Read the map|help-heat|help-cone/);
  });

  it("the storm cards: when, title and line, in calendar order, the turns from the level", () => {
    expect(m.storms.map((s, i) => stormWhen(s, i === 0))).toEqual(["2030, after 5 builds", "2040, 10 builds later", "2050, 10 builds later"]);
    expect([...html.matchAll(/<span class="howto-storm-when">([^<]+)<\/span><b class="howto-storm-title">([^<]+)<\/b>/g)].map((x) => `${x[1]} ${x[2]}`)).toEqual([
      "2030, after 5 builds Cyclone",
      "2040, 10 builds later Flood",
      "2050, 10 builds later Both together"
    ]);
    expect([...html.matchAll(/<p class="howto-storm-line">([^<]+)<\/p>/g)].map((x) => x[1])).toEqual([
      "Waves and surge from the sea, at Miramar and Caranzalem.",
      "Monsoon water down the Mandovi, from Ribandar to Taleigao.",
      "A cyclone and a flood at once, around Campal."
    ]);
    expect(Object.keys(STORM_CARD)).toEqual(["cyclone", "flood", "compound"]);
    expect([...html.matchAll(/class="howto-storm howto-storm-([a-z]+)"/g)].map((x) => x[1])).toEqual(["cyclone", "flood", "compound"]);
  });

  it("keeps the player text rules: no middle dot, no spaced dash, no hyphen joining words, no money", () => {
    for (const t of [text, said(howToHelpHtml(m))]) {
      expect(t).not.toMatch(/·/);
      expect(t).not.toMatch(/\s[-–—]\s/);
      expect(t).not.toMatch(/[A-Za-z]-[A-Za-z]/);
      expect(t).not.toMatch(/[–—]/);
      expect(t).not.toMatch(/defence/i);
      expect(t).not.toMatch(/fund|grant|money|budget|cost of/i);
    }
  });
});

describe("Section 48.6: the builds and the icons, in the ? help", () => {
  const m = howToPlayModel(panjim);
  const help = howToHelpHtml(m);
  const helpSource = readFileSync("src/ui/panjim/panjimHelp.ts", "utf8");
  const session = readFileSync("src/app/gameSession.ts", "utf8");

  it("Play Panjim's Help shows them first; the Tutorial's does not", () => {
    expect(helpSource).toContain('${input.howTo ? howToHelpHtml(input.howTo) : ""}');
    expect(session).toContain("howTo: level.tutorial ? undefined : howToPlayModel(level)");
    expect(help.startsWith('<div class="howto-help">')).toBe(true);
  });

  it("the builds: the year's three steps, the legend and the seven defenses with their chips, all from the data", () => {
    expect(help).toContain(`<span class="howto-head-note">${m.builds} turns or builds in ${m.builds} years</span>`);
    expect([...help.matchAll(/<figcaption>([^<]+)<\/figcaption>/g)].map((x) => x[1])).toEqual(["Click a Tile", "Build a Defense", "1 turn = 1 build = 1 year"]);
    const cells = [...help.matchAll(/<li class="howto-build" data-defence="([a-z_]+)">([\s\S]*?)<\/li>/g)];
    expect(cells.map((c) => c[1])).toEqual([...DEFENCE_ORDER]);
    for (const [, id, cell] of cells) {
      const bio = ELEMENT_BY_ID.get(id)!.effects.biodiversity;
      expect(cell).toContain(CARD_ICON[id]);
      expect(cell).toContain(`<b>${CARD_NAME[id]}</b>`);
      expect(cell).toContain(`<span>${CARD_LINES[id][0]}</span>`);
      expect(cell).toContain(`<span>${bio > 0 ? `+${bio}` : `−${-bio}`}</span>`);
    }
  });

  it("the icons and the points, with the points config's numbers", () => {
    expect(help).toContain("<h3>Get points</h3>");
    expect(help).toContain(`<span class="howto-point-chip">${POINT_VALUES.home} points a home</span>`);
    expect(help).toContain(`${POINT_VALUES.biodiversity} points for each Biodiversity Point you add, counted in ${panjim.timeline!.endYear}</span>`);
    expect(help).toContain("30 points a home");
  });
});
