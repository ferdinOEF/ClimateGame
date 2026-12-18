import { axialKey, type AxialCoord } from "./hex";
import { ELEMENT_BY_ID, NATURE_BASED } from "./elements";
import type { ElementInstance, GameState } from "./gameState";
import { buildSchedule, challengeStrength, shelterOf, yearsUntil, type ChallengeDef, type ClimateConfig, type ScheduledChallenge } from "./climate";
import { resolveChallenge, ZoneIndex, type ChallengeOutcome, type ComboBonus, type HouseRule, type ZoneDef } from "./zones";
import { computeCombos, newComboMembers, type ComboId, type ComboState } from "./combos";
import { computeExposure, HEAT_LEAD_YEARS, type Exposure } from "./exposure";
import { ageBroken, isCracked, landfallSite, LANDFALL_ZONE, waterBoard, type WaterBoard } from "./hazardModel";
import { generatePrep, openingJobs, prepProgress, regionPlace, regionPlaces, rowsForBuild, type OpeningRegion, type PhaseArea, type PrepConfig, type PrepObjective } from "./prep";
import { generatePhaseObjective, type PhaseObjective } from "./phaseObjectives";
import { discTiles, localityTiles, nearestLocality, stretchTiles } from "./stretch";
import { forecastCone, type ForecastCone } from "./forecastCone";
import { resolveStorm, type StormArgs, type StormRecord } from "./stormRecord";
import type { HouseStars } from "./zones";
import { creekMouth, DREDGE } from "./creek";
import { endPoints, livingCoast, placesSaved, standingDefences, stormPoints, DEMOLISH, REPAIR, SKIP, type BuildEntry, type EndPoints, type PointsConfig, type StormPoints } from "./resiliencePoints";

/**
 * The Panjim 2050 run: 25 years of Panjim, one build a year (Section 8).
 *
 * Turn 1 is 2026 and turn 25 is 2050. One build (or repair, or demolition)
 * is one turn is one year: the moment it goes through, the year ends. A storm
 * whose year it is resolves straight after that build, still in its year,
 * before the next year begins: the cyclone after the 5th build (2030), the
 * flood after the 15th (2040), the two together after the 25th (2050). A
 * refused build does not move time. There is no other way to end a year,
 * except `skipYear` when nothing can be built anywhere (which the Panaji
 * board never reaches; tests/actionRun.test.ts). Nothing is random: the
 * calendar, the strengths and the cyclone's landfall are fixed in the
 * level's data.
 *
 * Coins and growth are off on Panaji in this version (the level's `economy`
 * and `growth` switches): building is free and a defence is at full strength
 * the moment it is built. The coin and growth code stays, behind those
 * switches, for a later version.
 *
 * Pure game logic, like the rest of core/: no DOM, no renderer. The session
 * turns the events this returns into the year ticking and the storms, and the
 * bots in tools/panjimBots play the very same class headless.
 */

/** How the yearly clock is configured for a level (levels.json `timeline`). */
export interface TimelineConfig {
  /** Turn 1. */
  startYear: number;
  /** The last turn's year (inclusive): the run ends when it does. */
  endYear: number;
}

/**
 * The level's economy switch and numbers. Off on Panaji (Section 5); the
 * numbers are kept for when coins return. With it on, income flows into a
 * coin jar each year and tapping the jar banks it.
 */
export interface EconomyConfig {
  enabled: boolean;
  incomeScale?: number;
  jarStart?: number;
}

/** One thing that happened. The session shows these in order. */
export type RunEvent =
  /** A new year began (`turn` is its turn number, 1-based). */
  | { type: "year"; turn: number }
  /** A storm's last two years began: the warning heat is up. */
  | { type: "warning"; challenge: ScheduledChallenge }
  /** A storm resolved at the end of its year, and how the city fared. */
  | { type: "challenge"; challenge: ScheduledChallenge; outcome: ChallengeOutcome | null }
  /** Tiles just joined a perfect-fit combo. `all` is every tile in that combo now. */
  | { type: "combo"; combo: ComboId; tiles: string[]; all: string[] }
  /** A Get ready job was finished (`reward` is 0 while coins are off). */
  | { type: "prep_complete"; objective: PrepObjective; reward: number }
  /** The Get ready jobs for the next storm were set. */
  | { type: "prep_new"; objectives: PrepObjective[] }
  /** Section 26.1: a defence broke with age (a breakwater at 10 years), storm or none. */
  | { type: "aged"; key: string; elementId: string }
  /** Section 30.11 bug 5: a seawall or dam turned 10 this year and is cracked (it breaks in the next storm of its kind). */
  | { type: "cracked"; key: string; elementId: string };

export interface ActionRunOptions {
  /** The level's climate: the three storms on their fixed calendar. */
  climate?: ClimateConfig;
  /** The map's challenge zones. Without them a challenge is reported but not resolved. */
  zones?: readonly ZoneDef[];
  /** Stars per storm by the share of houses saved (the level's houseStars). Without it, by protection. */
  houseStars?: HouseStars;
  /** How houses stand up to a storm, house by house (the level's `houses` block). */
  houseRule?: HouseRule;
  /** "Get ready" jobs for each coming storm (core/prep.ts). */
  prep?: PrepConfig;
  /** The level's economy. Absent or disabled: building is free and no coin moves. */
  economy?: EconomyConfig;
  /** The level's growth switch. Absent or disabled: everything is at full strength when built. */
  growth?: { enabled: boolean };
  /** The map's named places, for an opening objective's stretch of coast. */
  landmarks?: readonly { name: string; q: number; r: number }[];
  /** The map's locality labels, for an objective's area of named localities (Section 16.5). */
  localities?: readonly { name: string; q: number; r: number }[];
  /** False skips choosing each phase's objective with the model (the bots: objectives never change an outcome). Default true. */
  generateObjectives?: boolean;
  /** Section 35.1: count points as each storm resolves (Play Panjim). Absent: no points (the Tutorial). */
  points?: PointsConfig;
}

/** The readiness gauge: what the next storm would do to the board as it stands. */
export interface Readiness {
  challenge: ScheduledChallenge;
  strength: number;
  outcome: ChallengeOutcome;
  level: "red" | "amber" | "green";
}

/**
 * Everything needed to put a run back exactly where it was. Plain JSON, so it
 * doubles as the autosave.
 */
export interface RunSnapshot {
  version: 3;
  /** Years elapsed: 0 during turn 1. The game state's turn counter is the same number. */
  turn: number;
  coin: number;
  trust: number;
  resilience: number;
  elements: [string, ElementInstance][];
  jar: number;
  jarCollected: number;
  landed: string[];
  outcomes: [string, ChallengeOutcome][];
  /** The Get ready jobs at the time. */
  prep?: PrepObjective[];
  /** Each phase's area to protect as its forecast drew it (Section 9), by storm id. */
  areas?: [string, string[]][];
  /** The defences built in each phase, by the storm it led to (Section 9). */
  phaseBuilds?: [string, string[]][];
  /** Storms whose phase objective was complete when they landed (Section 12). */
  objectivesComplete?: string[];
  /** Section 48.4: whether the creek has been dredged and cleaned. A save without it: choked. */
  creekClean?: boolean;
}

