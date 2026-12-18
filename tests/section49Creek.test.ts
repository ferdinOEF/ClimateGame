import { describe, expect, it } from "vitest";
import { newPanjimRun, PANJIM_POINTS_MODEL } from "../src/levels/panjimRun";
import { CREEK_CHOKED_M, creekBankTiles, creekSideHomes } from "../src/core/creek";
import { computeWater, HAZARD_MODEL, LANDFALL_ZONE } from "../src/core/hazardModel";
import { shelterOf, type ScheduledChallenge } from "../src/core/climate";
import { replayBuilds } from "../src/core/resiliencePoints";
import { creekHtml, tryNextTime } from "../src/ui/panjim/resultCards";
import type { ActionRun } from "../src/core/actionRun";
import type { AxialCoord } from "../src/core/hex";

/**
 * Section 49.2 (owner decision of 18 December 2026), a game rule: the creek side homes are taken by water coming up
 * St Inez creek from its mouth at Campal, in every storm; choked, the creek overflows into them; dredged, they stay dry.
 */

/** Tiles no storm reaches with nothing built, off the creek and its banks: a build there changes no storm. */
function awayTiles(run: ActionRun): AxialCoord[] {
  const reach = new Set<string>();
  for (const challenge of run.schedule) for (const key of run.exposureFor(challenge, true)?.exposure.keys() ?? []) reach.add(key);
  const creek = run.state.creek!.keys;
  const banks = creekBankTiles(run.state);
  return [...run.state.placed.values()].map((t) => t.coord).filter((c) => {
    const key = `${c.q},${c.r}`;
    return !reach.has(key) && !creek.has(key) && !banks.has(key);
  });
}

/** Plays the run building only away from the storms; dredges in `dredgeYear` when given. Stops once `until` has landed. */
function play(dredgeYear?: number, until?: ScheduledChallenge): ActionRun {
  const run = newPanjimRun({ objectives: false, points: true });
  const away = awayTiles(run);
  while (!run.finished && !(until && run.landed.has(until.id))) {
    if (run.year === dredgeYear) {
      expect(run.dredge().ok).toBe(true);
      continue;
    }
    const at = away.find((c) => run.state.buildableAt(c).length > 0)!;
    expect(run.build(at, run.state.buildableAt(at)[0].id).ok).toBe(true);
  }
  return run;
}

const zonesOf = (run: ActionRun): string[] => (run as unknown as { zones: { keys: (z: string) => string[] } }).zones.keys(LANDFALL_ZONE);
const waterIn = (run: ActionRun, challenge: ScheduledChallenge, clean: boolean) => {
  const state = run.state.clone();
  state.creek!.clean = clean;
  return computeWater(state, { kind: challenge.kind, strength: challenge.strength, landfall: run.landfallOf(challenge), sheltered: shelterOf(challenge), wind: challenge.wind, turn: challenge.turn - 1 }, { landfallZoneTiles: zonesOf(run) });
};

describe("Section 49.2: the creek side homes", () => {
  const run = newPanjimRun({ objectives: false, points: false });
  const side = creekSideHomes(run.state);

  it("are the eight homes on the creek's low banks, none of them beside a beach or the sea", () => {
    expect([...side].sort()).toEqual(["-1,21", "0,19", "0,20", "1,19", "2,16", "2,18", "2,19", "3,17"].sort());
    for (const key of side) {
      const tile = run.state.placed.get(key)!;
      expect(tile.elevationM!, key).toBeLessThanOrEqual(4);
    }
    // 3,13 stands beside Miramar beach's north end: on the beach's front line, so not a creek side home.
    expect(side).not.toContain("3,13");
    expect(run.state.elements.get("3,13")?.elementId).toBe("house");
  });

  it("take no wind and no surge from the beaches: dredged, they are dry in all three storms", () => {
    for (const challenge of run.schedule) {
      const field = waterIn(run, challenge, true);
      for (const key of side) {
        expect(field.wind.get(key) ?? 0, `${challenge.year} ${key} wind`).toBe(0);
        expect(field.surge.get(key) ?? 0, `${challenge.year} ${key} surge`).toBe(0);
        expect(field.depth.get(key) ?? 0, `${challenge.year} ${key}`).toBe(0);
      }
    }
  });

  it("choked, their only water is the creek's, the same whatever stands on the beaches", () => {
    for (const challenge of run.schedule) {
      const field = waterIn(run, challenge, false);
      expect(field.creek?.levelM).toBeCloseTo(field.creek!.atMouthM + CREEK_CHOKED_M, 6);
      for (const key of side) {
        expect(field.wind.get(key) ?? 0, key).toBe(0);
        expect(field.depth.get(key) ?? 0, key).toBe(field.creek!.banks.get(key) ?? 0);
      }
      // Pandanus and dunes along Miramar and Caranzalem change none of it.
      const state = run.state.clone();
      for (const tile of state.placed.values()) if (tile.terrainId === "beach" && tile.coord.r >= 15 && state.canBuild(tile.coord, "sandy_vegetation")) state.build(tile.coord, "sandy_vegetation", false);
      const defended = computeWater(state, { kind: challenge.kind, strength: challenge.strength, landfall: run.landfallOf(challenge), sheltered: shelterOf(challenge), wind: challenge.wind, turn: challenge.turn - 1 }, { landfallZoneTiles: zonesOf(run) });
      for (const key of side) expect(defended.depth.get(key) ?? 0, key).toBe(field.depth.get(key) ?? 0);
    }
  });

  it("a beach front home is the beach's: its water is the same, the creek choked or dredged", () => {
    for (const key of ["3,13", "-3,19"]) {
      for (const challenge of run.schedule) {
        const choked = waterIn(run, challenge, false);
        const clean = waterIn(run, challenge, true);
        expect(choked.depth.get(key) ?? 0, `${challenge.year} ${key}`).toBe(clean.depth.get(key) ?? 0);
        expect(choked.wind.get(key) ?? 0).toBe(clean.wind.get(key) ?? 0);
      }
    }
  });
});

