import { describe, expect, it } from "vitest";
import { loadFestaDay, readScene } from "../../tools/festa/loadBoard";
import { WALL_HALF_SPAN, alongCreek, footprintOf, frontBanks } from "@core/festa/board";
import { WALL_BLOCK, WALL_ROWS, layWalls, longestGap } from "@core/festa/wallBlocks";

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

  it("every wall point of a playable bank has ground above 0.5 m and is under no building (Section 46.2: only those can be built)", () => {
    let points = 0;
    for (const i of playableBanks) {
      for (const piece of board.walls[i]) {
        for (const [x, z] of piece) {
          expect(groundAt(x, z)).toBeGreaterThan(0.5);
          expect(underBuilding(x, z)).toBe(false);
          points++;
        }
      }
    }
    expect(points).toBeGreaterThan(100);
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

describe("Section 46.4: walls in one piece", () => {
  const laid = layWalls(board.walls, groundAt);
  const lay = (i: number) => laid[i][0];

  it("every playable bank's wall is one line, with every course covering it with no gap longer than one block", () => {
    for (const i of playableBanks) {
      expect(board.walls[i]).toHaveLength(1);
      const l = lay(i);
      expect(l.length).toBeGreaterThan(10);
      for (let row = 0; row < WALL_ROWS; row++) expect(longestGap(l, row)).toBeLessThanOrEqual(WALL_BLOCK);
      // in fact none: each course runs end to end
      for (let row = 0; row < WALL_ROWS; row++) expect(longestGap(l, row)).toBeLessThan(1e-6);
    }
  });

  it("every stretch of every wall has its full height: all the courses, each a course above the one below", () => {
    for (const i of playableBanks) {
      const l = lay(i);
      const segs = new Set(l.blocks.map((b) => b.seg));
      for (const seg of segs) {
        const rows = new Set(l.blocks.filter((b) => b.seg === seg).map((b) => b.row));
        expect(rows.size).toBe(WALL_ROWS);
      }
      // no block sits below the ground at its own place
      for (const b of l.blocks.filter((b) => b.row === 0)) expect(b.y).toBeGreaterThanOrEqual(groundAt(b.x, b.z) - 1e-9);
    }
  });

  it("neighbouring walls join with no gap or step: a shared end point has one base for both", () => {
    let joins = 0;
    for (const a of playableBanks)
      for (const b of playableBanks) {
        if (a >= b) continue;
        const pa = board.walls[a][0];
        const pb = board.walls[b][0];
        const la = lay(a);
        const lb = lay(b);
        for (const [ka, qa] of [0, pa.length - 1].entries())
          for (const [kb, qb] of [0, pb.length - 1].entries()) {
            if (pa[qa][0] !== pb[qb][0] || pa[qa][1] !== pb[qb][1]) continue;
            expect(la.bases[ka === 0 ? 0 : pa.length - 1]).toBe(lb.bases[kb === 0 ? 0 : pb.length - 1]);
            joins++;
          }
      }
    expect(joins).toBeGreaterThanOrEqual(10);
  });

  it("the three walls in front of the Festa run on as one wall: each ends where the next begins", () => {
    const front = frontBanks(scene);
    expect(front).toEqual([798, 851, 903]);
    for (let k = 0; k + 1 < front.length; k++) {
      const a = board.walls[front[k]][0];
      const b = board.walls[front[k + 1]][0];
      const ends = (p: [number, number][]) => [p[0], p[p.length - 1]];
      expect(ends(a).some(([x, z]) => ends(b).some(([u, v]) => u === x && v === z))).toBe(true);
    }
  });
});