/** Repairs cost this share of the element's build cost (coins on only). */
export const REPAIR_SHARE = 0.4;

export interface ActionOutcome {
  ok: boolean;
  events: RunEvent[];
  /** Why the action was refused, for the UI to say. */
  reason?: string;
  /**
   * Section 34b.4: a build of an objective row's defence in the place it names that took no home out of the storm's
   * risk, so it does not count: how the row names its place ("in Merces").
   */
  rowMiss?: string;
}

/** Why `skipYear` is refused: there is a build to make. */
export const SKIP_REFUSED = "There is still somewhere to build: build to end the year.";

type Place = { name: string; q: number; r: number };

/** The tiles of a storm's own objective (core/prep.ts `OpeningRegion`), or null if its places are not on the map. */
function regionTiles(state: GameState, region: OpeningRegion | undefined, landmarks: readonly Place[], localities: readonly Place[]): Set<string> | null {
  if (!region) return null;
  if ("localities" in region) {
    if (!region.localities.every((name) => localities.some((l) => l.name === name))) return null;
    return localityTiles(state.placed.values(), localities, region.localities);
  }
  const find = (name: string) => landmarks.find((l) => l.name === name);
  if ("around" in region) {
    const centre = find(region.around);
    return centre ? discTiles(state.placed.values(), centre, region.radius) : null;
  }
  const from = find(region.from);
  const to = find(region.to);
  return from && to ? stretchTiles(state.placed.values(), { from, to, inland: region.inland, seaward: region.seaward }) : null;
}

export class ActionRun {
  /** Turns in the run: 25 for 2026 to 2050. */
  readonly totalYears: number;
  readonly climate: ClimateConfig | null;
  /** The storm calendar, in order. */
  readonly schedule: ScheduledChallenge[];
  /** Ids of storms that have resolved. */
  readonly landed = new Set<string>();
  readonly zones: ZoneIndex | null;
  /** Outcome of each resolved storm, by id. */
  readonly outcomes = new Map<string, ChallengeOutcome>();
  /**
   * Each resolved storm recorded for showing (its water depth field and the
   * replay's comparisons; core/stormRecord.ts), by id. Not saved: it is only
   * needed while the storm plays and its Aftermath is open.
   */
  readonly stormRecords = new Map<string, StormRecord>();
  /** Perfect-fit combo bonuses the resolver adds to defence. */
  combos: ComboBonus = new Map();
  /** The board's perfect-fit combos, recomputed after every action and storm. */
  comboState: ComboState;
  readonly houseStars?: HouseStars;
  readonly houseRule?: HouseRule;
  readonly prepConfig?: PrepConfig;
  /** The Get ready jobs for the next storm, done or not. */
  prep: PrepObjective[] = [];
  /** The phase's model-chosen objective, with its picks (core/phaseObjectives.ts), when the level uses one. */
  objective: PhaseObjective | null = null;
  private readonly generateObjectives: boolean;
  private readonly landmarkList: readonly { name: string; q: number; r: number }[];
  /** The opening objective's stretch of coast (its tiles), when the level has one and its places are on the map. */
  readonly openingTiles: ReadonlySet<string> | null;
  /** Each storm's own area (the opening's and `prep.areas`), by storm id: its tiles, title and region. */
  private readonly ownAreas = new Map<string, { tiles: ReadonlySet<string>; title: string; region: OpeningRegion }>();
  private readonly localityList: readonly Place[];
  /**
   * The run as it stood when each storm's warning began (two years out), by
   * storm id: what "Replay from 2029" rewinds to.
   */
  readonly replaySnapshots = new Map<string, RunSnapshot>();
  /**
   * Section 28.1: the run as it stood when each storm's phase began (2026 for the first storm, the year after the
   * storm before it for the others), by storm id, with the phase's objective: what "Try this storm again" goes back
   * to. In memory only.
   */
  readonly phaseSnapshots = new Map<string, { snapshot: RunSnapshot; objective: PhaseObjective | null }>();
  /**
   * Each storm's area to protect as its forecast drew it at the start of its
   * phase (the houses it would take then): the result cards' places. By id.
   */
  readonly areas = new Map<string, string[]>();
  /** The defences the player built in each storm's phase, in order, by that storm's id: the result cards' rows. */
  readonly phaseBuilds = new Map<string, string[]>();
  /** Storms whose phase objective had every row done when they landed: result card 1's "Objective done" badge. */
  readonly objectivesComplete = new Set<string>();
  /** Every action and every new year counts one: Maya speaks at most once per moment. */
  moment = 0;
  /** Section 35.1: each resolved storm's points, by id (with its record: a retry drops them). Empty without `points`. */
  readonly stormPoints = new Map<string, StormPoints>();
  /** Section 35.1: the end of 2050's points (biodiversity and veterans), once the last storm resolved. */
  endPoints: EndPoints | null = null;
  /**
   * Section 35.1: every action that ended a year, as played (a retry drops the undone ones): what the server replays
   * to count the points itself (`replayBuilds`).
   */
  readonly buildLog: BuildEntry[] = [];
  private readonly pointsConfig: PointsConfig | null;
  /** The board's biodiversity at the start of the run. */
  private readonly bioStart: number;
  // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
  readonly economyEnabled: boolean;
  /** Coin waiting in the jar (coins on only). */
  jar: number;
  /** Everything ever banked from the jar. */
  jarCollected = 0;
  private readonly incomeScale: number;

  constructor(
    readonly state: GameState,
    readonly config: TimelineConfig,
    options: ActionRunOptions = {}
  ) {
    this.totalYears = config.endYear - config.startYear + 1;
    this.economyEnabled = options.economy?.enabled === true;
    // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
    state.economyEnabled = this.economyEnabled;
    // GROWTH_DISABLED_V1: growth and maturity reserved for a future version
    state.growthEnabled = options.growth?.enabled === true;
    // Income goes into the jar (coins on), never straight into Coin; a turn is a year.
    state.autoCollectIncome = false;
    state.maturityField = "matureTurns";
    this.incomeScale = options.economy?.incomeScale ?? 1;
    this.jar = this.economyEnabled ? (options.economy?.jarStart ?? 0) : 0;
    this.climate = options.climate ?? null;
    this.schedule = this.climate ? buildSchedule(this.climate, config.startYear, config.endYear) : [];
    this.zones = options.zones && options.zones.length > 0 ? new ZoneIndex(options.zones) : null;
    this.comboState = computeCombos(state);
    this.combos = this.comboState.bonus;
    // Section 25.2: stars compare the biodiversity as each storm comes with the board's at the start of the run.
    this.houseStars = options.houseStars ? { ...options.houseStars, bioStart: state.biodiversity } : undefined;
    this.houseRule = options.houseRule;
    this.prepConfig = options.prep;
    this.generateObjectives = options.generateObjectives ?? true;
    this.pointsConfig = options.points ?? null;
    this.bioStart = state.biodiversity;
    this.landmarkList = options.landmarks ?? [];
    this.localityList = options.localities ?? [];
    this.openingTiles = regionTiles(state, options.prep?.opening?.region, this.landmarkList, this.localityList);
    const opening = options.prep?.opening;
    if (opening && this.openingTiles) this.ownAreas.set(opening.challengeId, { tiles: this.openingTiles, title: opening.title, region: opening.region });
    for (const area of options.prep?.areas ?? ([] as PhaseArea[])) {
      const tiles = regionTiles(state, area.region, this.landmarkList, this.localityList);
      if (tiles) this.ownAreas.set(area.challengeId, { tiles, title: area.title, region: area.region });
    }
    this.refreshPrep();
    this.notePhaseStart();
    this.notePhaseSnapshot();
  }

