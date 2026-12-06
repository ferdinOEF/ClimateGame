import { describe, expect, it } from "vitest";
import { loadFestaDay, readScene } from "../../tools/festa/loadBoard";
import { WALL_HALF_SPAN, alongCreek, footprintOf } from "@core/festa/board";

/**
 * Section 44.3: walls stand on the bank top (03_scene_data.py traces it into scene.json), in one line along the creek.
 * Every wall point has ground above 0.5 m and is under no building; neighbouring wall tiles meet end to end.
 */
const scene = readScene();
const { board } = loadFestaDay();
const groundAt = (x: number, z: number) => board.heights[Math.min(board.H - 1, Math.max(0, Math.round(z / board.PZ))) * board.W + Math.min(board.W - 1, Math.max(0, Math.round(x / board.PX)))];
const underBuilding = (x: number, z: number) =>
  scene.buildings.some((b) => {
    const fp = footprintOf(b);
    const c = Math.cos(fp.rot);
    const s = Math.sin(fp.rot);
    const dx = x - fp.x;
    const dz = z - fp.z;
    return Math.abs(dx * c - dz * s) <= fp.w / 2 && Math.abs(dx * s + dz * c) <= fp.d / 2;
  });
const banks = board.tiles.flatMap((t, i) => (t.type === "bank" ? [i] : []));
const playableBanks = banks.filter((i) => board.tiles[i].playable);

describe("Section 44.3: walls on the bank top", () => {
  it("the pipeline traced a bank top on both sides", () => {
    expect(scene.bankTop!.west.length).toBeGreaterThan(0);
    expect(scene.bankTop!.east.length).toBeGreaterThan(0);
  });

  it("every wall point has ground above 0.5 m and is under no building", () => {
    let points = 0;
    for (const i of banks) {
      for (const piece of board.walls[i]) {
        for (const [x, z] of piece) {
          expect(groundAt(x, z)).toBeGreaterThan(0.5);
          expect(underBuilding(x, z)).toBe(false);
          points++;
        }
      }
    }
    expect(points).toBeGreaterThan(200);
  });

  it("every playable bank has a wall line (Section 46.2: 15 banks), each on its own side of the creek and no longer than its stretch", () => {
    const withWall = playableBanks.filter((i) => board.walls[i].length > 0);
    expect(withWall).toEqual(playableBanks);
    expect(withWall).toHaveLength(15);
    for (const i of withWall) {
      const t = board.tiles[i];
      const own = alongCreek(scene.creek, t.x, t.z);
      for (const piece of board.walls[i]) {
        for (const [x, z] of piece) {
          const a = alongCreek(scene.creek, x, z);
          expect(a.side).toBe(own.side);
          expect(Math.abs(a.s - own.s)).toBeLessThanOrEqual(WALL_HALF_SPAN + 1e-6);
        }
      }
    }
  });

  it("neighbouring wall tiles share an end point where the bank top runs on between them", () => {
    let shared = 0;
    for (const side of [1, -1]) {
      const mine = banks.map((i) => ({ i, ...alongCreek(scene.creek, board.tiles[i].x, board.tiles[i].z) })).filter((b) => b.side === side).sort((a, b) => a.s - b.s);
      for (let k = 0; k + 1 < mine.length; k++) {
        const a = mine[k];
        const b = mine[k + 1];
        const mid = (a.s + b.s) / 2;
        const ends = (i: number) => board.walls[i].flatMap((p) => [p[0], p[p.length - 1]]);
        const atMid = (i: number) => ends(i).filter(([x, z]) => Math.abs(alongCreek(scene.creek, x, z).s - mid) < 1e-6);
        // every end of one tile's wall at the boundary between them is an end of the other's, exactly
        for (const [x, z] of atMid(a.i)) {
          expect(ends(b.i).some(([u, v]) => u === x && v === z)).toBe(true);
          if (board.tiles[a.i].playable || board.tiles[b.i].playable) shared++;
        }
        for (const [x, z] of atMid(b.i)) expect(ends(a.i).some(([u, v]) => u === x && v === z)).toBe(true);
      }
    }
    expect(shared).toBeGreaterThanOrEqual(10);
  });
});
