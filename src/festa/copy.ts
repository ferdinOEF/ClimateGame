/**
 * Section 42.4: every line a player reads in the Festa do Povo edition, copied from the locked screens in
 * docs/design/festa/ (00_Main to 09_Board). A line that had to change is marked "changed" with the reason; the
 * Section 42 report lists them. Rules: no date, no clock, no year; no "·", no spaced dashes, no hyphens joining words;
 * "defense", never "monsoon"; game rules start "In this game".
 */
import type { ActionKind } from "@core/festa/board";
import { RULE_LINES } from "@core/festa/advice";

export const TITLE = "Festa do Povo edition";
export const GAME = "Riptide Rising";
export const FESTA = "Festa do Povo";

// (1) the main screen
export const MAIN_LINE = "The real ground around Patto Plaza, from the Mandovi to Mala. One day, 15 actions, two floods.";
export const MAIN_TAP = "Tap anywhere to start";
export const MAP_LABELS = {
  mandovi: "Mandovi",
  setu: "Atal Setu",
  patto: "Patto",
  khazan: "Khazan fields",
  marsh: "Mangrove marsh",
  fontainhas: "Fontainhas",
  festa: "Festa do Povo",
  creek: "Ourem creek",
  // Section 45.11: the two named bridges (sources in docs/festa/facts_pending.md)
  newPatto: "New Patto Bridge",
  gyanSetu: "Gyan Setu"
} as const;

// (2) the start card
export const START_GOAL = "Keep the Festa and the homes by the Ourem creek dry!";
export const START_LINE = "You have 15 actions. After action 5 a high tide comes up the creek. After action 15, as the Festa begins, the tide, the river and the rain come together. About five minutes.";
export const NAME_LABEL = "Your name or Instagram handle";
export const NAME_PLACEHOLDER = "@yourname";
export const NAME_NOTE = "Shown on the Festa board, nowhere else.";
export const PLAY = "Play";
export const PLAY_NO_NAME = "Play without a name";
export const BOARD_TITLE = "Festa board";
export const TOP5 = "Top 5 today";
export const BOARD_OFFLINE = "The Festa board is offline. The game plays the same.";
export const BOARD_EMPTY = "No one on the board yet. Be the first!";

// (3) the tutorial
export const TRY_FIRST = "Try it first";
export const TRY_FIRST_LINE = "One of each action, then a small tide.";
export const SKIP = "Skip";
export const THREE_ACTIONS = "Three actions";
export const TUTORIAL_STEPS = [
  "Tap the glowing creek bank below the plaza and plant mangroves. Their roots slow the water down.",
  "Great planting! Now tap the glowing khazan field at the creek bend and build a khazan. It holds flood water off the streets.",
  "Now tap the glowing stretch of creek and desilt it. A clear creek drains faster.",
  "Here comes a small tide. Watch where the water goes!",
  // Section 44.1: the last line meets the fourth defence, so all four are met
  "That's how it works. A bank can take a wall too: in this game it holds the water back, but the water has to go somewhere. Now the real day: 15 actions, two floods."
] as const;
export const TUTORIAL_PLAY = "Start the day";

// (4) the game: the HUD and the build card
export const actionOf = (n: number) => `of ${n}`;
export const PTS = "pts";
export const NEXT_TIDE = "Next: high tide after action 5";
export const NEXT_FLOOD = "Next: tide, river and rain after action 15";
export const HOMES_AT_RISK = "Homes at risk";
export const FESTA_GROUND = "Festa ground";
export const AT_RISK = "At risk";
export const SAFE = "Safe";
/** Section 43.9: the HUD's Festa box while a flood rises */
export const HUD_FLOODED = "Flooded";
export const HUD_DRY = "Dry";
export const HELP = "?";
export const HELP_LABEL = "What you can do";