  /** Section 28.1: at the start of a storm's phase, the run as it stands, for "Try this storm again". */
  private notePhaseSnapshot(): void {
    const next = this.nextChallenge();
    if (!next || this.phaseSnapshots.has(next.id) || this.turnNumber !== this.phaseStart(next)) return;
    this.phaseSnapshots.set(next.id, { snapshot: this.snapshot(), objective: this.objective ? (JSON.parse(JSON.stringify(this.objective)) as PhaseObjective) : null });
  }

  /**
   * Section 28.1 (owner decision): "Try this storm again". The run goes back to the start of `challengeId`'s phase,
   * exactly as it was then: the board, the builds, ruins, biodiversity, defence ages, cracks and broken defences,
   * homes lost and the earlier storms' results. Only that phase's builds (and anything after) are undone. False
   * when there is no such phase start (a storm not reached yet, or a level without storms).
   */
  retry(challengeId: string): boolean {
    const saved = this.phaseSnapshots.get(challengeId);
    if (!saved) return false;
    const at = saved.snapshot.turn;
    this.restore(saved.snapshot);
    this.objective = saved.objective ? (JSON.parse(JSON.stringify(saved.objective)) as PhaseObjective) : null;
    if (this.objective) this.prep = this.objective.rows;
    else if (saved.snapshot.prep) this.prep = JSON.parse(JSON.stringify(saved.snapshot.prep)) as PrepObjective[];
    for (const [id, later] of [...this.phaseSnapshots]) if (later.snapshot.turn > at) this.phaseSnapshots.delete(id);
    for (const id of [...this.stormRecords.keys()]) if (!this.landed.has(id)) this.stormRecords.delete(id);
    // Section 35.1: the undone storms' points and actions go with them; the storm counts once, as played again.
    for (const id of [...this.stormPoints.keys()]) if (!this.landed.has(id)) this.stormPoints.delete(id);
    this.endPoints = null;
    const firstUndone = this.config.startYear + at;
    while (this.buildLog.length > 0 && this.buildLog[this.buildLog.length - 1].year >= firstUndone) this.buildLog.pop();
    this.aheadCache = null;
    this.moment++;
    return true;
  }

  /** At the start of a storm's phase: its area to protect, as the forecast draws it now. */
  private notePhaseStart(): void {
    const next = this.nextChallenge();
    if (!next || this.areas.has(next.id) || this.turnNumber !== this.phaseStart(next)) return;
    this.areas.set(next.id, [...(this.exposureFor(next)?.housesAtRisk ?? [])]);
  }

  /** A build in the phase of the storm to come. */
  private noteBuild(elementId: string): void {
    const next = this.nextChallenge();
    if (!next) return;
    const list = this.phaseBuilds.get(next.id) ?? [];
    list.push(elementId);
    this.phaseBuilds.set(next.id, list);
  }

  /**
   * Sets the Get ready jobs for the next storm, from its exposure as the
   * board stands now. Called when the run starts and when a storm resolves;
   * jobs from the storm that passed are dropped.
   */
  /** The phase's own builds (5, 10, 10): set as its storm lands, the clock still reads the year before. */
  private budgetFor(challenge: ScheduledChallenge): number {
    return Math.min(this.buildsUntil(challenge), challenge.turn - this.phaseStart(challenge) + 1);
  }

  /** `challenge`'s objective chosen by the model on the board as it stands now (Section 12). */
  private objectiveFor(challenge: ScheduledChallenge, budget: number): PhaseObjective {
    const own = this.ownAreas.get(challenge.id);
    const landfallTiles = this.zones!.keys(LANDFALL_ZONE);
    return generatePhaseObjective({
      state: this.state,
      zones: this.zones!,
      challenge,
      storm: { kind: challenge.kind, strength: challenge.strength, landfall: this.landfallOf(challenge), sheltered: shelterOf(challenge), wind: challenge.wind, turn: challenge.turn - 1 },
      landfallZoneTiles: landfallTiles.length > 0 ? landfallTiles : undefined,
      area: this.exposureFor(challenge)?.housesAtRisk ?? [],
      budget,
      places: this.prepConfig!.places,
      localities: this.landmarkList,
      stretch: own
        ? {
            tiles: own.tiles,
            place: regionPlace(own.region),
            // A localities area names each row by its own locality ("in Merces").
            placeOf: "localities" in own.region ? this.localityPlace(own.region.localities) : undefined,
            title: own.title,
            pins: this.regionPins(own.region),
            // Its rows only from tiles inside it (Section 16.4 and 16.5).
            only: true
          }
        : null
    });
  }

  private aheadCache: { key: string; objective: PhaseObjective | null } | null = null;

  /**
   * Section 30.9: once this phase's objective is done, the storm after it ("Get ahead"): its objective chosen by
   * the model on the board as it stood when it was first asked for, with the builds left before the next storm as
   * its budget. Chosen once per storm (its baseline fixed, so the player's builds count on it); a rewind or a
   * restore chooses afresh. Null when there is no later storm or the level has no model objectives.
   */
  aheadObjective(): { challenge: ScheduledChallenge; objective: PhaseObjective } | null {
    const next = this.nextChallenge();
    if (!next || !this.zones || !this.prepConfig?.model || !this.generateObjectives) return null;
    const i = this.schedule.indexOf(next);
    const later = i >= 0 ? this.schedule[i + 1] : undefined;
    if (!later || this.landed.has(later.id)) return null;
    const key = `${next.id}|${later.id}`;
    if (this.aheadCache?.key !== key) {
      const budget = Math.max(0, this.buildsUntil(next) - 1);
      this.aheadCache = { key, objective: budget > 0 ? this.objectiveFor(later, budget) : null };
    }
    const objective = this.aheadCache.objective;
    return objective && objective.rows.length > 0 ? { challenge: later, objective } : null;
  }

  refreshPrep(): PrepObjective[] {
    const next = this.nextChallenge();
    if (!this.prepConfig || !next || !this.zones) {
      this.prep = [];
      return this.prep;
    }
    // Each phase's objective chosen by the hazard model (Section 12).
    if (this.prepConfig.model) {
      this.objective = null;
      this.prep = [];
      if (!this.generateObjectives) return this.prep;
      this.objective = this.objectiveFor(next, this.budgetFor(next));
      this.prep = this.objective.rows;
      return this.prep;
    }
    // The first storm's own objective, when the level has one (Section 6.3).
    const opening = this.prepConfig.opening;
    if (opening && opening.challengeId === next.id && this.openingTiles) {
      this.prep = openingJobs(opening, this.openingTiles, this.state, this.zones);
      return this.prep;
    }
    const exposure = this.exposureFor(next);
    this.prep = exposure ? generatePrep(next, exposure, this.state, this.zones, this.prepConfig) : [];
    return this.prep;
  }

