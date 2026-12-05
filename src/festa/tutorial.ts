import type { FestaBoard } from "@core/festa/board";
import type { Hazard } from "@core/festa/flood";

/**
 * Section 42.5: "Try it first" (screen 3), on a small stretch of creek beside the Festa: one of each action on the
 * tiles nearest the Festa ground, then a small tide. Nothing in it counts: the day starts afresh after it.
 */

/** The small tide: lower than the high tide (HAZARDS[0], 1.7 m), so it stays near the creek. */
export const TUTORIAL_TIDE: Hazard = { level: 1.5, fallPer100m: 1.0 };

/** The bank, the khazan land and the creek tile nearest the Festa ground, in that order. */
export function pickTutorialTiles(board: FestaBoard): [number, number, number] {
  const [cx, cz] = board.scene.fest.centre;
  const nearest = (action: string) => {
    let best = -1;
    let bestD = Infinity;
    board.tiles.forEach((t, i) => {
      if (t.action !== action) return;
      const d = Math.hypot(t.x - cx, t.z - cz);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  };
  return [nearest("mangrove"), nearest("khazan"), nearest("desilt")];
}

/**
 * Section 44.8: the bank for the "What you can do" pictures of planting and the wall: a bare playable bank, as far as
 * can be from the standing mangroves (so the two pictures differ), and of those the nearest the Festa, within 150 m.
 */
export function pickPictureBank(board: FestaBoard): number {
  const [cx, cz] = board.scene.fest.centre;
  const standing = board.standing.map((i) => board.tiles[i]);
  let best = -1;
  let bestKey = -Infinity;
  board.tiles.forEach((t, i) => {
    if (!t.playable || t.type !== "bank" || t.standing) return;
    const toFesta = Math.hypot(t.x - cx, t.z - cz);
    if (toFesta > 150) return;
    const clear = Math.min(Infinity, ...standing.map((s) => Math.hypot(s.x - t.x, s.z - t.z)));
    const key = Math.round(clear / 10) * 1000 - toFesta;
    if (key > bestKey) {
      bestKey = key;
      best = i;
    }
  });
  return best >= 0 ? best : pickTutorialTiles(board)[0];
}
