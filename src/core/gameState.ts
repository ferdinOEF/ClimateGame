import { type AxialCoord, axialKey, neighbor } from "./hex";
import { ELEMENT_BY_ID, RETIRED_ELEMENTS, type ElementDef } from "./elements";
import type { CreekState } from "./creek";

export interface PlacedTile {
  coord: AxialCoord;
  terrainId: string;
  /** Ground height in metres, on maps built from a DEM (land tiles only). */
  elevationM?: number;
  /**
   * On the board as scenery only, not part of the game (Panaji's north bank and east edge,
   * Sections 11.4 and 19.2): nothing can be built on it, and its houses are never
   * counted. Storms still draw over it.
   */
  scenery?: boolean;
  /**
   * Section 30.1 (owner decision): outside the storms. No surge, flood or backwater reaches the tile and water does
   * not pass through it (the hazard model leaves it out of its water graph). Always scenery too (Panaji's creek
   * corner east of Merces).
   */
  dry?: boolean;
  /**
   * Section 51.2 (owner decision of 18 December 2026): on the north bank of the Mandovi (`core/northBank.ts`). Always
   * scenery too; drawn greyed out, never hovered or clicked, and no sea tile is a first sea tile by touching it.
   */
  northBank?: boolean;
  /**
   * Where the level's monsoon flood comes from (Section 16.5): river tiles the
   * level names in `climate.floodSource` (levels.json). On a map without
   * them the hazard model falls back to its automatic rule.
   */
  floodSource?: boolean;
}

export interface ElementInstance {
  elementId: string;
  builtOnTurn: number;
  /** Permanent absorption reduction from graceful-degrade events or unpaid maintenance. */
  degradeAmount: number;
  /**
   * STEP_PROMPT_hazard_science.md Section 4: how much of a `floodBufferCapacityM3`
   * reservoir (Khazan only, today) is currently filled — 0 when empty/fully
   * available. Meaningless for elements without that field; always present
   * (default 0) rather than optional, so callers never need an undefined check.
   */
  floodBufferFilled: number;
  /** Section 25.1: a seawall or dam a storm broke. It protects nothing and is drawn broken; a new build replaces it. */
  broken?: boolean;
  /** Section 25.1: storms of the kind it answers that reached it and it came through (`ElementDef.survivesStorms`). */
  stormsSurvived?: number;
  /**
   * Section 41.3 (owner decision), a game rule: it stood on the board before the run began (a level's
   * `standingDefences`); the player did not build it. Mature and at full strength from the first turn; it protects,
   * ages and can be removed like any other of its kind, and it counts in the board's starting biodiversity. It earns
   * no living coast points, is no veteran, and is never credited to an objective's row. A build on its tile after it
   * is removed is the player's own.
   */
  fromStart?: boolean;
}

/** A world-init element the player owns from turn one — pre-built, not purchased (Section 4/8's "small coastal claim + 10 pre-built Houses" starting state). */
export interface StartingElementSeed {
  coord: AxialCoord;
  elementId: string;
  /** Section 41.3: a defence that stands from the first turn (`ElementInstance.fromStart`). */
  fromStart?: boolean;
}

