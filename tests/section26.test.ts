import { describe, expect, it } from "vitest";
import { awayOrder, BOT_LEVEL, newRun } from "../tools/panjimBots/bots";
import { ageBroken, computeWater, crackedNote, defenceMetres, isCracked, waterBoard } from "../src/core/hazardModel";
import { ELEMENT_BY_ID } from "../src/core/elements";
import { axialKey, neighbors } from "../src/core/hex";
import { resolveChallenge } from "../src/core/zones";
import type { ActionRun, RunEvent } from "../src/core/actionRun";

/**
 * Section 26.1 (owner decisions, game rules): engineered defences age. A breakwater breaks at 10 years, storm or
 * none; a seawall or small dam cracks at 10 years and breaks in the next storm of its kind (still in its second
 * storm of that kind before then). Played through the game's own run on Panaji.
 */
const probe = newRun("s26-probe", BOT_LEVEL);
const [cyclone, flood, compound] = probe.schedule;
const near = new Set<string>();
for (const c of probe.schedule) {
  for (const k of probe.exposureFor(c, true)?.exposure.keys() ?? []) {
    const [q, r] = k.split(",").map(Number);
    near.add(k);
    for (const n of neighbors({ q, r })) for (const m of neighbors(n)) near.add(axialKey(m));
  }
}

/**
 * The year's build where it changes nothing a storm does: far from every storm while such a tile is free, then (Section
 * 50.2: the south shore that held those takes no build) the bots' away order, never a tile the tests below use.
 */
const away = awayOrder(probe);
let tested: Set<string> | null = null;
/** The tiles the tests below build their defences on (`first`) and two rings round each, kept free of spare builds. */
function testTiles(): Set<string> {
  if (tested) return tested;
  const ex = (c: typeof cyclone) => probe.exposureFor(c, true)!.exposure;
  const beach = (k: string) => probe.state.placed.get(k)!.terrainId === "beach";
  tested = new Set(
    [
      first("breakwater", (k) => near.has(k)),
      first("breakwater", (k) => ex(cyclone).has(k)),
      first("seawall", (k) => ex(compound).has(k) && beach(k)),
      first("seawall", beach),
      first("seawall", (k) => ex(compound).has(k)),
      first("breakwater", (k) => ex(compound).has(k))
    ].filter(Boolean).flatMap((c) => [c, ...neighbors(c), ...neighbors(c).flatMap((n) => neighbors(n))].map(axialKey))
  );
  return tested;
}
/** A free tile for a spare build, or null. */
function spareTile(run: ActionRun): { q: number; r: number } | null {
  for (const tile of run.state.placed.values()) {
    if (!near.has(axialKey(tile.coord)) && run.state.buildableAt(tile.coord).length > 0) return tile.coord;
  }
  for (const coord of away) {
    if (!testTiles().has(axialKey(coord)) && run.state.buildableAt(coord).length > 0) return coord;
  }
  return null;
}
/** The spare builds made so far, per run, so one can be taken down again. */
const spares = new WeakMap<ActionRun, string[]>();
function spend(run: ActionRun): RunEvent[] {
  const coord = spareTile(run);
  const made = spares.get(run) ?? [];
  spares.set(run, made);
  if (coord) {
    const outcome = run.build(coord, run.state.buildableAt(coord)[0].id);
    if (outcome.ok) {
      made.push(axialKey(coord));
      return outcome.events;
    }
  }
  // Section 51.2: with the north bank's shore out of play the board has fewer places where a build changes nothing than
  // years, so the year's action takes the last spare build down again (the board goes back to one already harmless).
  const last = [...made].reverse().find((key) => run.state.elements.has(key));
  if (last) {
    const [q, r] = last.split(",").map(Number);
    const down = run.demolish({ q, r });
    if (down.ok) return down.events;
  }
  throw new Error("nowhere to build");
}
/** Plays spare builds until `year` is the year about to be built in. */
function until(run: ActionRun, year: number): void {
  while (run.year < year && !run.finished) spend(run);
}
const first = (id: string, filter: (key: string) => boolean = () => true) =>
  [...probe.state.placed.values()].find((t) => probe.state.canBuild(t.coord, id) && filter(axialKey(t.coord)))!.coord;

