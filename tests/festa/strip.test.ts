import { describe, expect, it } from "vitest";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { TILE_ACROSS, TILE_RADIUS } from "@core/festa/board";

/**
 * Section 43.1: the creek strip. The middle tiles ("creek") are one unbroken chain of hexes along the traced centre
 * line, from the mouth at the Mandovi to the line's end; every middle tile has bank tiles (or a stated exception: a hex
 * over the Festa ground, or one that holds a home) on both sides of the line.
 */
const { board } = loadFestaDay();
const ROWH = TILE_RADIUS * 1.5;
const key = (r: number, c: number) => `${r},${c}`;
const rc = (x: number, z: number): [number, number] => {
  const r = Math.round(z / ROWH);
  return [r, Math.round((x - (r % 2) * (TILE_ACROSS / 2)) / TILE_ACROSS)];
};
const nbs = (r: number, c: number): [number, number][] =>
  r % 2 === 0
    ? [[r, c - 1], [r, c + 1], [r - 1, c - 1], [r - 1, c], [r + 1, c - 1], [r + 1, c]]
    : [[r, c - 1], [r, c + 1], [r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c + 1]];
const at = new Map<string, number>();
board.tiles.forEach((t, i) => at.set(key(...rc(t.x, t.z)), i));
const creek = board.tiles.map((t, i) => (t.type === "creek" ? i : -1)).filter((i) => i >= 0);
const creekKeys = new Set(creek.map((i) => key(...rc(board.tiles[i].x, board.tiles[i].z))));

/** Which side of the traced centre line a point lies (-1 or 1). */
function side(px: number, pz: number): number {
  const line = board.scene.creek;
  let best = Infinity;
  let s = 0;
  for (let k = 0; k + 1 < line.length; k++) {
    const [ax, az] = line[k];
    const [bx, bz] = line[k + 1];
    const vx = bx - ax;
    const vz = bz - az;
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
    const d = Math.hypot(px - ax - t * vx, pz - az - t * vz);
    if (d < best) {
      best = d;
      s = Math.sign(vx * (pz - az) - vz * (px - ax));
    }
  }
  return s;
}

function inHex(px: number, pz: number, r: number, c: number): boolean {
  const [rr, cc] = rc(px, pz);
  // rc rounds to the nearest row and column; check the true nearest centre among the neighbours too.
  let best = Infinity;
  let won = "";
  for (const [a, b] of [[rr, cc] as [number, number], ...nbs(rr, cc)]) {
    const x = b * TILE_ACROSS + (a % 2) * (TILE_ACROSS / 2);
    const z = a * ROWH;
    const d = (px - x) ** 2 + (pz - z) ** 2;
    if (d < best) {
      best = d;
      won = key(a, b);
    }
  }
  return won === key(r, c);
}

const homeHexes = new Set(board.scene.buildings.flatMap((b, h) => (board.inPlayZone[h] && board.onLand[h] ? [key(...rc(b[0], b[1]))] : [])));
const buildingHexes = new Set(board.scene.buildings.map((b) => key(...rc(b[0], b[1]))));

describe("Section 43.1: the creek strip", () => {
  it("the middle tiles form one unbroken chain along the whole traced centre line", () => {
    expect(creek.length).toBeGreaterThan(60);
    let ends = 0;
    for (const k of creekKeys) {
      const [r, c] = k.split(",").map(Number);
      const deg = nbs(r, c).filter(([a, b]) => creekKeys.has(key(a, b))).length;
      expect(deg).toBeGreaterThanOrEqual(1);
      expect(deg).toBeLessThanOrEqual(2);
      if (deg === 1) ends++;
    }
    expect(ends).toBe(2);
    // Connected: a walk from one end reaches every middle tile.
    const start = [...creekKeys][0];
    const seen = new Set([start]);
    const stack = [start];
    while (stack.length) {
      const [r, c] = stack.pop()!.split(",").map(Number);
      for (const [a, b] of nbs(r, c)) {
        const k = key(a, b);
        if (creekKeys.has(k) && !seen.has(k)) {
          seen.add(k);
          stack.push(k);
        }
      }
    }
    expect(seen.size).toBe(creekKeys.size);
    // The two ends hold the line's two ends: the mouth at the Mandovi and the end of the trace.
    const line = board.scene.creek;
    for (const [x, z] of [line[0], line[line.length - 1]]) expect(creekKeys.has(key(...rc(x, z))) || [...creekKeys].some((k) => inHex(x, z, ...(k.split(",").map(Number) as [number, number])))).toBe(true);
  });

  it("every middle tile has bank tiles, or a stated exception, on both sides", () => {
    for (const i of creek) {
      const t = board.tiles[i];
      const [r, c] = rc(t.x, t.z);
      const sides = new Set<number>();
      for (const [a, b] of nbs(r, c)) {
        const k = key(a, b);
        if (creekKeys.has(k)) continue;
        const j = at.get(k);
        const x = b * TILE_ACROSS + (a % 2) * (TILE_ACROSS / 2);
        const z = a * ROWH;
        const type = j === undefined ? "none" : board.tiles[j].type;
        // A bank, or an exception: the hex over the Festa ground (plaza), a hex that holds a building, or (Section 46.2,
        // owner decision) tile 1386, a bank in scene.json that is khazan land in the game.
        const ok = type === "bank" || type === "plaza" || buildingHexes.has(k) || (j === 1386 && type === "khazan");
        expect(ok, `tile ${i}'s neighbour ${k} is ${type}`).toBe(true);
        sides.add(side(x, z));
      }
      expect(sides.has(1) && sides.has(-1), `tile ${i} has the strip on one side only`).toBe(true);
    }
  });

  it("no bank tile holds a home, and banks touch the middle", () => {
    board.tiles.forEach((t, i) => {
      if (t.type !== "bank") return;
      const [r, c] = rc(t.x, t.z);
      expect(homeHexes.has(key(r, c)), `bank tile ${i} holds a home`).toBe(false);
      expect(nbs(r, c).some(([a, b]) => creekKeys.has(key(a, b)))).toBe(true);
    });
  });
});