const STARTING_COIN = 50;
const STARTING_TRUST = 50;
const STARTING_RESILIENCE = 100;
const STARTING_POPULATION = 50;
const RESILIENCE_DAMAGE_FACTOR = 0.5;
const CATASTROPHIC_TRUST_PENALTY = 8; // per destroyed engineered defense — stings more than an NBS shortfall
const WEATHERED_TRUST_BONUS = 2;
// STEP_PROMPT_economy_food_yacht.md item 2: a running Food deficit used to
// cost Trust and (less directly) Resilience every turn in `advanceTurn()`.
// STEP_PROMPT_manual_only_mode.md removed that automatic drain (state now
// only changes via an explicit action) — these two constants have no
// remaining call site, kept rather than deleted per this project's "don't
// delete useful plumbing" convention, in case a manual equivalent (or the
// automatic drain itself) comes back once the mode question is revisited.
const FOOD_DEFICIT_TRUST_FACTOR = 0.4;
const FOOD_DEFICIT_RESILIENCE_FACTOR = 0.15;
// STEP_PROMPT_hazard_science.md Section 4: a Khazan/Small Dam's flood
// buffer used to refill gradually across turns in `advanceTurn()`.
// STEP_PROMPT_manual_only_mode.md removed that automatic recovery —
// `floodBufferFilled` now only changes via `drawDownFloodBuffer()` (an
// actual triggered Flood). Kept rather than deleted for the same reason as
// the two constants above; a manual "drain the buffer" control was
// explicitly flagged as possible future scope, not built this pass.
const FLOOD_BUFFER_RECOVERY_RATE = 0.15;

/**
 * Pure game-logic state. `placed` holds every tile from the authored
 * map.json — the fixed map, never grown or shrunk by play. STEP_PROMPT_
 * remove_claiming.md: every tile is buildable from turn one, no separate
 * "claim it first" step — `claimed` stays in the codebase (every existing
 * check that reads it, e.g. `buildableAt()`, keeps working unchanged) but
 * is now always exactly equal to `placed`, not a growing subset of it.
 * v2.2 merged buildings and defenses into one `elements.json` roster — a
 * single `elements` map replaces the old separate `buildings`/`defenses`
 * maps. No Three.js here — the render layer mirrors this to draw the scene.
 */
export class GameState {
  readonly placed = new Map<string, PlacedTile>();
  readonly claimed = new Set<string>();
  /** Section 48.4: St Inez creek (Panjim), choked until dredged; null on a board without one. */
  creek: CreekState | null = null;
  readonly elements = new Map<string, ElementInstance>(); // coord key -> instance
  /**
   * Tiles that are spoken for and cannot be built on, but hold no element.
   *
   * Monuments live here: the sixteen real Panjim landmarks stand on their own
   * tiles and are not part of the effects model — they grant no meters, take
   * no damage and cannot be removed. Keeping them OUT of `elements` is what
   * guarantees that: everything that walks `elements` (meter totals, hazard
   * resolution, objective counts, achievements, the standing-element tallies)
   * stays unaware they exist, instead of each of those having to learn to skip
   * a decorative kind.
   *
   * What they do change is where you can build, which is the one real
   * gameplay consequence a heritage building should have — you cannot put a
   * seawall on the Church of the Immaculate Conception.
   */
  readonly reserved = new Set<string>();
  coin: number; // set from `startingCoin` in the constructor
  turn = 0;
  /** Section 7's meters. Biodiversity is derived (see `meterTotal`); Trust and Resilience are running totals. */
  trust = STARTING_TRUST;
  resilience = STARTING_RESILIENCE;
  /** Section 2's standing severity baseline: never decreases within an era, biases future hazard rolls upward. */
  severityBaseline = 0;
  /** Section 2's light meta-progression hook: preserved across `startNewEra()`. */
  erasCompleted = 0;
  /**
   * How much `severityBaseline` rises per resolved hazard — Section 2's
   * "slowly rising monsoon intensity". Was a hardcoded 0.04 inside
   * `applyHazardOutcome()`; now a field so each level can set its own
   * "it gets worse" slope from levels.json (see `HazardConfig`). The
   * default is the original value, so any caller that never touches it
   * behaves exactly as before.
   */
  severityCreepPerHazard = 0.04;
  /**
   * Whether `advanceTurn()` pays income straight into Coin. True for the
   * turn-based levels. The action-driven Panjim 2050 run (core/actionRun.ts)
   * turns it off and pays income into its coin jar itself.
   */
  autoCollectIncome = true;
  /**
   * Which element field measures maturity: turns for the turn-based levels,
   * quarters for the action-driven run (where a turn IS a quarter, but the
   * growth times are authored on a 25-year scale).
   */
  maturityField: "matureTurns" | "matureQuarters" = "matureTurns";
  /**
   * Whether building checks and spends Coin. True everywhere but a level
   * whose `economy.enabled` is false (Panaji, Section 5): there building is
   * free and Coin is never read. The coin code stays for a later version.
   */
  // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
  economyEnabled = true;
  /**
   * Whether defences grow into their strength. False on a level whose
   * `growth.enabled` is false (Panaji, Section 5): everything is at full
   * strength the moment it is built.
   */
  // GROWTH_DISABLED_V1: growth and maturity reserved for a future version
  growthEnabled = true;
  /**
   * Scales every effect of an element type (all of its `effects`), by element
   * id. Panjim's land is pre-filled with hundreds of houses; scaling them
   * keeps their total money, food and population near what ten used to give.
   * Empty everywhere else.
   */
  readonly effectScale = new Map<string, number>();
  /** Element ids the player may not build on this level (House, once the land is full). */
  readonly excludedElements = new Set<string>();
  /** Tile keys the player may not build on: the open sea far from shore. */
  readonly unbuildable = new Set<string>();
  private readonly startingElements: StartingElementSeed[];
  private readonly startingCoin: number;