  /** Where a region's pins go: its places, as landmarks (or as locality labels for a localities area). */
  private regionPins(region: OpeningRegion): Place[] {
    const from = "localities" in region ? this.localityList : this.landmarkList;
    return regionPlaces(region).flatMap((name) => from.filter((l) => l.name === name).slice(0, 1));
  }

  /** "in Merces": a tile's own locality among `names`, by the nearest locality label. */
  private localityPlace(names: readonly string[]): (key: string) => string {
    const wanted = this.localityList.filter((l) => names.includes(l.name));
    return (key) => {
      const [q, r] = key.split(",").map(Number);
      const own = nearestLocality({ q, r }, this.localityList);
      return `in ${own && names.includes(own.name) ? own.name : (nearestLocality({ q, r }, wanted)?.name ?? names[0])}`;
    };
  }

  /** The place a storm's own area is round ("around": Sharada Mandir School), as a tile key: where its cyclone's track ends. */
  private ownAreaEnd(challengeId: string): string | undefined {
    const region = this.ownAreas.get(challengeId)?.region;
    if (!region || !("around" in region)) return undefined;
    const place = this.landmarkList.find((l) => l.name === region.around);
    return place ? `${place.q},${place.r}` : undefined;
  }

  /** A storm's own area (the opening's, or one of `prep.areas`): its tiles and title. Null when it has none. */
  ownAreaFor(challengeId: string): { tiles: ReadonlySet<string>; title: string; region: OpeningRegion } | null {
    return this.ownAreas.get(challengeId) ?? null;
  }

  snapshot(): RunSnapshot {
    // Through JSON, so nothing in the snapshot shares an object with the live run.
    return JSON.parse(
      JSON.stringify({
        version: 3,
        turn: this.state.turn,
        coin: this.state.coin,
        trust: this.state.trust,
        resilience: this.state.resilience,
        elements: [...this.state.elements],
        jar: this.jar,
        jarCollected: this.jarCollected,
        landed: [...this.landed],
        outcomes: [...this.outcomes],
        prep: this.prep,
        areas: [...this.areas],
        phaseBuilds: [...this.phaseBuilds],
        objectivesComplete: [...this.objectivesComplete],
        ...(this.state.creek ? { creekClean: this.state.creek.clean } : {})
      } satisfies RunSnapshot)
    ) as RunSnapshot;
  }

  /** Section 26.1: marks every breakwater 10 years old or more broken; the events say which. */
  private breakAged(): RunEvent[] {
    const events: RunEvent[] = [];
    for (const [key, inst] of this.state.elements) {
      const def = ELEMENT_BY_ID.get(inst.elementId);
      if (!def || inst.broken || !ageBroken(def, inst, this.state.turn)) continue;
      inst.broken = true;
      events.push({ type: "aged", key, elementId: inst.elementId });
    }
    // Section 30.11 bug 5: a seawall or dam cracked with age this year (not last), storm or none.
    for (const [key, inst] of this.state.elements) {
      const def = ELEMENT_BY_ID.get(inst.elementId);
      if (!def || !isCracked(def, inst, this.state.turn) || isCracked(def, inst, this.state.turn - 1)) continue;
      events.push({ type: "cracked", key, elementId: inst.elementId });
    }
    return events;
  }

  /** Puts the run back to `snapshot`. Replay snapshots taken after it are dropped; those before it stay. */
  restore(snapshot: RunSnapshot): void {
    this.aheadCache = null;
    const copy = JSON.parse(JSON.stringify(snapshot)) as RunSnapshot;
    this.state.elements.clear();
    for (const [key, inst] of copy.elements) this.state.elements.set(key, inst);
    // A save from before Section 25.1 has no storm count on its seawalls and dams: count the storms of their kind
    // that came while they stood, so none gets a free extra storm.
    for (const inst of this.state.elements.values()) {
      const def = ELEMENT_BY_ID.get(inst.elementId);
      if (def?.survivesStorms === undefined || inst.stormsSurvived !== undefined || inst.broken) continue;
      const faced = this.schedule.filter(
        (c) => copy.landed.includes(c.id) && c.turn - 1 >= inst.builtOnTurn && def.targetsHazards?.some((h) => (c.kind === "compound" ? ["cyclone", "flood"] : [c.kind]).includes(h))
      ).length;
      if (faced > def.survivesStorms) inst.broken = true;
      else if (faced > 0) inst.stormsSurvived = faced;
    }
    this.state.turn = copy.turn;
    if (this.state.creek) this.state.creek.clean = copy.creekClean === true;
    // A save from before Section 26.1 can hold a breakwater past 10 years: it is broken now, as it would have been.
    if (copy.turn < this.totalYears) this.breakAged();
    this.state.coin = copy.coin;
    this.state.trust = copy.trust;
    this.state.resilience = copy.resilience;
    this.jar = copy.jar;
    this.jarCollected = copy.jarCollected;
    this.landed.clear();
    for (const id of copy.landed) this.landed.add(id);
    this.outcomes.clear();
    for (const [id, outcome] of copy.outcomes) this.outcomes.set(id, outcome);
    for (const [id, saved] of [...this.replaySnapshots]) if (saved.turn > copy.turn) this.replaySnapshots.delete(id);
    this.comboState = computeCombos(this.state);
    this.combos = this.comboState.bonus;
    // A save from before the model chose objectives (Section 12) holds template rows, and one from before Section 17.2
    // may ask for an engineered defence (a seawall, a small dam): choose afresh, so every row is nature-based.
    // And one from before Section 23.1 may name a tile the storm no longer reaches.
    const shelterOfJob = (job: { challengeId: string }): ReadonlySet<string> | undefined => {
      const challenge = this.schedule.find((c) => c.id === job.challengeId);
      return challenge ? shelterOf(challenge) : undefined;
    };
    const savedRowsFit =
      !!copy.prep &&
      (!this.prepConfig?.model || copy.prep.every((job) => job.elementId === "dredge" || job.templateId.startsWith("model:") && (NATURE_BASED as readonly string[]).includes(job.elementId))) &&
      copy.prep.every((job) => !(job.tiles ?? []).some((key) => shelterOfJob(job)?.has(key)));
    if (savedRowsFit) {
      // Section 34b.4: a copy, so the rows credited after a retry never write into the snapshot it came from.
      this.prep = JSON.parse(JSON.stringify(copy.prep)) as PrepObjective[];
      this.objective = null;
    } else this.refreshPrep();
    this.areas.clear();
    for (const [id, area] of copy.areas ?? []) {
      const shelter = shelterOfJob({ challengeId: id });
      this.areas.set(id, shelter ? area.filter((key) => !shelter.has(key)) : area);
    }
    this.phaseBuilds.clear();
    for (const [id, builds] of copy.phaseBuilds ?? []) this.phaseBuilds.set(id, builds);
    this.objectivesComplete.clear();
    for (const id of copy.objectivesComplete ?? []) this.objectivesComplete.add(id);
    this.notePhaseStart();
    this.moment++;
  }

