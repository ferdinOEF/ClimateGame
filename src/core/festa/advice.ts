import { KHAZAN_OPEN_FIELD, buildKind, type ActionKind, type FestaBoard } from "./board";
import { FLOOD_AFTER, SILT_BACK_AFTER, cutCost, natureOf, pushedHomes, siltBack, type FestaDay, type FloodIndex, type Plan } from "./rules";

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
  // Section 45.5: the open field by the creek bend is khazan land in this game
  if (t.action === "khazan") return KHAZAN_OPEN_FIELD.includes(tile) ? "Open land by the creek bend" : "Khazan land east of Patto";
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

export const RULE_LINES: Record<ActionKind, string> = {
  mangrove: "In this game they work at once. Real mangroves take years to grow.",
  wall: "In this game a wall holds the water back, but the water has to go somewhere: across the creek and along the bank. A khazan soaks the water up instead.",
  khazan: "In this game a khazan stores a set amount of water in each flood.",
  desilt: "In this game silt builds back, so desilting early helps less later."
};

/** "Try this next time" on the flooded last card: what the player's own builds left out. */
export function tryNext(board: FestaBoard, plan: Plan): Advice {
  const kinds = plan.map((b) => buildKind(board, b)).filter((k): k is ActionKind => !!k);
  const count = (k: ActionKind) => kinds.filter((x) => x === k).length;
  const early = plan.some((b, i) => buildKind(board, b) === "desilt" && FLOOD_AFTER[1] - (i + 1) > SILT_BACK_AFTER);
  if (!kinds.length) return { line: "Build something before the water comes: every action on a bank, a khazan field or the creek lowers the water near it.", rule: RULE_LINES.mangrove };
  if (kinds.every((k) => k === "wall")) {
    return { line: "All your actions were walls. A wall pushes the water across the creek and along the bank: mangroves slow it along the whole bank, and khazans and a desilted creek give it somewhere to go.", rule: RULE_LINES.wall };
  }
  if (kinds.every((k) => k === "mangrove" || k === "wall")) {
    return { line: "All your actions were on the creek banks. In the second flood the water needs somewhere to go: khazans to store it and a desilted creek to drain it.", rule: "In this game silt builds back, so desilting late in the day counts for more." };
  }
  if (!count("desilt")) return { line: "Desilt the creek near the Festa late in the day. In the second flood a clear creek drains the most water.", rule: "In this game silt builds back, so desilting late in the day counts for more." };
  if (early && count("desilt") * 2 > kinds.length) return { line: "Most of your desilting came early, and the silt came back before the second flood. Plant mangroves first, then desilt late in the day.", rule: "In this game silt builds back, so desilting late in the day counts for more." };
  if (!count("mangrove") && !count("wall")) return { line: "Plant mangroves on the banks below the plaza before the high tide. They slow the water before it reaches the street.", rule: RULE_LINES.mangrove };
  if (!count("khazan")) return { line: "Build a khazan east of Patto. The field stores flood water off the streets in the second flood.", rule: RULE_LINES.khazan };
  return { line: "Keep your actions close to the Festa: mangroves on the banks below the plaza before the tide, then desilt the creek beside it late in the day.", rule: "In this game silt builds back, so desilting late in the day counts for more." };
}

/**
 * Section 44.8: the costs a day ran into, for the result cards' "What it cost" box and the last card's tip: desilted
 * stretches whose silt came back, mangrove banks cut, homes the walls pushed water onto, and nature on the creek.
 */
export interface DayCosts {
  silt: number;
  cut: number;
  cutHomes: number;
  pushed: number;
  nature: number;
}

export function dayCosts(day: FestaDay, plan: Plan, flood: FloodIndex): DayCosts {
  const cut = cutCost(day, plan, flood);
  return {
    silt: siltBack(day.board, plan, flood),
    cut: natureOf(day.board, plan.slice(0, FLOOD_AFTER[flood])).cut,
    cutHomes: cut.homes,
    pushed: pushedHomes(day, plan, flood).homes,
    nature: natureOf(day.board, plan.slice(0, FLOOD_AFTER[flood])).percent
  };
}

/**
 * Section 44.8: "Try this next time" from the player's biggest cost, with one way round it; null when nothing cost much
 * (the caller then praises the mix, or falls back on tryNext when homes were lost).
 */
export function costTip(day: FestaDay, plan: Plan): Advice | null {
  const a = dayCosts(day, plan, 0);
  const b = dayCosts(day, plan, 1);
  const pushed = Math.max(a.pushed, b.pushed);
  const cutHomes = Math.max(a.cutHomes, b.cutHomes);
  const homes = (n: number) => `${n} ${n === 1 ? "home" : "homes"}`;
  const tips: { weight: number; advice: Advice }[] = [];
  if (pushed > 0) {
    tips.push({ weight: pushed, advice: { line: `Your walls held, but pushed water onto ${homes(pushed)}. Try a khazan to soak it up.`, rule: RULE_LINES.wall } });
  }
  if (b.cut > 0) {
    const reached = cutHomes > 0 ? `, and the water reached ${homes(cutHomes)} more` : "";
    tips.push({ weight: cutHomes + b.cut * 2, advice: { line: `You cut down ${b.cut} mangrove ${b.cut === 1 ? "bank" : "banks"}${reached}. Build your walls on bare mud, and keep the mangroves.`, rule: NATURE_RULE } });
  }
  if (b.silt > 0) {
    tips.push({ weight: b.silt * 2, advice: { line: `The silt came back in ${b.silt} ${b.silt === 1 ? "stretch" : "stretches"} before the big flood. Desilt later in the day, nearer the big flood.`, rule: RULE_LINES.desilt } });
  }
  if (b.nature < 100) {
    tips.push({ weight: (100 - b.nature) / 2, advice: { line: `Nature on the creek fell to ${Math.round(b.nature)}%. Plant mangroves on bare mud to bring it back.`, rule: NATURE_RULE } });
  }
  if (!tips.length) return null;
  tips.sort((x, y) => y.weight - x.weight);
  return tips[0].advice;
}

/** Section 44.8: the tip when nothing cost much. */
export const PRAISE_MIX: Advice = { line: "A good mix! Each defense did its own job, and the creek kept its life.", rule: "In this game mangrove banks hold the most life, bare mud some, and a walled bank little." };
export const NATURE_RULE = PRAISE_MIX.rule;