  /**
   * @param mapTiles The fixed, pre-generated map (Section 4) — every tile
   *   that exists, loaded once from map.json in real play. Every tile
   *   starts claimed (see class comment).
   * @param startingElements Pre-built elements the player owns from turn
   *   one (Section 4/8, v2.4: 10 Houses on Land) — placed for free, both
   *   now and on every `startNewEra()`.
   * @param startingCoin Overrides the default starting Coin (Section 8:
   *   "explicitly a temporary testing value," e.g. 1000 in real play).
   */
  constructor(mapTiles: PlacedTile[], startingElements: StartingElementSeed[] = [], startingCoin: number = STARTING_COIN) {
    for (const tile of mapTiles) {
      const key = axialKey(tile.coord);
      this.placed.set(key, tile);
      this.claimed.add(key);
    }
    this.startingElements = startingElements;
    this.startingCoin = startingCoin;
    this.coin = startingCoin;
    this.applyStartingElements();
  }

  private applyStartingElements(): void {
    for (const seed of this.startingElements) {
      const key = axialKey(seed.coord);
      if (!this.placed.has(key)) continue;
      this.claimed.add(key);
      this.elements.set(key, { elementId: seed.elementId, builtOnTurn: 0, degradeAmount: 0, floodBufferFilled: 0, ...(seed.fromStart ? { fromStart: true } : {}) });
    }
  }

  /**
   * STEP_PROMPT_pacing_telegraph_preview.md Section 3: a real, deep-
   * enough copy for the hazard-preview toggle. `resolveHazardWave()` and
   * its callers (`resolveMonsoonFlood`/`resolveCyclone`) read like they
   * might be pure — they return a `HazardResult` without touching
   * anything — but they aren't: they call `destroyDefense()`/
   * `degradeDefense()`/`drawDownFloodBuffer()`/`applyHazardOutcome()`
   * directly on whatever `GameState` they're given. Running a resolver
   * against a clone, then discarding it, is what actually makes a preview
   * read-only — not calling the resolver against the real state and
   * hoping only some "mutating half" lives elsewhere (it doesn't; it's
   * baked into the resolvers themselves). `placed` tiles are plain data
   * hazard resolution never writes to, so sharing those references is
   * safe; `elements` entries ARE mutated in place (`degradeAmount`,
   * `floodBufferFilled`), so each one is shallow-copied — sharing the Map
   * but not the objects inside it would let a preview's degrade/drawdown
   * corrupt the real game's defenses.
   */
  clone(): GameState {
    const copy = new GameState([], [], this.startingCoin);
    copy.placed.clear();
    for (const [key, tile] of this.placed) copy.placed.set(key, tile);
    copy.claimed.clear();
    for (const key of this.claimed) copy.claimed.add(key);
    copy.elements.clear();
    for (const [key, inst] of this.elements) copy.elements.set(key, { ...inst });
    copy.coin = this.coin;
    copy.turn = this.turn;
    copy.trust = this.trust;
    copy.resilience = this.resilience;
    copy.severityBaseline = this.severityBaseline;
    copy.severityCreepPerHazard = this.severityCreepPerHazard;
    copy.erasCompleted = this.erasCompleted;
    copy.autoCollectIncome = this.autoCollectIncome;
    for (const [id, scale] of this.effectScale) copy.effectScale.set(id, scale);
    for (const id of this.excludedElements) copy.excludedElements.add(id);
    for (const key of this.unbuildable) copy.unbuildable.add(key);
    copy.maturityField = this.maturityField;
    copy.economyEnabled = this.economyEnabled;
    copy.growthEnabled = this.growthEnabled;
    for (const key of this.reserved) copy.reserved.add(key);
    if (this.creek) copy.creek = { ...this.creek, order: [...this.creek.order], keys: new Set(this.creek.keys) };
    return copy;
  }