  /** Era 1 runs to the first storm, era 2 to the second, era 3 to 2050. */
  get era(): number {
    return Math.min(3, this.landed.size + 1);
  }

  /**
   * After anything that changed the board: recompute the combos (reporting
   * tiles that just joined one) and mark any Get ready job that is now done.
   */
  private settle(): RunEvent[] {
    const events: RunEvent[] = [];
    const next = computeCombos(this.state);
    for (const joined of newComboMembers(this.comboState, next)) events.push({ type: "combo", ...joined });
    this.comboState = next;
    this.combos = next.bonus;
    if (this.zones) {
      for (const job of this.prep) {
        if (job.done) continue;
        const { current, target } = prepProgress(job, this.state, this.zones);
        if (current < target) continue;
        job.done = true;
        // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
        const reward = this.economyEnabled ? job.reward : 0;
        this.state.coin += reward;
        events.push({ type: "prep_complete", objective: job, reward });
      }
    }
    return events;
  }

  /**
   * The star lines a storm is judged by: the level's, with the storm's own three star biodiversity rise where it has
   * one, and measured at the end of its year where it says so (Section 26.2).
   */
  houseStarsFor(challenge: ChallengeDef): HouseStars | undefined {
    if (!this.houseStars) return undefined;
    return { ...this.houseStars, bioThree: challenge.bioThree ?? this.houseStars.bioThree, bioAtEnd: challenge.biodiversityAtEnd ?? false };
  }

  /** The intensity a storm lands at: its fixed strength in zone-defence points. */
  intensityOf(challenge: ScheduledChallenge): number {
    return this.climate ? challengeStrength(this.climate, challenge) * this.climate.intensityPerStrength : 0;
  }

  /** The readiness gauge for the next storm: it resolved against a copy of the board as it stands. */
  readiness(): Readiness | null {
    const challenge = this.nextChallenge();
    return challenge ? this.readinessFor(challenge) : null;
  }

  /** The same prediction for any storm still to come. */
  readinessFor(challenge: ScheduledChallenge): Readiness | null {
    if (!this.climate || !this.zones || this.landed.has(challenge.id)) return null;
    // Section 26.1: every defence as old as it will be when the storm comes.
    const board = this.state.clone();
    board.turn = challenge.turn - 1;
    const outcome = resolveChallenge(
      board,
      this.zones,
      challenge.kind,
      this.intensityOf(challenge),
      this.climate.intensityPerStrength,
      this.combos,
      this.houseStarsFor(challenge),
      this.houseRule,
      undefined,
      this.landfallOf(challenge),
      shelterOf(challenge),
      challenge.wind
    );
    return { challenge, strength: challenge.strength, outcome, level: outcome.stars === 3 ? "green" : outcome.stars === 2 ? "amber" : "red" };
  }

  /**
   * What `challenge` would do to each tile if it came on the board as it
   * stands now (core/exposure.ts): the warning heat's source and Get ready's.
   * `withoutDefences` gives the same storm against a board with every
   * defence against it removed, which is what the green shields compare to.
   */
  /**
   * The homes `elementId` built at `coord` now would save from `challenge`:
   * the storm's homes at risk on the board as it stands, less those with the
   * build (the same model the storm runs; 0 when it saves none, or cannot go
   * there). What a build card says (Section 13) and the outside-the-area line.
   */
  protectsHere(challenge: ScheduledChallenge, coord: AxialCoord, elementId: string): number {
    return Math.max(0, this.homesSavedBy(challenge, coord, elementId) ?? 0);
  }

  /**
   * The model's number for a build (Section 13; no longer on the build cards, Section 17.1): how many fewer homes `challenge`
   * would take if `elementId` stood at `coord`, on the board as it is now, by
   * the same model as the storm (negative: a build that puts homes at risk,
   * such as a resort). Null when it cannot be built there or there is no
   * storm to meet. Cached until the board or the clock next changes (`moment`),
   * so the menu opens without re-running the model for the board itself.
   */
  homesSavedBy(challenge: ScheduledChallenge, coord: AxialCoord, elementId: string): number | null {
    if (!this.climate || !this.zones || this.landed.has(challenge.id) || !this.state.canBuild(coord, elementId)) return null;
    this.cardCache(challenge);
    const cache = this.savedCache!;
    const trialKey = `${coord.q},${coord.r}|${elementId}`;
    const known = cache.trials.get(trialKey);
    if (known !== undefined) return known;
    const trial = this.state.clone();
    trial.build(coord, elementId, false);
    // Section 26.1: judged as the storm lands, with every defence as old as it will be then.
    trial.turn = challenge.turn - 1;
    const after = computeExposure(trial, this.zones, challenge.kind, this.intensityOf(challenge), this.climate.intensityPerStrength, {
      combos: computeCombos(trial).bonus,
      houseStars: this.houseStarsFor(challenge),
      houseRule: this.houseRule,
      landfallSites: cache.site === null ? null : [cache.site],
      sheltered: shelterOf(challenge),
      wind: challenge.wind,
      turn: challenge.turn - 1
    }).housesAtRisk.length;
    const saved = cache.before - after;
    cache.trials.set(trialKey, saved);
    return saved;
  }

  /**
   * Section 30.8: which homes a build would take out of `challenge`'s risk (`saved`) and which it would put at risk
   * (`added`), on the board as it stands, by the same model as Homes at risk. Null when it cannot go there or there
   * is no storm to meet. Cached like the card numbers.
   */
  riskChangeBy(challenge: ScheduledChallenge, coord: AxialCoord, elementId: string): { saved: string[]; added: string[] } | null {
    if (!this.climate || !this.zones || this.landed.has(challenge.id) || !this.state.canBuild(coord, elementId)) return null;
    this.cardCache(challenge);
    const cache = this.savedCache!;
    const trialKey = `${coord.q},${coord.r}|${elementId}`;
    const known = cache.changes.get(trialKey);
    if (known) return known;
    const trial = this.state.clone();
    trial.build(coord, elementId, false);
    trial.turn = challenge.turn - 1;
    const after = new Set(computeExposure(trial, this.zones, challenge.kind, this.intensityOf(challenge), this.climate.intensityPerStrength, {
      combos: computeCombos(trial).bonus,
      houseStars: this.houseStarsFor(challenge),
      houseRule: this.houseRule,
      landfallSites: cache.site === null ? null : [cache.site],
      sheltered: shelterOf(challenge),
      wind: challenge.wind,
      turn: challenge.turn - 1
    }).housesAtRisk);
    const before = new Set(cache.beforeKeys);
    const change = { saved: [...before].filter((key) => !after.has(key)), added: [...after].filter((key) => !before.has(key)) };
    cache.changes.set(trialKey, change);
    cache.trials.set(trialKey, before.size - after.size);
    return change;
  }

  private savedCache: { key: string; before: number; beforeKeys: string[]; site: number | null; trials: Map<string, number>; changes: Map<string, { saved: string[]; added: string[] }> } | null = null;

