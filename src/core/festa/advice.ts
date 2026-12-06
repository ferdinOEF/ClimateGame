import { type ActionKind, type FestaBoard } from "./board";
import { CUT_CM, DESILT_FULL_COUNT, KHAZAN_CM, MANGROVE_CM, resolveDay, type Plan } from "./rules";

/**
 * Section 42.4: the words that depend on the board or on what the player built: a tile's place name for the build
 * card, and the last card's "Try this next time". Pure: no DOM, no network.
 */

/** Metres from the Festa ground's centre within which a tile is "below the plaza". */
const BY_THE_PLAZA = 170;

/** Which side of the creek a point is on: the Festa's side (Patto) or the other (Fontainhas). */
function onFestaSide(board: FestaBoard, x: number, z: number): boolean {
  const creek = board.scene.creek;
  const side = (px: number, pz: number) => {
    let best = Infinity;
    let sign = 0;
    for (let k = 0; k + 1 < creek.length; k++) {
      const [ax, az] = creek[k];
      const [bx, bz] = creek[k + 1];
      const vx = bx - ax;
      const vz = bz - az;
      const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
      const d = Math.hypot(px - ax - t * vx, pz - az - t * vz);
      if (d < best) {
        best = d;
        sign = Math.sign(vx * (pz - az) - vz * (px - ax));
      }
    }
    return sign;
  };
  const [cx, cz] = board.scene.fest.centre;
  return side(x, z) === side(cx, cz);
}

/** The build card's place line for a tile ("Creek bank below the plaza"). */
export function placeName(board: FestaBoard, tile: number): string {
  const t = board.tiles[tile];
  const [cx, cz] = board.scene.fest.centre;
  const near = Math.hypot(t.x - cx, t.z - cz) <= BY_THE_PLAZA;
  // Section 46.2: the five khazans, on the open land by the creek below the Festa
  if (t.action === "khazan") return "Khazan land by the creek";
  if (t.action === "desilt") return near ? "Ourem creek below the plaza" : "Ourem creek";
  if (t.type === "bank") {
    if (near) return "Creek bank below the plaza";
    return onFestaSide(board, t.x, t.z) ? "Creek bank by Patto" : "Creek bank by Fontainhas";
  }
  return "";
}

export interface Advice {
  line: string;
  /** The game rule line that goes with it ("In this game ..."). */
  rule: string;
}

/** Section 46.1: each defence's game rule, as the help card and the tips word it. */
export const RULE_LINES: Record<ActionKind, string> = {
  mangrove: "In this game they work at once. Real mangroves take years to grow.",
  wall: "In this game a wall protects only the ground right behind it. To keep the Festa dry, all three banks in front of it need a wall.",
  khazan: "In this game each khazan soaks up the same amount of the surge.",
  desilt: "In this game each extra stretch helps less."
};

/**
 * Section 46.3: "Try this next time", the biggest gap in the player's plan, in plain words. The checks go from the
 * most to the least the plan left on the table: nothing built; walls that held only the ground behind them; mangroves
 * cut for walls; too few khazans; bare banks left unplanted; no desilting; else keep the mix.
 */
export function tryNext(board: FestaBoard, plan: Plan): Advice {
  const r = resolveDay(board, plan);
  const c = r.counts;
  const built = c.khazans + c.planted + c.desilts + c.walls;
  if (!built) return { line: "Build before the surge comes: every khazan, mangrove bank and desilted stretch lowers the water at the Festa.", rule: RULE_LINES.khazan };
  if (c.walls > 0 && !c.frontWalled) return { line: "Your walls held only the ground right behind them. Put the actions into khazans and mangroves instead.", rule: RULE_LINES.wall };
  if (c.cut > 0 && c.cut * CUT_CM >= r.cm) return { line: "Cutting mangroves for walls let the water rise higher. Keep the mangroves and build khazans instead.", rule: NATURE_RULE };
  // Review (46.7): a khazan line claims "the rest" only when the khazans it names would take off all the water left
  const freeKhazans = board.tiles.filter((t) => t.playable && t.action === "khazan").length - c.khazans;
  const soaks = (n: number) => n <= freeKhazans && n * KHAZAN_CM >= r.cm;
  if (c.khazans < 2)
    return { line: soaks(2 - c.khazans) ? (c.khazans ? "One more khazan would have soaked up the rest." : "Two khazans would have soaked up the rest.") : "Build at least two khazans: each one soaks up part of the surge.", rule: RULE_LINES.khazan };
  if (c.planted * MANGROVE_CM < r.cm + MANGROVE_CM && c.khazans * KHAZAN_CM >= r.cm) return { line: "Plant mangroves on the bare banks too: each bank slows the surge.", rule: RULE_LINES.mangrove };
  if (c.desilts === 0) return { line: `Desilt a stretch or two of the creek: the first ${DESILT_FULL_COUNT} stretches help the most.`, rule: RULE_LINES.desilt };
  if (freeKhazans > 0) return { line: soaks(1) ? "One more khazan would have soaked up the rest." : "More khazans would have lowered the water further.", rule: RULE_LINES.khazan };
  return { line: "Plant mangroves on more of the bare banks: each bank slows the surge.", rule: RULE_LINES.mangrove };
}

/** The tip when the Festa stayed dry. */
export const PRAISE_MIX: Advice = { line: "A good mix! Each defense did its own job, and the creek kept its life.", rule: "In this game mangrove banks hold the most life, bare mud some, and a walled bank little." };
export const NATURE_RULE = PRAISE_MIX.rule;