  /**
   * Test/scenario-only: adds a tile to the fixed map (bypassing mapgen) and
   * immediately claims it, for building deterministic hazard-resolution
   * fixtures. Never called from the real play path (Section 10's sanctioned
   * debug escape hatch).
   */
  debugForcePlace(coord: AxialCoord, terrainId: string): void {
    const key = axialKey(coord);
    this.placed.set(key, { coord, terrainId });
    this.claimed.add(key);
  }

  /** Total number of tiles nothing has been built on yet, for the HUD's soft progress prompt (STEP_PROMPT_remove_claiming.md). */
  get emptyTileCount(): number {
    return this.placed.size - this.elements.size;
  }

  /** 0 at the moment of building, rising linearly to 1 at the element's maturity time. */
  maturityFraction(inst: ElementInstance, def: ElementDef): number {
    // GROWTH_DISABLED_V1: growth and maturity reserved for a future version
    // Section 41.3: a defence that stood before the run is mature from the first turn, growth on or off.
    if (!this.growthEnabled || inst.fromStart) return 1;
    const span = (this.maturityField === "matureQuarters" ? def.matureQuarters : def.matureTurns) ?? def.matureTurns;
    return span > 0 ? Math.min(1, Math.max(0, (this.turn - inst.builtOnTurn) / span)) : 1;
  }

  /**
   * STEP_PROMPT_manual_only_mode.md stripped this down to just the turn
   * counter — maintenance/neglect degrade, Food-deficit Trust/Resilience
   * drain, and flood-buffer recovery are still gone; state still only
   * changes in response to an explicit action (build, remove, trigger a
   * hazard, Reset Board), never on a hidden background tick. Coin income
   * is the one exception, reactivated on direct request: every `build()`
   * call (the sole action that ever advances a turn) now also collects
   * `this.income` first, using this turn's maturity fractions before they
   * shift — the same "a just-built element starts at 0% maturity, not
   * already one turn matured" convention every other meter already
   * follows. `this.turn` itself still has to advance on every `build()`
   * call regardless — it's what drives element maturity in the first
   * place. Public because the hazard/turn system also needs to advance it
   * directly (those callers don't collect income; only a real build does).
   */
  advanceTurn(): void {
    // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
    if (this.autoCollectIncome && this.economyEnabled) this.coin += this.income;
    this.turn++;
  }