  /** The homes `challenge` would take on the board as it stands (the HUD's "Homes at risk", Section 13). Cached with the build menu's numbers. */
  homesAtRisk(challenge: ScheduledChallenge): number {
    if (!this.climate || !this.zones || this.landed.has(challenge.id)) return 0;
    this.cardCache(challenge);
    return this.savedCache!.before;
  }

  /** The keys of the homes `challenge` would take on the board as it stands (cached like `homesAtRisk`). */
  homesAtRiskKeys(challenge: ScheduledChallenge): readonly string[] {
    if (!this.climate || !this.zones || this.landed.has(challenge.id)) return [];
    this.cardCache(challenge);
    return this.savedCache!.beforeKeys;
  }

  private cardCache(challenge: ScheduledChallenge): void {
    const cacheKey = `${this.moment}|${challenge.id}`;
    if (this.savedCache?.key === cacheKey) return;
    const beforeKeys = [...(this.exposureFor(challenge)?.housesAtRisk ?? [])];
    this.savedCache = { key: cacheKey, before: beforeKeys.length, beforeKeys, site: this.landfallOf(challenge), trials: new Map(), changes: new Map() };
  }

  exposureFor(challenge: ScheduledChallenge, withoutDefences = false): Exposure | null {
    if (!this.climate || !this.zones || this.landed.has(challenge.id)) return null;
    const site = this.landfallOf(challenge);
    return computeExposure(this.state, this.zones, challenge.kind, this.intensityOf(challenge), this.climate.intensityPerStrength, {
      combos: this.combos,
      houseRule: this.houseRule,
      houseStars: this.houseStarsFor(challenge),
      withoutDefences,
      landfallSites: site === null ? null : [site],
      sheltered: shelterOf(challenge),
      wind: challenge.wind,
      // Section 26.1: the storm as it will land, every defence as old as it will be then (if nothing more is built).
      turn: challenge.turn - 1
    });
  }

  /** The water board for this run's map (core/hazardModel.ts). */
  board(): WaterBoard {
    const landfallTiles = this.zones?.keys(LANDFALL_ZONE) ?? [];
    return waterBoard(this.state, landfallTiles.length > 0 ? landfallTiles : undefined);
  }

  /** Where a storm comes ashore (an index into the board's landfall sites): fixed in the data. Null for a flood. */
  landfallOf(challenge: ScheduledChallenge): number | null {
    return challenge.kind === "flood" ? null : landfallSite(this.board(), challenge);
  }

  /** Years until `challenge`, counting this one: 1 in its own year. */
  yearsUntil(challenge: ScheduledChallenge): number {
    return yearsUntil(challenge, this.turnNumber);
  }

  /**
   * The first turn of a storm's phase: the turn after the storm before it
   * resolved (turn 1 for the first). The forecast cone shows then (Section 6).
   */
  phaseStart(challenge: ScheduledChallenge): number {
    const index = this.schedule.findIndex((c) => c.id === challenge.id);
    return index > 0 ? this.schedule[index - 1].turn + 1 : 1;
  }

  /** Section 34b.12: the year a storm's phase starts (2026, 2031, 2041): where "Try again from" goes back to. */
  phaseStartYear(challenge: ScheduledChallenge): number {
    return this.config.startYear + this.phaseStart(challenge) - 1;
  }

  /** The forecast cone for a storm still to come, from the hazard model and the board as it stands (core/forecastCone.ts). */
  forecastCone(challenge: ScheduledChallenge): ForecastCone | null {
    if (!this.climate || !this.zones || this.landed.has(challenge.id)) return null;
    const lost = this.exposureFor(challenge)?.housesAtRisk ?? [];
    const landfallTiles = this.zones.keys(LANDFALL_ZONE);
    return forecastCone(challenge.id, this.state, this.board(), { kind: challenge.kind, strength: challenge.strength, landfall: this.landfallOf(challenge), sheltered: shelterOf(challenge), wind: challenge.wind, turn: challenge.turn - 1 }, lost, {
      landfallZoneTiles: landfallTiles.length > 0 ? landfallTiles : undefined,
      trackInto: this.ownAreas.get(challenge.id)?.tiles,
      trackEnd: this.ownAreaEnd(challenge.id)
    });
  }

  /** The next storm that has not resolved yet, or null after the last. */
  nextChallenge(): ScheduledChallenge | null {
    return this.schedule.find((challenge) => !this.landed.has(challenge.id)) ?? null;
  }

  /** The turn now, 1 to 25 (26 once the run is over). */
  get turnNumber(): number {
    return this.state.turn + 1;
  }

  /** The calendar year now. */
  get year(): number {
    return this.config.startYear + Math.min(this.state.turn, this.totalYears - 1);
  }

  get label(): string {
    return String(this.year);
  }

  get finished(): boolean {
    return this.state.turn >= this.totalYears;
  }

  /** Builds until `challenge` hits, counting this year's: it hits straight after the last of them. */
  buildsUntil(challenge: ScheduledChallenge): number {
    return this.yearsUntil(challenge);
  }

  /**
   * Whether anything at all can be built anywhere on the board now. While it
   * can, the only way to end a year is to build; `skipYear` is for the case
   * where it cannot.
   */
  canBuildAnywhere(): boolean {
    if (this.canDredge()) return true;
    for (const tile of this.state.placed.values()) if (this.state.buildableAt(tile.coord).length > 0) return true;
    return false;
  }

  /** What the city earns in a year at its current income, at the level's scale: the jar (coins on) and the finale's Livelihoods. */
  get income(): number {
    return Math.max(0, this.state.income) * this.incomeScale;
  }

  /** Section 35.1: an action that ends this year, for the build log. */
  private logAction(tile: string, element: string): void {
    this.buildLog.push({ year: this.year, tile, element });
  }

  /** Builds `elementId` at `coord`. It ends the year: a storm due this year resolves straight after it. */
  build(coord: AxialCoord, elementId: string): ActionOutcome {
    if (this.finished) return refuse("The run has reached 2050.");
    // Section 34b.4: a build of a row's defence in the place it names counts for it when it takes at least one home out
    // of the storm's risk (the same model as the pulse and Homes at risk), asked before it goes down.
    const next = this.nextChallenge();
    const key = axialKey(coord);
    const buildable = this.state.canBuild(coord, elementId);
    const rows = next && buildable ? rowsForBuild(this.prep, next.id, key, elementId) : [];
    const helps = rows.length > 0 && (this.riskChangeBy(next!, coord, elementId)?.saved.length ?? 0) > 0;
    // Get ahead's rows (the storm after), when they are on screen (their objective cached): the same, against that storm.
    const later = next ? this.schedule[this.schedule.indexOf(next) + 1] : undefined;
    const aheadRows = later && buildable && this.aheadCache?.key === `${next!.id}|${later.id}` ? rowsForBuild(this.aheadCache.objective?.rows ?? [], later.id, key, elementId) : [];
    const helpsAhead = aheadRows.length > 0 && (this.riskChangeBy(later!, coord, elementId)?.saved.length ?? 0) > 0;
    if (!this.state.build(coord, elementId, false)) return refuse("Can't build that here.");
    if (helps) for (const row of rows) row.credited = [...new Set([...(row.credited ?? []), key])];
    if (helpsAhead) for (const row of aheadRows) row.credited = [...new Set([...(row.credited ?? []), key])];
    this.noteBuild(elementId);
    this.logAction(key, elementId);
    this.moment++;
    const rowMiss = rows.length > 0 && !helps ? rows[0].place : undefined;
    return { ok: true, events: [...this.settle(), ...this.endYear()], ...(rowMiss ? { rowMiss } : {}) };
  }

