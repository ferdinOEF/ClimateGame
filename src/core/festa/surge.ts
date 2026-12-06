/**
 * Section 46.5: the surge's timeline, about 27 s in five parts (pure: no renderer). The scene and the app read the
 * picture's state at a moment from here, so the timing is one rule, tested in tests/festa/surge.test.ts. ?lite=1 has the
 * same timing (fewer boats, no foam particles).
 *
 *   calm    0 to 3 s    the creek as it was; the camera takes the creek in
 *   front   3 to 9 s    the foam front comes up the creek from the river
 *   sway    9 to 15 s   the boats sway on the rising water and the mangroves bend
 *   fill   15 to 21 s   the khazans fill (only the built ones, where the water reaches their gate)
 *   ending 21 to 27 s   the water reaches the Festa ground as far as it will: dry, partly or fully flooded
 */

export const SURGE_MS = 27000;

export type SurgePart = "calm" | "front" | "sway" | "fill" | "ending";

export const SURGE_PARTS: readonly { part: SurgePart; from: number; to: number }[] = [
  { part: "calm", from: 0, to: 3000 },
  { part: "front", from: 3000, to: 9000 },
  { part: "sway", from: 9000, to: 15000 },
  { part: "fill", from: 15000, to: 21000 },
  { part: "ending", from: 21000, to: 27000 }
];

/** The boats on the creek: 5, or 2 in lite (Section 46.5: four to six, fewer in lite). */
export const BOATS = 5;
export const BOATS_LITE = 2;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
/** 0 before `a`, 1 after `b`, eased between. */
const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

/** The part of the surge at `t` ms (the last part once it is over). */
export function surgePart(t: number): SurgePart {
  for (const p of SURGE_PARTS) if (t < p.to) return p.part;
  return "ending";
}

/**
 * How far the water has come everywhere but the Festa ground (0 to 1, the scene's level()): nothing in the calm, the
 * front up the creek in its six seconds, on over the low streets while the boats sway, the last of it as the khazans
 * fill.
 */
export function surgeRise(t: number): number {
  if (t < 3000) return 0;
  if (t < 9000) return 0.5 * ramp(t, 3000, 9000);
  if (t < 15000) return 0.5 + 0.25 * ramp(t, 9000, 15000);
  return 0.75 + 0.25 * ramp(t, 15000, 21000);
}

/** How far the water has come over the Festa ground (0 to 1): held back until the ending, then in over four seconds. */
export function festaRise(t: number): number {
  return ramp(t, 21000, 25000);
}

/** How full the built khazans the water reaches are (0 to 1): they fill through the fourth part. */
export function khazanRise(t: number): number {
  return ramp(t, 15000, 20500);
}

/** How hard the boats sway and the mangroves bend (0 to 1): from the third part, easing off at the end. */
export function swayAmount(t: number): number {
  if (t < 9000) return 0.15 * ramp(t, 5000, 9000);
  if (t < 21000) return 0.15 + 0.85 * ramp(t, 9000, 11000);
  return 1 - 0.6 * ramp(t, 21000, 27000);
}

/** Section 46.5: the stilt walker topples (0 to 1 as it falls, from 23 s) when the Festa floods fully, then floats away. */
export function toppleAmount(t: number): number {
  return ramp(t, 23000, 24600);
}

/** How far the fallen walker has drifted (metres), from when it lies on the water. */
export function driftMetres(t: number): number {
  return Math.max(0, t - 24600) / 1000 * 4.5;
}

/** When the marker over the Festa ground (how far the water came) shows: from 24.5 s, as the water settles. */
export const MARKER_AT = 24500;
/** When the khazans' marker shows (only with a khazan built), and goes. */
export const KHAZAN_MARKER: readonly [number, number] = [17000, 21500];

/** The camera's moves: at each time (ms), a glide of `ms` to the named shot. Each starts from wherever it is. */
export const SURGE_SHOTS: readonly { at: number; shot: "mouth" | "creek" | "boats" | "khazans" | "festa"; ms: number }[] = [
  { at: 0, shot: "mouth", ms: 2600 },
  { at: 3000, shot: "creek", ms: 5600 },
  { at: 9000, shot: "boats", ms: 3200 },
  { at: 15000, shot: "khazans", ms: 3200 },
  { at: 21000, shot: "festa", ms: 3000 }
];