describe("engineered defences age (Section 26.1)", () => {
  it("has the owner's ages in the data", () => {
    expect(ELEMENT_BY_ID.get("breakwater")!.breaksAtAge).toBe(10);
    expect(ELEMENT_BY_ID.get("seawall")!.cracksAtAge).toBe(10);
    expect(ELEMENT_BY_ID.get("small_dam")!.cracksAtAge).toBe(10);
    // The breakwater no longer has a storm count.
    expect(ELEMENT_BY_ID.get("breakwater")!.survivesStorms).toBeUndefined();
  });

  it("a breakwater breaks when it is 10 years old, with no storm: built 2027, broken in 2037", () => {
    const run = newRun("s26-breakwater", BOT_LEVEL);
    until(run, 2027);
    // A tile near the storms, where the spare builds never go.
    const coord = first("breakwater", (k) => near.has(k));
    expect(run.build(coord, "breakwater").ok).toBe(true);
    const key = axialKey(coord);
    until(run, 2036);
    expect(run.state.elements.get(key)!.broken ?? false).toBe(false);
    // The year 2036's build ends it; 2037 begins with the breakwater broken.
    const events = run.build(firstFree(run), firstFreeId(run)).events;
    expect(run.year).toBe(2037);
    expect(run.state.elements.get(key)!.broken).toBe(true);
    expect(events).toContainEqual({ type: "aged", key, elementId: "breakwater" });
    expect(defenceMetres(run.state, key, "cyclone")).toBe(0);
    // Its tile takes a new build, which replaces it.
    expect(run.state.buildableAt(coord).map((d) => d.id)).toContain("breakwater");
  });

  it("a breakwater 10 years old by a storm protects nothing in it, in the preview too", () => {
    const def = ELEMENT_BY_ID.get("breakwater")!;
    expect(ageBroken(def, { builtOnTurn: 0 }, 9)).toBe(false);
    expect(ageBroken(def, { builtOnTurn: 0 }, 10)).toBe(true);
    const s = probe.state.clone();
    const coord = first("breakwater", (k) => probe.exposureFor(cyclone, true)!.exposure.has(k));
    s.elements.set(axialKey(coord), { elementId: "breakwater", builtOnTurn: 0, degradeAmount: 0, floodBufferFilled: 0 });
    const storm = { kind: compound.kind, strength: compound.strength, landfall: probe.landfallOf(compound) };
    expect(computeWater(s, { ...storm, turn: 9 }).aged).toEqual([]);
    expect(computeWater(s, { ...storm, turn: 10 }).aged).toEqual([axialKey(coord)]);
  });

  it("a seawall cracked at 10 years breaks in its first cyclone: built 2036, cracked from 2046, broken in the 2050 storm", () => {
    const run = newRun("s26-wall", BOT_LEVEL);
    until(run, 2036);
    const coord = first("seawall", (k) => probe.exposureFor(compound, true)!.exposure.has(k) && probe.state.placed.get(k)!.terrainId === "beach");
    expect(run.build(coord, "seawall").ok).toBe(true);
    const key = axialKey(coord);
    const def = ELEMENT_BY_ID.get("seawall")!;
    until(run, 2045);
    expect(isCracked(def, run.state.elements.get(key)!, run.state.turn)).toBe(false);
    until(run, 2046);
    expect(isCracked(def, run.state.elements.get(key)!, run.state.turn)).toBe(true);
    expect(run.state.elements.get(key)!.stormsSurvived ?? 0).toBe(0);
    while (!run.finished) spend(run);
    expect(run.state.elements.get(key)!.broken).toBe(true);
    expect(run.outcomes.get(compound.id)!.zones.flatMap((z) => z.failed)).toContain(key);
  });

  it("a seawall under 10 years old still breaks in its second cyclone", () => {
    const s = probe.state.clone();
    const coord = first("seawall", (k) => probe.state.placed.get(k)!.terrainId === "beach");
    const key = axialKey(coord);
    s.turn = 15;
    s.elements.set(key, { elementId: "seawall", builtOnTurn: 10, degradeAmount: 0, floodBufferFilled: 0, stormsSurvived: 1 });
    expect(isCracked(ELEMENT_BY_ID.get("seawall")!, s.elements.get(key)!, s.turn)).toBe(false);
    const outcome = resolveChallenge(s, probe.zones!, "cyclone", probe.intensityOf(cyclone), probe.climate!.intensityPerStrength, undefined, undefined, undefined, undefined, probe.landfallOf(cyclone));
    expect(outcome.zones.flatMap((z) => z.failed)).toContain(key);
    expect(s.elements.get(key)!.broken).toBe(true);
    // And one that has faced none comes through.
    const t = probe.state.clone();
    t.turn = 15;
    t.elements.set(key, { elementId: "seawall", builtOnTurn: 10, degradeAmount: 0, floodBufferFilled: 0 });
    resolveChallenge(t, probe.zones!, "cyclone", probe.intensityOf(cyclone), probe.climate!.intensityPerStrength, undefined, undefined, undefined, undefined, probe.landfallOf(cyclone));
    expect(t.elements.get(key)!.broken ?? false).toBe(false);
    expect(t.elements.get(key)!.stormsSurvived).toBe(1);
  });

  it("a small dam cracked at 10 years breaks in its first flood: built 2030, broken in the 2040 flood", () => {
    const run = newRun("s26-dam", BOT_LEVEL);
    until(run, 2030);
    const river = [...waterBoard(run.state).riverIndex.keys()].map((k) => ({ q: Number(k.split(",")[0]), r: Number(k.split(",")[1]) })).find((c) => run.state.canBuild(c, "small_dam"))!;
    expect(run.build(river, "small_dam").ok).toBe(true);
    const key = axialKey(river);
    expect(run.landed.has(cyclone.id)).toBe(true);
    // The 2030 cyclone brought no flood: it does not count.
    expect(run.state.elements.get(key)!.stormsSurvived ?? 0).toBe(0);
    while (!run.landed.has(flood.id)) spend(run);
    expect(run.state.elements.get(key)!.broken).toBe(true);
  });

  it("a small dam under 10 years old still breaks in its second flood", () => {
    const s = probe.state.clone();
    const key = [...waterBoard(s).riverIndex.keys()].find((k) => {
      const [q, r] = k.split(",").map(Number);
      return s.canBuild({ q, r }, "small_dam");
    })!;
    s.turn = 15;
    s.elements.set(key, { elementId: "small_dam", builtOnTurn: 10, degradeAmount: 0, floodBufferFilled: 0, stormsSurvived: 1 });
    const outcome = resolveChallenge(s, probe.zones!, "flood", probe.intensityOf(flood), probe.climate!.intensityPerStrength);
    expect(outcome.zones.flatMap((z) => z.failed)).toContain(key);
  });

  it("previews the 2050 storm with a cracked seawall and an aged breakwater exactly as it resolves", () => {
    const run = newRun("s26-preview", BOT_LEVEL);
    const reach = new Set(probe.exposureFor(compound, true)!.exposure.keys());
    until(run, 2036);
    const wall = first("seawall", (k) => reach.has(k));
    expect(run.build(wall, "seawall").ok).toBe(true);
    until(run, 2040);
    const bw = [...run.state.placed.values()].find((t) => reach.has(axialKey(t.coord)) && run.state.canBuild(t.coord, "breakwater"))!.coord;
    expect(run.build(bw, "breakwater").ok).toBe(true);
    until(run, 2050);
    // The 2050 build is the last: the preview (homes at risk, readiness) sees the wall cracked and the breakwater
    // 10 years old when the storm comes, as the resolver does.
    expect(isCracked(ELEMENT_BY_ID.get("seawall")!, run.state.elements.get(axialKey(wall))!, compound.turn - 1)).toBe(true);
    const atRisk = run.homesAtRisk(compound);
    const ready = run.readinessFor(compound)!.outcome;
    spend(run);
    const o = run.outcomes.get(compound.id)!;
    expect(atRisk).toBe(o.housesTotal - o.housesSaved);
    expect(ready.housesSaved).toBe(o.housesSaved);
    expect(run.state.elements.get(axialKey(wall))!.broken).toBe(true);
    expect(run.state.elements.get(axialKey(bw))!.broken).toBe(true);
  });

  it("does not break a breakwater with age after the run is over", () => {
    const run = newRun("s26-after", BOT_LEVEL);
    until(run, 2041);
    const coord = first("breakwater", (k) => near.has(k));
    expect(run.build(coord, "breakwater").ok).toBe(true);
    // Section 34b.9: the open sea now offers the breakwater first (no seawall there), so the years passed on
    // free tiles build breakwaters that do age by 2050; only this one, built in 2041, must not.
    const aged: string[] = [];
    while (!run.finished) for (const e of spend(run)) if (e.type === "aged") aged.push(e.key);
    expect(aged).not.toContain(axialKey(coord));
    expect(run.state.elements.get(axialKey(coord))!.broken ?? false).toBe(false);
  });

  it("breaks an over-age breakwater from a save made before Section 26 when it is restored", () => {
    const run = newRun("s26-restore", BOT_LEVEL);
    until(run, 2027);
    const coord = first("breakwater", (k) => near.has(k));
    expect(run.build(coord, "breakwater").ok).toBe(true);
    until(run, 2040);
    const snap = run.snapshot();
    // The old rules left it standing.
    const entry = snap.elements.find(([k]) => k === axialKey(coord))!;
    delete entry[1].broken;
    run.restore(snap);
    expect(run.state.elements.get(axialKey(coord))!.broken).toBe(true);
  });

  it("puts the cracked note on the tile's card, as a game rule", async () => {
    const source = (await import("node:fs")).readFileSync("src/app/gameSession.ts", "utf8");
    expect(source).toContain("`${crackedNote(def)}. In this game a seawall or small dam cracks at 10 years old.`");
  });

  it("says the cracked note in the game's words", () => {
    expect(crackedNote(ELEMENT_BY_ID.get("seawall")!)).toBe("Cracked: breaks in the next cyclone");
    expect(crackedNote(ELEMENT_BY_ID.get("small_dam")!)).toBe("Cracked: breaks in the next flood");
  });
});