export interface ActionCopy {
  verb: string;
  sub: string;
  button: string;
  /** The "?" card: where it goes, what it does, and its game rule. */
  where: string;
  body: string;
  rule: string;
  short: string;
  /** Section 44.8: what it does well, and its catch (game rules where they are game rules). */
  good: string;
  catch: string;
}
export const ACTION_COPY: Record<ActionKind, ActionCopy> = {
  mangrove: {
    verb: "Plant mangroves",
    sub: "Their roots slow the water down",
    button: "Plant here",
    where: "On a creek bank",
    body: "Young mangroves on the mud slow the water before it reaches the street.",
    rule: RULE_LINES.mangrove,
    short: "On a creek bank. Roots slow the water down.",
    good: "Slow the water and shelter crabs, fish and birds.",
    catch: "Only where the bank is bare mud."
  },
  wall: {
    verb: "Build a wall",
    sub: "Holds the water back behind it",
    button: "Build here",
    where: "On a creek bank",
    body: "A low wall of laterite blocks on the bank holds the creek back from the street right behind it.",
    rule: RULE_LINES.wall,
    short: "On a creek bank. Holds the water back behind it.",
    good: "The strongest, right behind it.",
    catch: "Pushes water across and along the creek, and leaves less life on the bank."
  },
  khazan: {
    verb: "Build a khazan",
    sub: "The field stores flood water",
    button: "Build here",
    where: "On khazan land",
    body: "An earth bund and a sluice gate let the field hold flood water off Patto.",
    rule: RULE_LINES.khazan,
    short: "On khazan land. The field stores flood water.",
    good: "Soaks up flood water.",
    catch: "Only on open land by the creek."
  },
  desilt: {
    verb: "Desilt the creek",
    sub: "A clear creek drains faster",
    button: "Desilt here",
    where: "On the creek",
    body: "Clearing silt lets the creek drain faster, most of all in the second flood.",
    rule: RULE_LINES.desilt,
    short: "On the creek. Helps it drain. Silt builds back.",
    good: "Works at once: a deeper creek carries water away.",
    catch: "The silt comes back."
  }
};
/**
 * Section 45.4 (owner's words): the build menu's one line per option, and the Hint behind a pill button (paragraphs
 * split at "/"). Mangroves and khazans have no hint.
 */
export const BUILD_MENU: Record<ActionKind, { line: string; hint?: string }> = {
  mangrove: { line: "Slows the rushing flood water and shelters crabs, fish and birds. Great option!" },
  wall: {
    line: "A wall might prevent flooding right behind the wall, but the water must go somewhere: across the creek and along the bank, where it will still flood. And nothing grows on a wall.",
    hint: "A khazan down the creek soaks up the flood water instead and might be a better option. Or a mangrove!"
  },
  desilt: {
    line: "A deeper creek has more space for the water to flow and move around, so the flood does less harm.",
    hint: "Think of a cup that holds water. If the cup has mud, sand and stones in it and you pour water in, it overflows much sooner./Mud filling up a creek does the same thing, so rain and high tides spill into homes./Desilting scoops the mud out, so the creek can hold more water again."
  },
  khazan: { line: "A khazan is a field that stores the extra water that comes down the creek in a storm, heavy rain or a super high tide. It protects the creek around it from flooding." }
};
export const HINT = "Hint";
/** The build card's preview line, from previewBuild. */
/**
 * The build card's preview line. Section 43.8: when the build keeps no more homes dry on its own, it says how far it
 * lowers the water near it (`drop`, metres, from the same dropField as the result), rounded to 5 cm.
 */
export function previewLine(homes: number, festa: boolean, flood: 0 | 1, kind: ActionKind, drop = 0, dried = Math.max(0, homes), wetted = 0): string {
  // Section 44.6: a build that floods homes says so before the player commits
  if (wetted > 0) {
    const toward = `pushes water toward ${wetted} ${wetted === 1 ? "home" : "homes"}.`;
    return dried > 0 ? `Keeps ${dried} ${dried === 1 ? "home" : "homes"} dry here, but ${toward}` : `Keeps no homes dry here, and ${toward}`;
  }
  const h = `${homes} ${homes === 1 ? "home" : "homes"}`;
  if (homes > 0 && festa) return `${h} and the Festa stay dry`;
  if (homes > 0) return `${h} ${homes === 1 ? "stays" : "stay"} dry`;
  if (festa) return "The Festa stays dry";
  const cm = Math.round((drop * 100) / 5) * 5;
  if (cm >= 5) return `Lowers the water by about ${cm} cm ${DROP_WHERE[kind]}`;
  if (kind === "desilt" && flood === 0) return "Helps most in the second flood";
  return flood === 0 ? "No more homes dry in the high tide" : "No more homes dry in the second flood";
}
export const DROP_WHERE: Record<ActionKind, string> = { mangrove: "along this bank", wall: "behind this wall", khazan: "around this field", desilt: "along this stretch of the creek" };
export const TAKEN = "Already built here";
export const NOT_BUILDABLE = "Nothing can be built here. Try a creek bank, khazan land or the creek.";
/** Section 44.5: a bank with standing mangroves: no planting, and the wall cuts them down. */
export const MANGROVES_HERE = "Mangroves already grow here.";
export const CUT_VERB = "Cut the mangroves and build a wall";
export const CUT_WARNING = "The mangroves here will be cut down. Nature on the creek will be poorer.";
/** Section 44.5: the result card's cost box. */
export const WHAT_COST = "What it cost";
/** Section 44.6 */
/** Section 44.8: the "What it cost" rows, each only when it applies. */
export const siltRow = (n: number) => `Silt came back: ${n} ${n === 1 ? "stretch" : "stretches"}`;
export const cutRow = (n: number) => `Mangroves cut: ${n}`;
export const pushRow = (n: number) => `Walls pushed water onto: ${n} ${n === 1 ? "home" : "homes"}`;
export const natureRow = (p: number) => `Nature on the creek: ${Math.round(p)}%`;
export const GOOD = "Does well";
export const CATCH = "The catch";
/** The build card on a bank (Section 43.2): two choices, each one action. */
export const CHOOSE = "Choose one. Each is one action.";