describe("Section 49.2: choked, the creek takes its side homes in every storm; dredged, none", () => {
  it("one run never dredged and one dredged in 2026: the creek side homes lost in each storm", () => {
    const choked = play();
    const dredged = play(2026);
    const side = new Set(creekSideHomes(choked.state));
    const counts: string[] = [];
    for (const challenge of choked.schedule) {
      const lost = (run: ActionRun): number => run.outcomes.get(challenge.id)!.damagedHouses.filter((k) => side.has(k)).length;
      counts.push(`${challenge.year} ${lost(choked)}/${lost(dredged)}`);
      expect(lost(dredged), `${challenge.year}`).toBe(0);
    }
    // The 2030 cyclone takes half of them, the 2040 flood the other half: none is left standing for the 2050 storm
    // (which takes every one still standing: the next test).
    expect(counts).toEqual(["2030 4/0", "2040 4/0", "2050 0/0"]);
  });

  it("standing, every creek side home is taken by the 2040 flood and by the 2050 storm with the creek choked", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    const side = creekSideHomes(run.state);
    for (const challenge of run.schedule.slice(1)) {
      const field = waterIn(run, challenge, false);
      const lost = side.filter((k) => (field.depth.get(k) ?? 0) >= HAZARD_MODEL.houseLossDepthM);
      expect(lost.length, `${challenge.year}`).toBe(side.length);
    }
    const cyclone = waterIn(run, run.schedule[0], false);
    expect(side.filter((k) => (cyclone.depth.get(k) ?? 0) >= HAZARD_MODEL.houseLossDepthM).length).toBeGreaterThanOrEqual(side.length / 2);
  });
});

describe("Section 49.2: preview equals result, and the server agrees", () => {
  it("in each storm, the card's number is the homes the dredge takes out of that storm", () => {
    const base = play();
    for (const challenge of base.schedule) {
      // Up to the year before the storm, never dredged; then the card's preview against it, and the dredge.
      const run = newPanjimRun({ objectives: false, points: true });
      const away = awayTiles(run);
      while (run.yearsUntil(challenge) > 1) {
        const at = away.find((c) => run.state.buildableAt(c).length > 0)!;
        run.build(at, run.state.buildableAt(at)[0].id);
      }
      expect(run.nextCreekStorm()?.id).toBe(challenge.id);
      const before = new Set(run.homesAtRiskKeys(challenge));
      const change = run.dredgeChange(challenge)!;
      expect(change).not.toBeNull();
      // The dredge is the storm's own year: the storm lands as the year ends, and takes exactly the homes at risk
      // less the ones the card said it keeps dry (and any it added).
      run.dredge();
      expect(run.landed.has(challenge.id)).toBe(true);
      const lost = new Set(run.outcomes.get(challenge.id)!.damagedHouses);
      const expected = new Set([...before].filter((k) => !change.saved.includes(k)).concat(change.added));
      expect([...lost].sort(), `${challenge.year}`).toEqual([...expected].sort());
      if (challenge === base.schedule[0]) expect(change.saved.length).toBe(4);
    }
  });

  it("the result card's creek rows come after every storm", () => {
    const choked = play();
    const dredged = play(2026);
    for (const challenge of choked.schedule) {
      const c = choked.creekEffects.get(challenge.id);
      const d = dredged.creekEffects.get(challenge.id);
      expect(c, `${challenge.year}`).toBeDefined();
      expect(d, `${challenge.year}`).toBeDefined();
      expect(c!.clean).toBe(false);
      expect(d!.clean).toBe(true);
    }
    expect(choked.creekEffects.get(choked.schedule[0].id)!.homes).toBe(4);
    expect(dredged.creekEffects.get(dredged.schedule[0].id)!.homes).toBe(4);
    expect(creekHtml({ clean: true, homes: 4 })).toContain("Your clean creek carried the water away: 4 homes");
    expect(creekHtml({ clean: false, homes: 4 })).toContain("St Inez creek was choked: 4 homes flooded");
    expect(creekHtml({ clean: false, homes: 4 })).toContain("Dredge and clean St Inez creek before the next storm");
  });

  it("the server's replay agrees with the run, a dredge before the cyclone and none", () => {
    for (const dredgeYear of [2026, undefined]) {
      const run = play(dredgeYear);
      const replay = replayBuilds(run.buildLog, PANJIM_POINTS_MODEL);
      expect(replay.error).toBeNull();
      expect(replay.run.state.creek!.clean).toBe(dredgeYear !== undefined);
      for (const challenge of run.schedule) expect(replay.run.outcomes.get(challenge.id)!.damagedHouses).toEqual(run.outcomes.get(challenge.id)!.damagedHouses);
    }
  });
});

describe("Section 49.2: Try this next time", () => {
  it("names the dredge before the next storm while the creek was choked", () => {
    const result = { homesSaved: 3, homesTotal: 7, windLost: 0 } as Parameters<typeof tryNextTime>[0];
    expect(tryNextTime(result, { clean: false, homes: 4 })).toBe("Dredge and clean St Inez creek before the next storm.");
  });
});
