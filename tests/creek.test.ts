import { describe, expect, it } from "vitest";
import { newPanjimRun, PANJIM_POINTS_MODEL } from "../src/levels/panjimRun";
import { creekSideHomes, CREEK_CHOKED_M, DREDGE } from "../src/core/creek";
import { replayBuilds } from "../src/core/resiliencePoints";
import { buildFamilyAt } from "../src/core/buildableTiles";
import { mapById } from "../src/levels/levelMap";
import type { ActionRun } from "../src/core/actionRun";
import type { AxialCoord } from "../src/core/hex";
import { DREDGE_ROW_LABEL } from "../src/core/phaseObjectives";
import { prepProgress } from "../src/core/prep";
import { creekHtml } from "../src/ui/panjim/resultCards";

/**
 * Section 48.4: St Inez creek and Dredge and clean (game rules, core/creek.ts). The creek starts choked; in the 2040
 * flood it overflows into the creek side homes; Dredge and clean, once a game, for a year, keeps them dry; the preview
 * is the result; the server's replay agrees; nothing is built on the creek.
 */

/** Tiles no storm reaches with nothing built: a build there changes no storm (the bots' "far" build). */
function awayTiles(run: ActionRun): AxialCoord[] {
  const reach = new Set<string>();
  for (const challenge of run.schedule) for (const key of run.exposureFor(challenge, true)?.exposure.keys() ?? []) reach.add(key);
  const creek = run.state.creek!.keys;
  return [...run.state.placed.values()].map((t) => t.coord).filter((c) => !reach.has(`${c.q},${c.r}`) && !creek.has(`${c.q},${c.r}`));
}

/** Plays the whole run building only away from the storms; dredges in `dredgeYear` when given. */
function play(dredgeYear?: number): ActionRun {
  const run = newPanjimRun({ objectives: false, points: true });
  const away = awayTiles(run);
  while (!run.finished) {
    if (run.year === dredgeYear) {
      expect(run.dredge().ok).toBe(true);
      continue;
    }
    const at = away.find((c) => run.state.buildableAt(c).length > 0)!;
    expect(at).toBeDefined();
    expect(run.build(at, run.state.buildableAt(at)[0].id).ok).toBe(true);
  }
  return run;
}

const flood = (run: ActionRun) => run.schedule.find((c) => c.kind === "flood")!;