  /** Element options valid at `coord` right now (must be claimed, terrain-matched, nothing already built there), regardless of affordability. */
  buildableAt(coord: AxialCoord): ElementDef[] {
    const key = axialKey(coord);
    const tile = this.placed.get(key);
    // Section 25.1: a broken seawall or dam leaves its tile free for a new build, which replaces it.
    const there = this.elements.get(key);
    if (!tile || tile.scenery || !this.claimed.has(key) || (there && !there.broken) || this.reserved.has(key) || this.unbuildable.has(key)) return [];
    // Section 48.4: nothing is built on the creek; its one action is Dredge and clean (ActionRun.dredge).
    if (this.creek?.keys.has(key)) return [];
    const results: ElementDef[] = [];
    for (const def of ELEMENT_BY_ID.values()) {
      // Section 17.3: a retired element (sand mining) is never offered, on any level.
      if (!def.validTerrainIds.includes(tile.terrainId) || this.excludedElements.has(def.id) || RETIRED_ELEMENTS.has(def.id)) continue;
      if (def.placement && !this.placementFits(coord, def.placement)) continue;
      results.push(def);
    }
    return results;
  }

  /**
   * Section 41.1 (owner decision), a game rule: "the first sea tile" is a sea tile with at least one neighbour that is
   * beach or land. A river tile never counts, and a sea tile that touches only wetland does not count. The one place
   * the rule lives: seawalls and breakwaters both ask it (`placementFits`).
   */
  isFirstSea(coord: AxialCoord): boolean {
    if (this.placed.get(axialKey(coord))?.terrainId !== "coast") return false;
    for (let dir = 0; dir < 6; dir++) {
      const tile = this.placed.get(axialKey(neighbor(coord, dir)));
      // Section 51.2: the north bank of the Mandovi is out of play; its shore is no first sea.
      if ((tile?.terrainId === "beach" || tile?.terrainId === "land") && !tile.northBank) return true;
    }
    return false;
  }

  /**
   * Where a defence with a `placement` fits (`ElementDef.placement`). Section 34b.9: a seawall on the shore line (a sea
   * neighbour), a small dam on the narrow upstream river (no sea neighbour, at most two river neighbours). Section
   * 41.1: a seawall also on a first sea tile, a breakwater on a first sea tile only.
   */
  placementFits(coord: AxialCoord, placement: "shoreline" | "firstSea" | "upstream"): boolean {
    if (placement === "firstSea") return this.isFirstSea(coord);
    // On the sea itself a seawall stands only on a first sea tile.
    if (placement === "shoreline" && this.placed.get(axialKey(coord))?.terrainId === "coast") return this.isFirstSea(coord);
    let sea = 0;
    let river = 0;
    for (let dir = 0; dir < 6; dir++) {
      const terrain = this.placed.get(axialKey(neighbor(coord, dir)))?.terrainId;
      if (terrain === "coast") sea++;
      else if (terrain === "river") river++;
    }
    return placement === "shoreline" ? sea > 0 : sea === 0 && river <= 2;
  }

  canBuild(coord: AxialCoord, elementId: string): boolean {
    const def = ELEMENT_BY_ID.get(elementId);
    if (!def) return false;
    // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
    if (this.economyEnabled && this.coin < def.buildCost) return false;
    return this.buildableAt(coord).some((d) => d.id === elementId);
  }

  /**
   * Builds `elementId` at `coord`, deducting its cost. Returns false (no-op)
   * if illegal/unaffordable. STEP_PROMPT_remove_claiming.md: Build is now
   * the sole action that advances a turn (Claim used to own this job) —
   * `advanceTurn()` itself is just the turn counter now (STEP_PROMPT_
   * manual_only_mode.md stripped its old background side effects), so this
   * is really just "placing an element also ticks the turn counter,"
   * triggered by placing an element instead of claiming land. `builtOnTurn`
   * reads `this.turn` from *before* the advance, same as it always did (a
   * just-built element starts at 0% maturity, not already one turn matured).
   */
  build(coord: AxialCoord, elementId: string, advance = true): boolean {
    if (!this.canBuild(coord, elementId)) return false;
    const def = ELEMENT_BY_ID.get(elementId)!;
    // ECONOMY_DISABLED_V1: coin mechanics reserved for a future version
    if (this.economyEnabled) this.coin -= def.buildCost;
    this.elements.set(axialKey(coord), { elementId, builtOnTurn: this.turn, degradeAmount: 0, floodBufferFilled: 0 });
    if (advance) this.advanceTurn();
    return true;
  }

