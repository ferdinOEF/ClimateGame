import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { loadFestaDay, readScene } from "../../tools/festa/loadBoard";
import { KHAZAN_TILES } from "@core/festa/board";
import { MAX_ELEVATION_DEG, MIN_ELEVATION_DEG, TARGET_MARGIN, cameraLimits, cornerHits, cornersOnBoard, extremes, limitDistance, placeCamera } from "../../src/festa/cameraLimits";

/**
 * Section 44.2: the camera stays on the board (Section 46.2: around the smaller board on the Festa's side). At 1280x600, 1366x768, 1920x1080 and 2560x1440, at every limit (the
 * target at each corner of its region, the camera at its lowest and highest angle, turned across its whole range, zoomed
 * all the way out and all the way in), the four screen corners hit ground inside the board.
 */
const scene = readScene();
const { board } = loadFestaDay();
const pl = board.tiles.filter((t) => t.playable);
const playable = { x0: Math.min(...pl.map((t) => t.x)), x1: Math.max(...pl.map((t) => t.x)), z0: Math.min(...pl.map((t) => t.z)), z1: Math.max(...pl.map((t) => t.z)) };
const rect = { x0: 0, x1: scene.W * scene.PX, z0: 0, z1: scene.H * scene.PZ };
const GAME_DIR = new THREE.Vector3(-0.48, 0.72, 0.5).normalize();
const limits = cameraLimits(playable, Math.atan2(GAME_DIR.x, GAME_DIR.z), 1350);
const SIZES = [
  [1280, 600],
  [1366, 768],
  [1920, 1080],
  [2560, 1440]
] as const;

describe("Section 44.2: the camera stays on the board", () => {
  it("the target stays within the playable tiles plus a margin; the angle between 35 and 70 degrees", () => {
    expect(TARGET_MARGIN).toBe(80);
    expect(limits.region.x0).toBe(playable.x0 - 80);
    expect(limits.region.z1).toBe(playable.z1 + 80);
    expect(MIN_ELEVATION_DEG).toBe(35);
    expect(MAX_ELEVATION_DEG).toBe(70);
  });

  for (const [w, h] of SIZES) {
    it(`at ${w}x${h}, the four screen corners hit ground inside the board at every limit`, () => {
      const cam = new THREE.PerspectiveCamera(34, w / h, 2, 9000);
      let checked = 0;
      for (const d of [limits.minDistance, limits.maxDistance]) {
        for (const e of extremes(limits, d)) {
          const got = limitDistance(cam, e.target, e.distance, e.polar, e.azimuth, rect);
          expect(got).toBeGreaterThanOrEqual(limits.minDistance);
          expect(got).toBeLessThanOrEqual(d);
          expect(cornersOnBoard(cam, rect)).toBe(true);
          for (const hit of cornerHits(cam)) {
            expect(hit).not.toBeNull();
            expect(hit!.x).toBeGreaterThan(rect.x0);
            expect(hit!.x).toBeLessThan(rect.x1);
            expect(hit!.z).toBeGreaterThan(rect.z0);
            expect(hit!.z).toBeLessThan(rect.z1);
          }
          checked++;
        }
      }
      expect(checked).toBe(2 * 4 * 2 * 9);
    });

    it(`at ${w}x${h}, the game view's distance is inside the limit, so every playable tile stays on screen`, () => {
      const cam = new THREE.PerspectiveCamera(34, w / h, 2, 9000);
      const tx = (playable.x0 + playable.x1) / 2;
      const tz = (playable.z0 + playable.z1) / 2;
      const target = new THREE.Vector3(tx, 0, tz);
      // the game view's fit (scene.view("game")): the closest distance that shows every playable tile
      const v = new THREE.Vector3();
      let fit = 0;
      for (let d = 360; d <= 1350 && !fit; d += 15) {
        placeCamera(cam, target, d, Math.acos(GAME_DIR.y), Math.atan2(GAME_DIR.x, GAME_DIR.z));
        if (pl.every((p) => (v.set(p.x, 0, p.z).project(cam), Math.abs(v.x) < 0.78 && v.y > -0.62 && v.y < 0.72))) fit = d;
      }
      expect(fit).toBeGreaterThan(0);
      // Section 45.5: with the open field the fit may land within a metre of the board's edge (1280x600), where the
      // limit trims it; at the distance the limit allows, every playable tile is still on screen
      const got = limitDistance(cam, target, fit, Math.acos(GAME_DIR.y), Math.atan2(GAME_DIR.x, GAME_DIR.z), rect);
      expect(got).toBeLessThanOrEqual(fit);
      expect(got).toBeGreaterThanOrEqual(fit - 1);
      placeCamera(cam, target, got, Math.acos(GAME_DIR.y), Math.atan2(GAME_DIR.x, GAME_DIR.z));
      for (const p of pl) {
        v.set(p.x, 0, p.z).project(cam);
        expect(Math.abs(v.x)).toBeLessThan(1);
        expect(Math.abs(v.y)).toBeLessThan(1);
      }
      // Section 46.2: the stretch from the bridge north of the Festa to the five khazans, and the Festa ground, framed
      const bridge = scene.bridges![1];
      for (const [x, z] of [...scene.fest.tri, bridge.a, bridge.b, ...KHAZAN_TILES.map((i) => scene.tiles[i])]) {
        v.set(x as number, 0, z as number).project(cam);
        expect(Math.abs(v.x), `${x},${z}`).toBeLessThan(1);
        expect(Math.abs(v.y), `${x},${z}`).toBeLessThan(1);
      }
    });
  }
});