  /**
   * Section 48.4: whether Dredge and clean can be done now: the board has a creek, it is still choked and the run is
   * not over. Once a game.
   */
  canDredge(): boolean {
    return !this.finished && !!this.state.creek && !this.state.creek.clean;
  }

  /**
   * Section 48.4: Dredge and clean the creek. One action for the whole creek, once a game; it is the year's action, as
   * a build is, and ends the year. It earns no living coast, veteran or biodiversity points (it builds nothing). Logged
   * at the creek's mouth as DREDGE, so the server's replay does it too.
   */
  dredge(): ActionOutcome {
    if (this.finished) return refuse("The run has reached 2050.");
    const creek = this.state.creek;
    if (!creek) return refuse("There is no creek here.");
    if (creek.clean) return refuse("The creek is already clean.");
    creek.clean = true;
    this.aheadCache = null;
    const mouth = creekMouth(creek);
    this.logAction(axialKey(mouth), DREDGE);
    this.moment++;
    return { ok: true, events: [...this.settle(), ...this.endYear()] };
  }

  /**
   * Section 48.4: the preview of Dredge and clean, against `challenge` (Section 49.2: the next storm, of any kind): the homes
   * it takes out of that storm's risk, from the same exposure the storm resolves with (preview equals result). Null
   * when it cannot be done now or the storm has landed.
   */
  dredgeChange(challenge: ScheduledChallenge): { saved: string[]; added: string[] } | null {
    if (!this.climate || !this.zones || this.landed.has(challenge.id) || !this.canDredge()) return null;
    this.cardCache(challenge);
    const cache = this.savedCache!;
    const known = cache.changes.get(DREDGE);
    if (known) return known;
    const trial = this.state.clone();
    trial.creek!.clean = true;
    trial.turn = challenge.turn - 1;
    const after = new Set(computeExposure(trial, this.zones, challenge.kind, this.intensityOf(challenge), this.climate.intensityPerStrength, {
      combos: computeCombos(trial).bonus,
      houseStars: this.houseStarsFor(challenge),
      houseRule: this.houseRule,
      landfallSites: cache.site === null ? null : [cache.site],
      sheltered: shelterOf(challenge),
      wind: challenge.wind,
      turn: challenge.turn - 1
    }).housesAtRisk);
    const before = new Set(cache.beforeKeys);
    const change = { saved: [...before].filter((key) => !after.has(key)), added: [...after].filter((key) => !before.has(key)) };
    cache.changes.set(DREDGE, change);
    return change;
  }

  /** Section 49.2: the next storm still to come; the creek's water comes in every one (the 2030 cyclone too). */
  nextCreekStorm(): ScheduledChallenge | null {
    return this.schedule.find((c) => !this.landed.has(c.id)) ?? null;
  }

  /**
   * Removes something the player built. It is the year's build, as building
   * is, and ends the year. The city's homes cannot be demolished: they are what the
   * player is protecting, and removing one from a storm's path is not saving it.
   */
  demolish(coord: AxialCoord): ActionOutcome {
    if (this.finished) return refuse("The run has reached 2050.");
    const key = axialKey(coord);
    if (!this.state.elements.has(key)) return refuse("Nothing to demolish.");
    if (!this.canDemolish(coord)) return refuse("The city's homes cannot be demolished.");
    this.state.elements.delete(key);
    this.logAction(key, DEMOLISH);
    this.moment++;
    return { ok: true, events: [...this.settle(), ...this.endYear()] };
  }

  /**
   * Whether what stands at `coord` may be demolished: anything the player
   * could have built. The level's homes (excluded from building, levels.json
   * `houses.excludeFromBuild`) are the city's, not the player's.
   */
  canDemolish(coord: AxialCoord): boolean {
    const inst = this.state.elements.get(axialKey(coord));
    return !!inst && !this.state.excludedElements.has(inst.elementId);
  }

  // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
  /** Banks the jar into Coin (coins on only). Returns the whole coins banked. */
  collectJar(): number {
    if (!this.economyEnabled) return 0;
    const coins = Math.floor(this.jar);
    if (coins <= 0) return 0;
    this.jar -= coins;
    this.jarCollected += coins;
    this.state.coin += coins;
    return coins;
  }

  // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
  /** Coin a repair costs (coins on only): a share of the element's build cost. */
  repairCoin(coord: AxialCoord): number {
    if (!this.economyEnabled) return 0;
    const inst = this.state.elements.get(axialKey(coord));
    const def = inst ? ELEMENT_BY_ID.get(inst.elementId) : undefined;
    return def ? Math.ceil(def.buildCost * REPAIR_SHARE) : 0;
  }

  /**
   * Whether the element at `coord` is a worn defence, and so can be repaired. Section 22.4 (owner decision): a home
   * a storm ruined stays ruined for the rest of the run; repair is for defences only.
   */
  needsRepair(coord: AxialCoord): boolean {
    const inst = this.state.elements.get(axialKey(coord));
    if (!inst || inst.degradeAmount <= 0) return false;
    return ELEMENT_BY_ID.get(inst.elementId)?.kind !== "building";
  }

  /** Restores a worn defence to full. It is the year's build, and ends the year. Never a ruined home. */
  repair(coord: AxialCoord): ActionOutcome {
    if (this.finished) return refuse("The run has reached 2050.");
    const inst = this.state.elements.get(axialKey(coord));
    if (!inst || inst.degradeAmount <= 0) return refuse("Nothing to repair.");
    if (ELEMENT_BY_ID.get(inst.elementId)?.kind === "building") return refuse("A ruined home stays ruined for the rest of the run.");
    const coin = this.repairCoin(coord);
    // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
    if (this.economyEnabled && this.state.coin < coin) return refuse("Not enough Coin.");
    this.state.coin -= coin;
    inst.degradeAmount = 0;
    this.logAction(axialKey(coord), REPAIR);
    this.moment++;
    return { ok: true, events: [...this.settle(), ...this.endYear()] };
  }

  /**
   * The fallback when nothing can be built anywhere: the year passes without
   * a build. Refused while any build is possible.
   */
  skipYear(): ActionOutcome {
    if (this.finished) return refuse("The run has reached 2050.");
    if (this.canBuildAnywhere()) return refuse(SKIP_REFUSED);
    this.logAction("0,0", SKIP);
    return { ok: true, events: this.endYear() };
  }

