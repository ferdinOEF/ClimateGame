import type { LevelDef } from "@levels/levels";
import type { ChallengeKind } from "@core/climate";
import { POINT_VALUES } from "@core/resiliencePoints";
import { SHOW_MAYA } from "@services/features";
import { CARD_ICON, CARD_LINES, CARD_NAME, cardBiodiversity, DEFENCE_ORDER } from "./defenceCards";
import { headUrl } from "./mayaArt";

/**
 * Section 39.3 (owner decision): How to play, in place of Play Panjim's start popup. The flow is main screen, Play
 * Panjim, the name card, How to play, "Let's Play!", the game. It shows in the start popup's backdrop
 * (ObjectivesPanel), and "Let's Play!" is the popup's old Begin (class `brief-cta`, the same handler), so everything
 * after it is unchanged. Every number on it comes from the level, the element data and the points config.
 *
 * Section 40.3 (owner decision): one card as before (the same size and scale rule), showing one of three screens at a
 * time: "Three disasters are coming", "Each year" and "Know these icons". Next and Back move between them; "Let's
 * Play!" is on the third. "Read the map" is gone. The colours are the five colours (theme.css's block on the card).
 */

export interface HowToPlayStorm {
  year: number;
  kind: ChallengeKind;
  /** "Cyclone", "Flood" or "Both". */
  label: string;
  /** The place alone ("Miramar beach"), from the level's storm. */
  where: string;
  /** Builds from the one before (the start, or the storm before) to this storm: "5 turns". */
  turns: number;
}

/** One defense on screen 2, from the build cards' own data. */
export interface HowToPlayDefence {
  id: string;
  name: string;
  /** The first line of its build card. */
  line: string;
  /** Its change to biodiversity (the leaf chip). */
  bio: number;
}

export interface HowToPlayModel {
  startYear: number;
  endYear: number;
  /** One build a year: 25 builds in 25 years. */
  builds: number;
  storms: HowToPlayStorm[];
  duneBio: number;
  mangroveBio: number;
  seawallBio: number;
  /** The seven defenses, in the build menu's order. */
  defences: HowToPlayDefence[];
  /** Points a home saved (the points config). */
  homePoints: number;
  /** Points for each biodiversity point added (the points config). */
  bioPoints: number;
}

const KIND_LABEL: Record<ChallengeKind, string> = { cyclone: "Cyclone", flood: "Flood", compound: "Both" };

/** The screen's numbers and words, from the level (pure: no DOM, so the tests can read it in Node). */
export function howToPlayModel(level: LevelDef): HowToPlayModel {
  const startYear = level.timeline?.startYear ?? 0;
  const endYear = level.timeline?.endYear ?? startYear;
  let before = 0;
  const storms = [...(level.climate?.challenges ?? [])]
    .sort((a, b) => a.year - b.year)
    .map((c) => {
      // A storm comes at the end of its year: the 2030 storm after the 2026 to 2030 builds (turn 5).
      const turn = c.year - startYear + 1;
      const storm = { year: c.year, kind: c.kind, label: KIND_LABEL[c.kind], where: c.where ?? "", turns: turn - before };
      before = turn;
      return storm;
    });
  return {
    startYear,
    endYear,
    builds: endYear - startYear + 1,
    storms,
    duneBio: cardBiodiversity("dune"),
    mangroveBio: cardBiodiversity("mangrove"),
    seawallBio: cardBiodiversity("seawall"),
    defences: DEFENCE_ORDER.map((id) => ({ id, name: CARD_NAME[id], line: CARD_LINES[id][0], bio: cardBiodiversity(id) })),
    homePoints: POINT_VALUES.home,
    bioPoints: POINT_VALUES.biodiversity
  };
}

/**
 * Section 48.6 (owner decision of 17 December 2026): How to play is one screen, not three. The builds and the icons
 * (Section 40.3's screens 2 and 3) moved into the ? help (`howToHelpHtml`).
 */
export const HOWTO_HEADING = "Three storms are coming";
/** Section 50.3 (owner decision of 18 December 2026): the card's first line, above the heading: the game's start year. */
export const howToYear = (m: HowToPlayModel): string => `The year is ${m.startYear}.`;
export const HOWTO_PLAY = "Let's play";
/** Maya's line on the card: the builds are taught in play, the first two at Miramar. */
export const HOWTO_MAYA = "You learn the builds as you play. Maya shows you the first two at Miramar.";

