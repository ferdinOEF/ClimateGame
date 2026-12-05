import { buildKind, type ActionKind, type FestaBoard } from "./board";
import { FLOOD_AFTER, SILT_BACK_AFTER, type Plan } from "./rules";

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
  if (t.action === "khazan") return "Khazan land east of Patto";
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
    return { line: "All your actions were walls. Water gets round a wall's ends: mangroves slow it along the whole bank, and khazans and a desilted creek give it somewhere to go.", rule: RULE_LINES.wall };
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
