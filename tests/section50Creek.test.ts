import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { CreekVisual, CREEK_OUTLINE } from "../src/render/creekVisual";
import { FAMILY_COLORS } from "../src/render/buildableOverlay";
import { axialToWorld } from "../src/core/hex";
import panaji from "../src/data/maps/panaji.json";

const read = (p: string): string => fs.readFileSync(p, "utf8");
const tiles = (panaji as unknown as { creek: { tiles: [number, number][] } }).creek.tiles.map(([q, r]) => ({ q, r }));

/** Section 50.1 (owner decision of 18 December 2026): St Inez creek is one element. */
describe("Section 50.1: St Inez creek as one element", () => {
  const creek = new CreekVisual(tiles, { bankY: 0.55 });

  it("its click area is the channel: every bed tile's middle and the water between them, and not the land a tile away", () => {
    for (const t of tiles) {
      const p = axialToWorld(t, 1);
      expect(creek.contains(p.x, p.z)).toBe(true);
    }
    for (let i = 1; i < tiles.length; i++) {
      const a = axialToWorld(tiles[i - 1], 1);
      const b = axialToWorld(tiles[i], 1);
      expect(creek.contains((a.x + b.x) / 2, (a.z + b.z) / 2)).toBe(true);
    }
    // Out past the mouth tile's edge is the Mandovi (the reviewer's 50.4 finding): no click opens the creek there.
    const [m0, m1] = [axialToWorld(tiles[0], 1), axialToWorld(tiles[1], 1)];
    const len = Math.hypot(m0.x - m1.x, m0.z - m1.z);
    for (const d of [1.0, 1.2, 1.5]) expect(creek.contains(m0.x + ((m0.x - m1.x) / len) * d, m0.z + ((m0.z - m1.z) / len) * d)).toBe(false);
    // Two tiles east of every bed tile is land, outside the channel.
    for (const t of tiles) {
      const p = axialToWorld({ q: t.q + 2, r: t.r }, 1);
      expect(creek.contains(p.x, p.z)).toBe(false);
    }
  });

  it("the water is one mesh at the banks' level, not a hex a tile", () => {
    const water = creek.group.children.filter((o) => (o as { isMesh?: boolean }).isMesh && !(o as { isInstancedMesh?: boolean }).isInstancedMesh);
    // The wet bank, the water and the outline (the machines are groups).
    expect(water.length).toBe(3);
    expect(creek.waterY).toBeGreaterThan(0.55);
    expect(read("src/render/creekVisual.ts")).not.toContain("new THREE.CircleGeometry(HEX_RADIUS * 1.003");
  });

  it("one outline in option C's creek colour, brighter while hovered, gone when hidden", () => {
    expect(CREEK_OUTLINE).toBe(FAMILY_COLORS.sky);
    expect(CREEK_OUTLINE).toBe("#8fd3ff");
    creek.setOutlineVisible(true);
    creek.setHovered(false);
    creek.tick(0);
    const calm = creek.outlineState.opacity;
    creek.setHovered(true);
    creek.tick(0);
    expect(creek.outlineState.opacity).toBeGreaterThan(calm);
    creek.setOutlineVisible(false);
    expect(creek.outlineState.visible).toBe(false);
  });

  it("the session: the bed tiles drawn as ground, no per tile rim or pulse on the creek, clicks and hover through the channel", () => {
    const session = read("src/app/gameSession.ts");
    expect(session).toContain("terrain.setChannelTiles(state.creek!.keys)");
    expect(session).toContain("for (const key of state.creek.keys) families.delete(key);");
    expect(session).toContain("creekVisual?.setPulse(");
    expect(session).toContain("const creekTile = monumentHit ? null : creekOpenAt(raycaster);");
    expect(session).toContain("creekVisual.setOutlineVisible(!creekPlaying && !!panjim?.run.canDredge()");
    expect(read("src/render/terrainMeshManager.ts")).toContain("if (this.channelTiles.has(`${inst.coord.q},${inst.coord.r}`)) return this.height(\"land\");");
  });
});
