import RELIEF_DATA from "@data/relief.json";

/**
 * How a land tile's real ground height becomes height on the board.
 *
 * The metres come from a DEM (see the map's `elevation` block); how tall they
 * are drawn is a gameRule in `src/data/relief.json`. Pure, so the renderer
 * and the tests agree on the same numbers.
 */
export interface ReliefConfig {
  worldUnitsPerMetre: number;
  maxLiftWorld: number;
  contourIntervalM: number;
  contourColor: string;
  contourOpacity: number;
  contourLift: number;
  /** Width of a contour ribbon, world units. */
  contourWidth: number;
  /** How far the highest ground's top colour moves toward the dry high-ground tint (0-1). */
  highGroundBlend: number;
  /** How dark a raised tile's step sides are drawn, as a multiple of its top colour. */
  sideShade: number;
  /** Section 48.1: metres of ground per terrace step. */
  terraceM: number;
  /** Section 48.1: world units one terrace step stands. */
  terraceLiftWorld: number;
}

export const RELIEF: ReliefConfig = RELIEF_DATA as ReliefConfig;

/** World units a tile at `elevationM` stands above its terrain's flat height. 0 for no elevation. */
export function reliefLift(elevationM: number | undefined, config: ReliefConfig = RELIEF): number {
  if (elevationM === undefined || !(elevationM > 0)) return 0;
  return Math.min(config.maxLiftWorld, elevationM * config.worldUnitsPerMetre);
}

/**
 * How many contour lines lie between two neighbouring heights: the multiples
 * of the interval in (low, high]. A shared edge carries a contour when this
 * is at least one.
 */
export function contoursBetween(a: number, b: number, config: ReliefConfig = RELIEF): number {
  const low = Math.min(a, b);
  const high = Math.max(a, b);
  const step = config.contourIntervalM;
  return Math.floor(high / step) - Math.floor(low / step);
}

/**
 * Section 48.1: the lift the board draws, in a few clear steps. Ground under one `terraceM` is flat (no lift), and
 * each further `terraceM` adds one step of `terraceLiftWorld`, capped at `maxLiftWorld`. So low ground reads as one
 * flat surface and Altinho still climbs in terraces.
 */
export function terraceLift(elevationM: number | undefined, config: ReliefConfig = RELIEF): number {
  if (elevationM === undefined || !(elevationM > 0)) return 0;
  return Math.min(config.maxLiftWorld, Math.floor(elevationM / config.terraceM) * config.terraceLiftWorld);
}