/** A free tile far from the storms, and what fits on it. */
function firstFree(run: ActionRun): { q: number; r: number } {
  return spareTile(run)!;
}
function firstFreeId(run: ActionRun): string {
  return run.state.buildableAt(firstFree(run))[0].id;
}

describe("biodiversity at the end of 2050 (Section 26.2)", () => {
  it("gives the 2050 storm its own, higher three star rise, measured at the end of the year; 2030 and 2040 keep +6", () => {
    const stars = probe.houseStars!;
    expect(probe.houseStarsFor(cyclone)!.bioThree).toBe(6);
    expect(probe.houseStarsFor(flood)!.bioThree).toBe(6);
    expect(probe.houseStarsFor(compound)!.bioThree).toBeGreaterThan(6);
    expect(probe.houseStarsFor(compound)!.bioAtEnd).toBe(true);
    expect(probe.houseStarsFor(cyclone)!.bioAtEnd).toBe(false);
    expect(stars.bioThree).toBe(6);
  });

  it("judges the 2050 storm's stars by the biodiversity after the last build and the storm", () => {
    const run = newRun("s26-end", BOT_LEVEL);
    while (!run.finished) spend(run);
    const o = run.outcomes.get(compound.id)!;
    expect(o.biodiversityChange).toBe(run.state.biodiversity - run.houseStars!.bioStart!);
  });

  it("says the 2050 rise in How to play", async () => {
    const { panjimHelpHtml, starRule } = await import("../src/ui/panjim/panjimHelp");
    const rule = starRule(probe.houseStars!, probe.schedule);
    expect(rule).toContain(`(up ${compound.bioThree} by the end of 2050)`);
    expect(panjimHelpHtml({ startYear: 2026, endYear: 2050, storms: probe.schedule, houseStars: probe.houseStars })).toContain(rule.replace(/^A/, "a"));
  });
});