  /** A river tile beside dry ground or a wetland: the river's edge (Section 25.1). */
  atRiverEdge(coord: AxialCoord): boolean {
    for (let dir = 0; dir < 6; dir++) {
      const n = this.placed.get(axialKey(neighbor(coord, dir)));
      if (n && n.terrainId !== "river" && n.terrainId !== "coast") return true;
    }
    return false;
  }

  /** True on a tile that is scenery only (see `PlacedTile.scenery`). */
  isScenery(key: string): boolean {
    return this.placed.get(key)?.scenery === true;
  }

  /** True if a building-kind element (not a defense) is standing at this coord key — used by cyclone's Trust penalty. */
  hasBuildingAt(key: string): boolean {
    const inst = this.elements.get(key);
    if (!inst) return false;
    return ELEMENT_BY_ID.get(inst.elementId)?.kind === "building";
  }

  /** True if at least one instance of `elementId` exists anywhere on the map — e.g. the Yacht HUD goal's "achieved" state (STEP_PROMPT_economy_food_yacht.md item 4), which only cares that one exists, not where. */
  hasElement(elementId: string): boolean {
    for (const inst of this.elements.values()) {
      if (inst.elementId === elementId) return true;
    }
    return false;
  }

  /** Current absorption fraction [0,1] a defense provides right now, factoring maturity and any degrade. */
  effectiveAbsorption(coord: AxialCoord): number {
    const inst = this.elements.get(axialKey(coord));
    if (!inst) return 0;
    const def = ELEMENT_BY_ID.get(inst.elementId);
    if (!def || def.absorptionAtMaturity === undefined) return 0;
    const base = def.absorptionAtMaturity * this.maturityFraction(inst, def);
    return Math.max(0, base - inst.degradeAmount);
  }

  /** Used by the hazard resolver: permanently weakens a graceful (NBS/hybrid) defense in place. */
  degradeDefense(coord: AxialCoord, amount: number): void {
    const key = axialKey(coord);
    const inst = this.elements.get(key);
    if (inst) inst.degradeAmount += amount;
  }

  /** Used by the hazard resolver: removes a catastrophically-failed engineered defense. */
  destroyDefense(coord: AxialCoord): void {
    this.elements.delete(axialKey(coord));
  }

  /**
   * Used by the hazard resolver (STEP_PROMPT_hazard_science.md Section 4):
   * draws down a flood-buffer reservoir (Khazan) at `coord` by `volume` m³,
   * returning the volume that overflowed — i.e. exceeded the tile's
   * remaining capacity, and so still needs to pass through as damage. A
   * tile with no such element (or no `floodBufferCapacityM3`) has no
   * buffer at all, so the full volume overflows.
   */
  drawDownFloodBuffer(coord: AxialCoord, volume: number): number {
    const inst = this.elements.get(axialKey(coord));
    const def = inst ? ELEMENT_BY_ID.get(inst.elementId) : undefined;
    if (!inst || !def || def.floodBufferCapacityM3 === undefined) return volume;
    const remaining = Math.max(0, def.floodBufferCapacityM3 - inst.floodBufferFilled);
    const absorbed = Math.min(volume, remaining);
    inst.floodBufferFilled += absorbed;
    return volume - absorbed;
  }