// (5) the three actions card
export const BUILDS_KICKER = "Four actions. A creek bank takes mangroves or a wall";
export const BUILDS_TITLE = "What you can do";
export const ALREADY_THERE = "Already there:";
export const ALREADY_THERE_LINE = "the mangroves on some creek banks and the mangrove marsh protect from the start. A wall on a bank with mangroves cuts them down.";
export const NOT_BUILDABLE_HEAD = "Not buildable:";
export const NOT_BUILDABLE_LINE = "homes, the plaza and Festa ground, the Mandovi, the marsh.";
export const CLOSE = "Back to the game";

// (6) and (7) the result cards
export const TIDE_HEAD = "After action 5: high tide";
export const FLOOD_HEAD = "After action 15: tide, river and rain";
export const tideTitle = (lost: number) => (lost === 0 ? "The tide came up the creek and stayed in it!" : `The tide reached ${lost} ${lost === 1 ? "home" : "homes"}.`);
/**
 * Section 43.3: a dry Festa is the whole headline only when at least this share of the homes stayed dry too; a day that
 * keeps the Festa dry but loses most homes says so.
 */
export const DRY_HOMES_SHARE = 0.85;
const reachedHomes = (n: number) => `The Festa stayed dry, but the water reached ${n} ${n === 1 ? "home" : "homes"}.`;
export const floodTitle = (festDry: boolean, lost: number, atRisk = lost) =>
  !festDry ? "The water reached the Festa." : lost === 0 ? "The Festa and every home stayed dry!" : atRisk > 0 && (atRisk - lost) / atRisk >= DRY_HOMES_SHARE ? "The Festa stayed dry!" : reachedHomes(lost);
export const keptLine = (kept: number, of: number) => ({ big: String(kept), rest: ` of ${of} homes kept dry` });
export const FESTA_GROUND_IS = "Festa ground:";
export const DRY = "dry";
export const FLOODED = "flooded";
export const RAIN_FACT = "Heavy rain at high tide has flooded Panaji's streets before: the tide stops the rainwater draining.";
export const nextLeft = (n: number) => `Next: ${n} actions left`;
export const TRY_AGAIN = "Try again";
export const SEE_DAY = "See your day";

// (8) and (9) the last cards
/** Section 46.3 (owner's words): the last card's headline, by the Festa's state. */
export const LAST_TITLE = { dry: "The Festa stayed dry!", partly: "So close! The water reached the Festa ground.", flooded: "The Festa flooded." } as const;
/** Section 46.3: how close it came, or how far over. */
export function waterLine(cm: number): string {
  const n = Math.abs(Math.round(cm));
  if (cm <= 0) return `The water stopped ${n} cm short of the Festa ground.`;
  return cm <= 10 ? `It rose ${n} cm over it.` : `The water rose ${n} cm over the Festa ground.`;
}
/** Section 46.1: the scoreboard's rows. */
export const FESTA_POINTS = { dry: "Festa dry", partly: "Festa partly flooded", flooded: "Festa fully flooded" } as const;
export const bioPointsLine = (banks: number) => `Biodiversity: ${banks} mangrove ${banks === 1 ? "bank" : "banks"}`;
export const TOTAL = "Total";
export const DRY_TITLE = "The Festa goes on!";
/** The last card's headline (Section 43.3): the Festa dry and at least 85% of homes dry; dry but fewer; flooded. */
export function lastTitle(festDry: boolean, homesDry: number, homes: number): string {
  if (!festDry) return WET_TITLE;
  if (homes <= 0 || homesDry / homes >= DRY_HOMES_SHARE) return DRY_TITLE;
  return reachedHomes(homes - homesDry);
}
export const dryLine = (kept: number, of: number) => ({ before: "Through the high tide and the night flood you kept the Festa dry, and ", strong: `${kept} of ${of} homes`, after: "." });
export const WET_TITLE = "The water reached the Festa.";
export const wetLine = (kept: number, of: number) => ({ before: "The night flood covered the Festa ground. You kept ", strong: `${kept} of ${of} homes`, after: " dry." });
export const POINTS = "Points";
/** Section 45.1 (owner decision): points only, no stars. Each result card shows the flood's points and the day's. */
export const FLOOD_POINTS = "Points from this flood";
export const pointsSoFar = (n: string) => `${n} points so far`;
export const naturePointsLine = (n: number) => `${n} of them for the creek banks with mangroves.`;
/** Section 44.7: nature on the creek (crabs, mudskippers, fish and birds on the playable banks). */
export const NATURE = "Nature on the creek";
export const naturePercent = (p: number) => `${Math.round(p)}%`;
export { NATURE_RULE } from "@core/festa/advice";
export const MANGROVE_FACT = "Real mangroves still line long stretches of the Ourem creek, right beside this plaza. Go and see them!";
export const TRY_NEXT = "Try this next time";
/**
 * Changed: the locked screens 8 and 9 show one sample question ("Did the game help you see how the creek floods?");
 * Section 42.4 asks for the four Panjim questions, which feed the same feedback endpoint. Section 43.9: the first is
 * the Festa's own (the creek floods; no cyclones); the other three are Panjim's words (src/core/lastCard.ts QUESTIONS;
 * tests/festa/copy.test.ts keeps them equal).
 */