describe("a stronger wind, so pandanus matters (Section 26.3)", () => {
  it("raises the wind of the 2030 cyclone and the 2050 storm only (the Tutorial's cyclone keeps the model's)", async () => {
    const { LEVEL_BY_ID } = await import("../src/levels/levels");
    const { HAZARD_MODEL } = await import("../src/core/hazardModel");
    expect(cyclone.wind!.perStrengthM!).toBeGreaterThan(HAZARD_MODEL.wind!.perStrengthM);
    expect(compound.wind!.perStrengthM!).toBeGreaterThan(HAZARD_MODEL.wind!.perStrengthM);
    expect(flood.wind).toBeUndefined();
    const tutorial = LEVEL_BY_ID.get("l00-tutorial")!;
    for (const c of tutorial.climate!.challenges) expect(c.wind, c.id).toBeUndefined();
  });

  // Section 41.3 (owner decisions of 10 November 2026): the first cyclone is 1.15 and the 2050 storm's wind share 0.9,
  // and the four homes on Campal's water edge are gone, so no home takes more wind than pandanus can shelter. On the
  // opening board the water takes every home the wind would, so none falls to the wind alone until the water is held.
  it("the wind is enough on its own to take homes in the 2030 cyclone and the 2050 storm, and pandanus within 2 tiles brings every one of them under the line", async () => {
    const { floodsHouse, LANDFALL_ZONE } = await import("../src/core/hazardModel");
    const { shelterOf } = await import("../src/core/climate");
    const lz = probe.zones!.keys(LANDFALL_ZONE);
    for (const c of [cyclone, compound]) {
      const storm = { kind: c.kind, strength: c.strength, landfall: probe.landfallOf(c), sheltered: shelterOf(c), wind: c.wind, turn: c.turn - 1 };
      // The homes the wind takes whatever holds the water back: its damage alone is over the house loss line.
      const windTakes = (s: typeof probe.state): string[] => {
        const f = computeWater(s, storm, { landfallZoneTiles: lz });
        return [...s.elements].filter(([k, i]) => i.elementId === "house" && !s.isScenery(k) && floodsHouse(f.wind.get(k) ?? 0)).map(([k]) => k);
      };
      const taken = windTakes(probe.state);
      expect(taken.length, c.id).toBeGreaterThanOrEqual(2);
      const s = probe.state.clone();
      for (const key of taken) {
        const [q, r] = key.split(",").map(Number);
        for (const n of neighbors({ q, r })) for (const m of [n, ...neighbors(n)]) if (s.canBuild(m, "sandy_vegetation")) s.build(m, "sandy_vegetation", false);
      }
      expect(windTakes(s), c.id).toEqual([]);
    }
  });

  it("says on the result card what the wind took, with the pandanus rule", async () => {
    const { windHtml } = await import("../src/ui/panjim/resultCards");
    expect(windHtml(0)).toBe("");
    expect(windHtml(3)).toContain("The wind alone took 3 of the homes lost.");
    expect(windHtml(1)).toContain("The wind alone took one of the homes lost.");
    expect(windHtml(2)).toContain("In this game pandanus shields the homes within 2 tiles of it.");
  });
});