describe("St Inez creek (Section 48.4)", () => {
  it("the map names the creek and its bed slopes from 0.5 m at the mouth to 2.5 m at the Taleigao end", () => {
    const map = mapById("panaji")!;
    expect(map.creek?.name).toBe("St Inez creek");
    const tiles = map.creek!.tiles.map(([q, r]) => map.tiles.find((t) => t.coord.q === q && t.coord.r === r)!);
    expect(tiles[0].elevationM).toBeCloseTo(0.5, 2);
    expect(tiles[tiles.length - 1].elevationM).toBeCloseTo(2.5, 2);
    for (let i = 1; i < tiles.length; i++) expect(tiles[i].elevationM!).toBeGreaterThan(tiles[i - 1].elevationM!);
  });

  it("starts choked; the numbers are game rules", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    expect(run.state.creek?.clean).toBe(false);
    expect(CREEK_CHOKED_M).toBeGreaterThan(0);
  });

  it("never dredged, the 2040 flood floods most creek side homes; dredged, none", () => {
    const choked = play();
    const clean = play(2027);
    // The creek side homes still standing when the flood comes (the 2030 cyclone may have taken some at the Taleigao end).
    const cyclone = choked.schedule.find((c) => c.kind === "cyclone")!;
    const ruined = new Set(choked.outcomes.get(cyclone.id)!.damagedHouses);
    const side = new Set(creekSideHomes(choked.state).filter((k) => !ruined.has(k)));
    expect(side.size).toBeGreaterThan(0);
    const lostChoked = choked.outcomes.get(flood(choked).id)!.damagedHouses.filter((k) => side.has(k)).length;
    const lostClean = clean.outcomes.get(flood(clean).id)!.damagedHouses.filter((k) => side.has(k)).length;
    expect(lostChoked).toBeGreaterThan(side.size / 2);
    expect(lostClean).toBe(0);
  });

  it("is one action, once a game, and costs a year", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    const year = run.year;
    expect(run.canDredge()).toBe(true);
    expect(run.dredge().ok).toBe(true);
    expect(run.year).toBe(year + 1);
    expect(run.state.creek!.clean).toBe(true);
    expect(run.canDredge()).toBe(false);
    expect(run.dredge().ok).toBe(false);
    expect(run.buildLog[run.buildLog.length - 1].element).toBe(DREDGE);
  });

  it("earns no living coast, veteran or biodiversity points", () => {
    const run = newPanjimRun({ objectives: false, points: true });
    const bio = run.state.biodiversity;
    run.dredge();
    expect(run.state.biodiversity).toBe(bio);
    expect(run.state.elements.size).toBe(newPanjimRun({ objectives: false, points: false }).state.elements.size);
  });

  it("nothing is built on a creek tile, and its tiles show sky until dredged", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    const creek = run.state.creek!;
    for (const key of creek.order) {
      const [q, r] = key.split(",").map(Number);
      expect(run.state.buildableAt({ q, r })).toEqual([]);
      expect(run.state.canBuild({ q, r }, "small_dam")).toBe(false);
      expect(buildFamilyAt(run.state, { q, r }, { keys: creek.keys, clean: false })).toBe("sky");
      expect(buildFamilyAt(run.state, { q, r }, { keys: creek.keys, clean: true })).toBe(null);
    }
  });

  it("the preview is the result: the homes it keeps dry are the homes the flood no longer takes", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    // Section 49.2: the next storm of any kind (the 2030 cyclone pushes its surge up the creek too).
    const storm = run.nextCreekStorm()!;
    expect(storm.kind).toBe("cyclone");
    const before = new Set(run.homesAtRiskKeys(storm));
    const change = run.dredgeChange(storm)!;
    expect(change.saved.length).toBeGreaterThan(0);
    run.dredge();
    const after = new Set(run.homesAtRiskKeys(storm));
    expect(change.saved.every((k) => before.has(k) && !after.has(k))).toBe(true);
    expect(before.size - after.size).toBe(change.saved.length - change.added.length);
    expect(run.dredgeChange(storm)).toBeNull();
  });

  it("the server's replay agrees with the run, dredge and all", () => {
    const run = play(2031);
    const replay = replayBuilds(run.buildLog, PANJIM_POINTS_MODEL);
    expect(replay.error).toBeNull();
    expect(replay.run.state.creek!.clean).toBe(true);
    for (const [id, outcome] of run.outcomes) expect(replay.run.outcomes.get(id)!.damagedHouses).toEqual(outcome.damagedHouses);
  });

  it("a snapshot keeps the creek's state", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    const snap = run.snapshot();
    run.dredge();
    const after = run.snapshot();
    expect(after.creekClean).toBe(true);
    run.restore(snap);
    expect(run.state.creek!.clean).toBe(false);
    run.restore(after);
    expect(run.state.creek!.clean).toBe(true);
  });

  it("the result card's creek line is the preview: the homes the card said it keeps dry are the homes the choked creek floods", () => {
    const run = newPanjimRun({ objectives: false, points: false });
    const away = awayTiles(run);
    const storm = flood(run);
    let said = -1;
    while (!run.landed.has(storm.id)) {
      // The last year before the flood: what the card would say now.
      if (run.yearsUntil(storm) <= 1 && said < 0) {
        const change = run.dredgeChange(storm)!;
        said = change.saved.length - change.added.length;
      }
      const at = away.find((c) => run.state.buildableAt(c).length > 0)!;
      run.build(at, run.state.buildableAt(at)[0].id);
    }
    const effect = run.creekEffects.get(storm.id)!;
    expect(effect.clean).toBe(false);
    expect(effect.homes).toBe(said);
    expect(effect.homes).toBeGreaterThan(0);
    expect(creekHtml(effect)).toContain(`St Inez creek was choked: ${effect.homes} homes flooded`);
    expect(creekHtml(effect)).toContain("Try this next time:");
    expect(creekHtml({ clean: true, homes: 3 })).toContain("Your clean creek carried the water away: 3 homes");
    expect(creekHtml({ clean: true, homes: 0 })).toBe("");
  });

  it("the 2040 flood's objective asks to dredge while the creek is choked, and the row ticks once it is clean", () => {
    const run = newPanjimRun({ objectives: true, points: false });
    const away = awayTiles(run);
    const storm = flood(run);
    while (run.nextChallenge()?.id !== storm.id) {
      const at = away.find((c) => run.state.buildableAt(c).length > 0)!;
      run.build(at, run.state.buildableAt(at)[0].id);
    }
    const row = run.prep.find((job) => job.elementId === "dredge");
    expect(row?.label).toBe(DREDGE_ROW_LABEL);
    expect(prepProgress(row!, run.state, run.zones!).done).toBe(false);
    run.dredge();
    expect(prepProgress(row!, run.state, run.zones!).done).toBe(true);
  });
});

describe("Section 48.7: with nothing built", () => {
  it("each storm's count is the board as it came with the player's defenses taken away, and never less than what it hit", () => {
    const run = newPanjimRun();
    const c1 = run.nextChallenge()!;
    const bare = run.nothingBuiltAtRisk(c1);
    expect(bare).toBe(run.homesAtRisk(c1));
    run.build({ q: -5, r: 21 }, "dune");
    expect(run.nothingBuiltAtRisk(c1)).toBe(bare);
    expect(run.homesAtRisk(c1)).toBeLessThan(bare);
  });
});