export const QUESTIONS = [
  "How much did the game help you see how the creek floods?",
  "How much did watching mangroves, dunes and khazans stop the surge in the game improve your understanding of how they protect the coast?",
  "How much more confident are you that Panjim can be protected if the right defenses are built?",
  "How much has the game made you want to talk about what you learnt, or to visit or help protect a mangrove or khazan?"
] as const;
/**
 * Section 45.2 (owner decision): the feedback as on Panjim's last card, in Panjim's words and limits
 * (src/core/lastCard.ts, read only): five star buttons a question (a rating, not game stars), one line to remember,
 * the age group, and Submit feedback, which turns into "Thank you." in place.
 */
export { FEEDBACK_TITLE, FEEDBACK_LINE, SCALE_LOW, SCALE_HIGH, REMEMBER_LABEL, REMEMBER_MAX, AGE_LABEL, AGE_GROUPS, SUBMIT, THANKS } from "@core/lastCard";
export const rateLabel = (n: number) => `${n} of 5`;

/** Section 45.2: the board box, as Panjim's (src/ui/panjim/resultCards.ts rankHtml), for a day at the Festa. */
export const RANK = {
  checkingHead: "The board",
  checking: "Checking the board.",
  offlineHead: "Board offline",
  offline: "The board can't be reached right now. Your points are above.",
  testHead: "The board",
  test: "Test session: not on the board.",
  noNameHead: "The board",
  listLabel: "The board from 1st place down to you",
  scrollHint: "Scroll up to see 1st place",
  top: "Top of the board"
} as const;
export const rankNoName = (place: string) => `With a name, this day would be ${place} on the board.`;
export const rankHead = (place: string) => `${place} on the board`;
export const rankShort = (n: number) => `${n} points short of the top 10`;
export const rankBehind = (n: number, place: string) => `${n} points behind ${place}`;
export const rankKept = (n: number) => `Your best day under this name stays on the board, with ${n} points.`;
export const SEE_BOARD = "See the Festa board";
export const BOARD_SHORT = "Festa board";
export const NEXT_PLAYER = "Next player";
export const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${s}`;
};
export const NOT_ON_BOARD = "Not on the board";
export const OFFLINE_SHORT = "Offline";

// (10) the board
export const BOARD_INTRO = "Everyone who played at the Festa, by points. The Panjim board is separate.";
export const YOU = "You:";
export const BACK = "Back";

// Maya
export const MAYA = {
  greet: "Tap a glowing tile to build. Fifteen actions, two floods. You can do this!",
  warnTide: "Big tides have flooded Rua de Ourem before. One more action before the next one!",
  warnFlood: "Here comes the big one: the tide, the river and the rain. One more action!",
  happyBuild: "Nice! That keeps more homes dry.",
  happyDry: "You did it! The Festa is dancing.",
  close: "So close! Want another go?",
  /** Section 44.9: a day that was not close (fewer than 85% of homes dry, or the Festa lost with homes lost too). */
  lost: "The creek won this time. Try building nearer the Festa!",
  /** Section 44.9: after the high tide, back in the game. */
  afterTide: "Ten actions left. The big flood comes after action 15!"
} as const;
/** Section 44.9: "So close" only when the player kept at least 85% of homes dry, or every home but lost the Festa. */
export function closeOrLost(homesDry: number, homes: number): string {
  return homes <= 0 || homesDry / homes >= DRY_HOMES_SHARE ? MAYA.close : MAYA.lost;
}

// The idle reset and the kiosk
export const STILL_THERE = "Still there?";
export const stillThereLine = (s: number) => `Back to the start in ${s} seconds. Tap anywhere to keep playing.`;
export const LOADING = "Loading the Festa ground";
export const LOAD_FAILED = "The Festa ground could not load. Check the connection and reload.";