/** The lead: one build a year, and the end year. */
export const howToLead = (m: HowToPlayModel): string => `Each build is one year. Build where Panjim is at risk, and keep its homes standing till ${m.endYear}.`;

/** A storm card's top line: "2030, after 5 builds", then "2040, 10 builds later". */
export function stormWhen(s: HowToPlayStorm, first: boolean): string {
  const builds = `${s.turns} ${s.turns === 1 ? "build" : "builds"}`;
  return first ? `${s.year}, after ${builds}` : `${s.year}, ${builds} later`;
}

/** Section 48.6: each storm card's title and line, copied from mockup 02 (Panjim's three storms). */
export const STORM_CARD: Record<ChallengeKind, { title: string; line: string }> = {
  cyclone: { title: "Cyclone", line: "Waves and surge from the sea, at Miramar and Caranzalem." },
  flood: { title: "Flood", line: "Monsoon water down the Mandovi, from Ribandar to Taleigao." },
  compound: { title: "Both together", line: "A cyclone and a flood at once, around Campal." }
};

const svg = (body: string, size = 34): string => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">${body}</svg>`;

/** The cyclone: a ring with two curved arms. */
const CYCLONE = '<circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 8.6 C12 4.6 15 3 18.5 3.6 M12 15.4 C12 19.4 9 21 5.5 20.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
/** The river flood: three wavy lines. */
const FLOOD = '<path d="M3.5 7.5 q2.1-2 4.2 0 t4.2 0 t4.2 0 t4.2 0 M3.5 12.5 q2.1-2 4.2 0 t4.2 0 t4.2 0 t4.2 0 M3.5 17.5 q2.1-2 4.2 0 t4.2 0 t4.2 0 t4.2 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
/** The wind: three lines, two of them curling. */
const WIND = '<path d="M3 9 H14 a3 3 0 1 0 -3 -3 M3 13.5 H18 a3 3 0 1 1 -3 3 M3 18 H10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
const LEAF = '<path d="M5 19 C5 9 11 4.5 19.5 4.5 C19.5 13 15 19 5 19 Z M5 19 L13 11" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>';
/** A home: a roof, its walls and a door. */
const HOUSE = '<path d="M3.5 11.5 L12 4 L20.5 11.5 M6 10 V19.5 H18 V10 M10.2 19.5 V14 H13.8 V19.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
/** Both: the cyclone over the waves, smaller. */
const BOTH = '<g transform="translate(-2.5 -3) scale(0.78)">' + CYCLONE + '</g><path d="M10 15.5 q1.8-1.7 3.6 0 t3.6 0 t3.6 0 M10 19.5 q1.8-1.7 3.6 0 t3.6 0 t3.6 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
const KIND_ICON: Record<ChallengeKind, string> = { cyclone: CYCLONE, flood: FLOOD, compound: BOTH };

/** "Click a Tile": a glowing hexagon with the pointer on it. */
const TILE_PICTURE =
  '<svg class="howto-tile-art" viewBox="0 0 80 80" width="74" height="74" aria-hidden="true" focusable="false">' +
  '<polygon class="howto-hex-glow" points="40,4 71,22 71,58 40,76 9,58 9,22"/>' +
  '<polygon class="howto-hex" points="40,9 66,24.5 66,55.5 40,71 14,55.5 14,24.5"/>' +
  '<path class="howto-pointer" d="M44 40 L44 64 L50 58 L55 69 L59.5 67 L54.5 56.5 L63 56.5 Z"/>' +
  "</svg>";

const CHEVRON = '<svg class="howto-chevron" viewBox="0 0 12 20" width="14" height="24" aria-hidden="true" focusable="false"><path d="M2 2 L10 10 L2 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const esc = (text: string): string => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const signed = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