  /**
   * Ends this year: a storm whose year it is resolves first, against the
   * board as it stands; then the next year begins. On the last turn this
   * ends the run.
   */
  protected endYear(): RunEvent[] {
    const events: RunEvent[] = [];
    for (const challenge of this.schedule) {
      if (this.landed.has(challenge.id) || challenge.turn !== this.turnNumber) continue;
      this.landed.add(challenge.id);
      events.push(...this.land(challenge));
    }
    // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
    if (this.economyEnabled) this.jar += this.income;
    this.state.advanceTurn();
    this.moment++;
    // Section 26.1, a game rule: a breakwater breaks as it turns 10, storm or none, and is drawn broken; its tile
    // takes a new build. Not once the run is over: there is no year left to build in.
    if (!this.finished) events.push(...this.breakAged());
    if (!this.finished) events.push({ type: "year", turn: this.turnNumber });
    this.notePhaseStart();
    // Two years out, a storm's warning begins: the moment "Replay" rewinds to.
    for (const challenge of this.schedule) {
      if (this.landed.has(challenge.id) || this.finished || this.yearsUntil(challenge) !== HEAT_LEAD_YEARS || this.replaySnapshots.has(challenge.id)) continue;
      this.replaySnapshots.set(challenge.id, this.snapshot());
      events.push({ type: "warning", challenge });
    }
    events.push(...this.settle());
    // After settle: a Get ready row already done as the phase begins is saved done (it is not celebrated again on a retry).
    this.notePhaseSnapshot();
    return events;
  }

  /**
   * Section 35.1: a storm's points, from its record, as it resolves (the objective already judged); after the last
   * storm, the end of 2050's too (the year's build is in: it is the board at the end of 2050).
   */
  private countPoints(challenge: ScheduledChallenge, record: StormRecord, before: GameState, args: StormArgs): void {
    const config = this.pointsConfig!;
    const facts = {
      homesSaved: record.outcome.housesSaved,
      places: placesSaved(record, this.areas.get(challenge.id) ?? [], config.iconicPlaces, this.state),
      objectiveDone: this.objectivesComplete.has(challenge.id),
      coast: livingCoast(before, this.state, args, record.outcome.housesDamaged),
      standing: standingDefences(this.state)
    };
    this.stormPoints.set(challenge.id, stormPoints(challenge, facts, config.values));
    if (this.schedule[this.schedule.length - 1]?.id !== challenge.id) return;
    const after = this.schedule.map((c) => this.stormPoints.get(c.id)?.standing ?? []);
    this.endPoints = endPoints(this.state.biodiversity - this.bioStart, after, config.values);
  }

  /**
   * Section 48.4: what St Inez creek did in each storm that brought a flood, for its result card: the homes a clean
   * creek kept dry (the choked creek would have flooded them), or the homes the choked creek flooded (a clean one would
   * have kept them dry). Worked out as the storm comes, on the board as it stands, with the same exposure it resolves with.
   */
  readonly creekEffects = new Map<string, { clean: boolean; homes: number }>();

  /**
   * Section 48.7: the homes each storm would have hit with nothing built: the board as the storm came, with every
   * defense the player built taken away and the creek left choked (the standing nature stays: it is not the
   * player's, Section 41.6). For the result card's "With nothing built, all M would have been hit".
   */
  readonly nothingBuilt = new Map<string, number>();

  /** The homes `challenge` would hit now with nothing of the player's built (see `nothingBuilt`). */
  nothingBuiltAtRisk(challenge: ScheduledChallenge): number {
    if (!this.climate || !this.zones) return 0;
    const board = this.state.clone();
    // The player's defenses, as `withoutDefences` takes them (core/exposure.ts): homes and the standing nature stay.
    for (const [key, inst] of [...board.elements]) if (!inst.fromStart && (ELEMENT_BY_ID.get(inst.elementId)?.effects.resilience ?? 0) > 0) board.elements.delete(key);
    if (board.creek) board.creek.clean = false;
    return this.exposureOn(board, challenge).housesAtRisk.length;
  }

  /** The exposure of `challenge` on `board`, with the run's own rules (the same call the creek's and the card's use). */
  private exposureOn(board: GameState, challenge: ScheduledChallenge): Exposure {
    const site = this.landfallOf(challenge);
    return computeExposure(board, this.zones!, challenge.kind, this.intensityOf(challenge), this.climate!.intensityPerStrength, {
      combos: this.combos,
      houseRule: this.houseRule,
      houseStars: this.houseStarsFor(challenge),
      landfallSites: site === null ? null : [site],
      sheltered: shelterOf(challenge),
      wind: challenge.wind,
      turn: board.turn
    });
  }

  private noteCreek(challenge: ScheduledChallenge): void {
    const creek = this.state.creek;
    // Section 49.2: after every storm (the surge comes up the creek in a cyclone too).
    if (!creek || !this.climate || !this.zones) return;
    const atRisk = (clean: boolean): number => {
      const board = this.state.clone();
      board.creek!.clean = clean;
      const site = this.landfallOf(challenge);
      return computeExposure(board, this.zones!, challenge.kind, this.intensityOf(challenge), this.climate!.intensityPerStrength, {
        combos: this.combos,
        houseRule: this.houseRule,
        houseStars: this.houseStarsFor(challenge),
        landfallSites: site === null ? null : [site],
        sheltered: shelterOf(challenge),
        wind: challenge.wind,
        turn: this.state.turn
      }).housesAtRisk.length;
    };
    this.creekEffects.set(challenge.id, { clean: creek.clean, homes: Math.max(0, atRisk(false) - atRisk(true)) });
  }

  /** A storm resolves against the board. */
  protected land(challenge: ScheduledChallenge): RunEvent[] {
    const events: RunEvent[] = [];
    // The objective is judged as the storm comes, before it takes anything: optional, it never changes the outcome.
    if (this.zones && this.prep.length > 0 && this.prep.every((job) => job.challengeId === challenge.id && prepProgress(job, this.state, this.zones!).done)) this.objectivesComplete.add(challenge.id);
    if (!this.zones || !this.climate) {
      events.push({ type: "challenge", challenge, outcome: null });
    } else {
      const args = {
        zones: this.zones,
        kind: challenge.kind,
        intensity: this.intensityOf(challenge),
        strengthUnit: this.climate.intensityPerStrength,
        combos: this.combos,
        houseStars: this.houseStarsFor(challenge),
        houseRule: this.houseRule,
        landfall: this.landfallOf(challenge),
        sheltered: shelterOf(challenge),
        wind: challenge.wind
      };
      const before = this.pointsConfig ? this.state.clone() : null;
      this.noteCreek(challenge);
      this.nothingBuilt.set(challenge.id, this.nothingBuiltAtRisk(challenge));
      const record = resolveStorm(this.state, args);
      this.outcomes.set(challenge.id, record.outcome);
      this.stormRecords.set(challenge.id, record);
      if (before) this.countPoints(challenge, record, before, args);
      events.push({ type: "challenge", challenge, outcome: record.outcome });
    }
    // The next storm is announced: new Get ready jobs for it.
    const jobs = this.refreshPrep();
    if (jobs.length > 0) events.push({ type: "prep_new", objectives: jobs });
    return events;
  }
}

function refuse(reason: string): ActionOutcome {
  return { ok: false, events: [], reason };
}