  /**
   * The generic effects accumulator (v2.2's standing architectural
   * requirement): sums every standing element's `effects[key]`, weighted by
   * how mature it is. Nothing in this function knows what "biodiversity" or
   * "money" mean — a new meter is added entirely in elements.json,
   * never here. A destroyed defense simply stops contributing, no separate
   * bookkeeping needed.
   */
  meterTotal(key: string): number {
    let total = 0;
    for (const inst of this.elements.values()) {
      const def = ELEMENT_BY_ID.get(inst.elementId);
      if (!def) continue;
      const delta = def.effects[key];
      if (delta === undefined) continue;
      // A building knocked out by a Panjim 2050 challenge (degradeAmount 1)
      // gives nothing until it is repaired. Buildings never degrade on the
      // turn-based levels, so this changes nothing there.
      if (def.kind === "building" && inst.degradeAmount >= 1) continue;
      total += delta * this.maturityFraction(inst, def) * (this.effectScale.get(def.id) ?? 1);
    }
    return total;
  }

  get biodiversity(): number {
    return this.meterTotal("biodiversity");
  }

  get carbon(): number {
    return this.meterTotal("carbon");
  }

  /**
   * v2.4 (Section 4/7/8): Food, produced by Mangrove/Khazan and consumed
   * by House. A deficit never hard-blocks a claim or build — Section 2's
   * design brief is explicit that's too harsh a wall for the "12-year-old
   * can play this" end of the game. `advanceTurn()` used to also drain
   * Trust and Resilience every turn a deficit was running (STEP_PROMPT_
   * economy_food_yacht.md item 2); STEP_PROMPT_manual_only_mode.md removed
   * that automatic drain — Food itself is still this same live
   * `meterTotal()` read and can still go negative, it just no longer has
   * an automatic consequence. `applyHazardOutcome()` (an actual triggered
   * hazard) is Trust/Resilience's only automatic mover now.
   */
  get food(): number {
    return this.meterTotal("food");
  }

  /** v2.4 (Section 4/7/8): a simple placeholder growth hook — population scales with House count via the same generic effects accumulator as every other meter, no growth curve specified beyond that yet. */
  get population(): number {
    return STARTING_POPULATION + this.meterTotal("population");
  }

  /**
   * How much Coin the next `advanceTurn()` will add — same live
   * maturity-weighted `meterTotal()` read as every other meter, over
   * `effects.money` (currently only positive across elements.json, but
   * nothing here assumes that). Exposed as its own getter, not just
   * folded silently into `advanceTurn()`, so the HUD can show the player
   * what to expect before it lands.
   */
  get income(): number {
    return this.meterTotal("money");
  }

  /**
   * Called by the hazard resolvers after resolving: Resilience drops with
   * unmitigated damage, Trust takes an extra hit per catastrophic
   * engineered failure (stings more than an NBS shortfall) or a small
   * recovery for weathering the hazard cleanly.
   */
  applyHazardOutcome(totalDamage: number, destroyedDefenseCount: number): void {
    this.resilience = Math.max(0, this.resilience - totalDamage * RESILIENCE_DAMAGE_FACTOR);
    if (destroyedDefenseCount > 0) {
      this.trust = Math.max(0, this.trust - destroyedDefenseCount * CATASTROPHIC_TRUST_PENALTY);
    } else {
      this.trust = Math.min(100, this.trust + WEATHERED_TRUST_BONUS);
    }
    this.severityBaseline += this.severityCreepPerHazard;
  }

  /** Era soft-ends when Resilience hits zero (Section 2) — no hard game-over, just this. */
  get isEraOver(): boolean {
    return this.resilience <= 0;
  }

  /**
   * Section 2: "a new era keeps light meta-progression ... and starts a
   * fresh map." The map itself (`placed`) is fixed and persists — v2.1's
   * scope note: "a new seed per era is a reasonable later enhancement, not
   * required now." What resets is the player's footprint on it.
   */
  startNewEra(): void {
    this.erasCompleted++;
    this.claimed.clear();
    for (const key of this.placed.keys()) this.claimed.add(key);
    this.elements.clear();
    this.applyStartingElements();
    this.coin = this.startingCoin;
    this.trust = STARTING_TRUST;
    this.resilience = STARTING_RESILIENCE;
    this.severityBaseline = 0;
    this.turn = 0;
  }
}