/** The leaf chip, as the build cards word it ("Biodiversity plus 3"): teal for plus, pink for minus. */
function bioChip(change: number): string {
  const tone = change > 0 ? "up" : change < 0 ? "down" : "level";
  const said = `Biodiversity ${change > 0 ? "plus " : change < 0 ? "minus " : ""}${Math.abs(change)}`;
  return `<span class="howto-chip ${tone}" role="img" aria-label="${said}">${svg(LEAF, 11)}<span>${signed(change)}</span></span>`;
}

const RULES_CHIP = '<span class="howto-rules">Game rules</span>';

/** The storm cards, in calendar order. */
function stormCards(m: HowToPlayModel): string {
  return m.storms
    .map((s, i) => {
      const card = STORM_CARD[s.kind];
      const when = stormWhen(s, i === 0);
      return `<div class="howto-storm howto-storm-${s.kind}" role="group" aria-label="${esc(`${when}: ${card.title}. ${card.line}`)}">
          <span class="howto-storm-icon">${svg(KIND_ICON[s.kind], 26)}</span>
          <div class="howto-storm-text"><span class="howto-storm-when">${esc(when)}</span><b class="howto-storm-title">${esc(card.title)}</b></div>
          <p class="howto-storm-line">${esc(card.line)}</p>
        </div>`;
    })
    .join("");
}

/** Section 48.6: the builds (How to play's old screen 2), now in the ? help. */
function buildsSection(m: HowToPlayModel): string {
  const builds = m.defences
    .map(
      (d) => `<li class="howto-build" data-defence="${esc(d.id)}">
          <span class="howto-build-icon" aria-hidden="true">${CARD_ICON[d.id] ?? ""}</span>
          <div class="howto-build-text"><div class="howto-build-head"><b>${esc(d.name)}</b>${bioChip(d.bio)}</div><span>${esc(d.line)}</span></div>
        </li>`
    )
    .join("");
  return `<section class="howto-screen howto-screen-2" aria-labelledby="howto-heading-2">
      <div class="howto-head"><h2 class="howto-title" id="howto-heading-2">Each year</h2>${RULES_CHIP}<span class="howto-head-note">${m.builds} turns or builds in ${m.builds} years</span></div>
      <div class="howto-box howto-steps">
        <figure class="howto-step"><div class="howto-step-art">${TILE_PICTURE}</div><figcaption>Click a Tile</figcaption></figure>
        ${CHEVRON}
        <figure class="howto-step"><div class="howto-step-art"><div class="howto-mini-card"><span class="howto-mini-icon">${CARD_ICON.dune}</span><span class="howto-mini-name">${esc(CARD_NAME.dune)}</span>${bioChip(m.duneBio)}</div></div><figcaption>Build a Defense</figcaption></figure>
        ${CHEVRON}
        <figure class="howto-step"><div class="howto-step-art howto-years"><span class="howto-year-from">${m.startYear}</span> → <span class="howto-year-to">${m.startYear + 1}</span></div><figcaption>1 turn = 1 build = 1 year</figcaption></figure>
      </div>
      <div class="howto-subhead"><h3>What you can build</h3><span class="howto-legend">${bioChip(m.mangroveBio)}<span>adds to biodiversity</span>${bioChip(m.seawallBio)}<span>takes from it</span></span></div>
      <ul class="howto-builds">
        ${builds}
        <li class="howto-build howto-build-note">Each one fits only some tiles. Click a tile to see what it takes.</li>
      </ul>
    </section>`;
}

/** Section 48.6: the icons and the points (How to play's old screen 3), now in the ? help. */
function iconsSection(m: HowToPlayModel): string {
  return `<section class="howto-screen howto-screen-3" aria-labelledby="howto-heading-3">
      <div class="howto-head"><h2 class="howto-title" id="howto-heading-3">Know these icons</h2>${RULES_CHIP}</div>
      <div class="howto-tiles">
        <div class="howto-tile howto-tile-cyclone" role="group" aria-label="Cyclone: waves and surge from the sea"><span class="howto-icon howto-icon-cyclone">${svg(CYCLONE, 54)}</span><b>Cyclone</b><span>Waves and surge from the sea</span></div>
        <div class="howto-tile howto-tile-flood" role="group" aria-label="River flood: monsoon water down the Mandovi"><span class="howto-icon howto-icon-flood">${svg(FLOOD, 54)}</span><b>River flood</b><span>Monsoon water down the Mandovi</span></div>
        <div class="howto-tile howto-tile-wind" role="group" aria-label="Wind: comes with every cyclone"><span class="howto-icon howto-icon-wind">${svg(WIND, 54)}</span><b>Wind</b><span>Comes with every cyclone</span></div>
      </div>
      <div class="howto-subhead"><h3>Get points</h3></div>
      <div class="howto-points">
        <div class="howto-point howto-point-homes" role="group" aria-label="Save homes">
          <span class="howto-point-icon">${svg(HOUSE, 46)}</span>
          <div class="howto-point-text"><b>Save homes</b><p>Every home in a storm's path that still stands scores.</p><span class="howto-point-chip">${m.homePoints} points a home</span></div>
        </div>
        <div class="howto-point howto-point-nature" role="group" aria-label="Increase biodiversity">
          <span class="howto-point-icon">${svg(LEAF, 46)}</span>
          <div class="howto-point-text"><b>Increase biodiversity</b><p>Nature based defenses like mangroves and khazans add Biodiversity Points. Dams and seawalls (concrete and metal) reduce them.</p><span class="howto-point-chip">${m.bioPoints} points for each Biodiversity Point you add, counted in ${m.endYear}</span></div>
        </div>
      </div>
    </section>`;
}

/** The builds and the icons, for the ? help (Play Panjim): How to play's old screens 2 and 3. */
export function howToHelpHtml(m: HowToPlayModel): string {
  return `<div class="howto-help">${buildsSection(m)}${iconsSection(m)}</div>`;
}

/** The card's inside: the band, the heading and lead, the three storm cards, Maya's line and "Let's play". */
export function howToPlayHtml(m: HowToPlayModel): string {
  return `
    <div class="howto-band"><span>How to play</span><span class="howto-span">Panjim, ${m.startYear} to ${m.endYear}</span></div>
    <section class="howto-screen" aria-labelledby="howto-heading">
      <p class="howto-year">${esc(howToYear(m))}</p>
      <h2 class="howto-title" id="howto-heading">${HOWTO_HEADING}</h2>
      <p class="howto-lead">${esc(howToLead(m))}</p>
      <div class="howto-storms">${stormCards(m)}</div>
      <div class="howto-foot">
        <p class="howto-maya">${SHOW_MAYA ? `<img class="howto-maya-face" src="${headUrl()}" width="56" height="56" alt="" draggable="false">` : ""}<span>${esc(HOWTO_MAYA)}</span></p>
        <button type="button" class="brief-cta howto-cta">${HOWTO_PLAY}</button>
      </div>
    </section>`;
}

/** Each open of How to play focuses "Let's play". */
export function openHowToPlay(card: HTMLElement): void {
  card.querySelector<HTMLButtonElement>(".howto-cta")?.focus({ preventScroll: true });
}

/** The How to play card: one screen, drawn at 1040 x 490 (mockup 02 at 1440x900), scaled to the window by `fitHowToPlay`. */
export function howToPlayCard(level: LevelDef): HTMLElement {
  const card = document.createElement("div");
  card.className = "howto-card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-label", "How to play");
  card.innerHTML = howToPlayHtml(howToPlayModel(level));
  // A held Enter (from the name field, say) does not press "Let's play" at once.
  card.addEventListener("keydown", (event) => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
  });
  return card;
}

/** Section 48.6: the card is drawn at 1040 x 490 (mockup 02 at 1440x900); it scales with the window's width, within a 40 x 30 px margin. */
export const HOWTO_SIZE = { width: 1040, height: 490 } as const;

export function howToPlayScale(width: number, height: number): number {
  return Math.min((width - 80) / HOWTO_SIZE.width, (height - 60) / HOWTO_SIZE.height, width / 1440);
}

/** Keeps `card` scaled to the window. Returns the way to stop. */
export function fitHowToPlay(card: HTMLElement): () => void {
  const fit = (): void => card.style.setProperty("--howto-scale", howToPlayScale(window.innerWidth, window.innerHeight).toFixed(4));
  fit();
  window.addEventListener("resize", fit);
  return () => window.removeEventListener("resize", fit);
}
