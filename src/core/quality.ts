/**
 * Graphics quality: Low, Medium or High, picked automatically from the frame
 * rate unless the player chooses one.
 *
 * Auto starts at High and steps down when a stretch of play runs slowly; it
 * never steps back up on its own (so it does not flap between levels while a
 * storm plays). A choice the player makes is remembered and used as is.
 *
 * Pure: the session measures frames and applies the result.
 */
export type Quality = "low" | "medium" | "high";
export type QualityChoice = Quality | "auto";

export const QUALITY_ORDER: Quality[] = ["low", "medium", "high"];

/** Frames per second below which Auto steps down: High needs about 40, Medium about 26. */
export const STEP_DOWN_FPS: Record<Quality, number> = { high: 40, medium: 26, low: 0 };

/**
 * Section 49.1: Auto's first look. Over the first `FIRST_LOOK_SECONDS` of frames on the board, below
 * `FIRST_LOOK_LOW_FPS` Auto goes straight to Low (one recompile, not two steps a few seconds apart), and ☰ says so.
 */
export const FIRST_LOOK_LOW_FPS = 20;
export const FIRST_LOOK_SECONDS = 2;

/** Auto's verdict on its first look: Low if the first frames were too slow, else as it is. */
export function firstLookStep(current: Quality, fps: number): Quality {
  return fps < FIRST_LOOK_LOW_FPS ? "low" : current;
}

/** How many seconds of frames Auto averages before it decides. */
export const SAMPLE_SECONDS = 4;

export function nextChoice(choice: QualityChoice): QualityChoice {
  const cycle: QualityChoice[] = ["auto", "low", "medium", "high"];
  return cycle[(cycle.indexOf(choice) + 1) % cycle.length];
}

/**
 * Auto's verdict for one sample: the quality to run at after averaging
 * `fps` at `current`. Steps down one level at a time, never up.
 */
export function autoStep(current: Quality, fps: number): Quality {
  if (fps >= STEP_DOWN_FPS[current]) return current;
  const index = QUALITY_ORDER.indexOf(current);
  return QUALITY_ORDER[Math.max(0, index - 1)];
}

/** Rolling frame-rate sampler: feed it frame times, it reports an average every `SAMPLE_SECONDS`. */
export class FrameSampler {
  private frames = 0;
  private start: number | null = null;

  constructor(private readonly seconds = SAMPLE_SECONDS) {}

  /** Returns the average fps when a sample completes, else null. Gaps over half a second (a hidden tab) restart the sample. */
  frame(nowMs: number, lastMs: number | null): number | null {
    if (this.start === null || (lastMs !== null && nowMs - lastMs > 500)) {
      this.start = nowMs;
      this.frames = 0;
      return null;
    }
    this.frames++;
    const elapsed = (nowMs - this.start) / 1000;
    if (elapsed < this.seconds) return null;
    const fps = this.frames / elapsed;
    this.start = nowMs;
    this.frames = 0;
    return fps;
  }
}

/*
 * Section 51 (hotfix, owner decision of 18 December 2026): Low first, more only where the computer can take it.
 *
 * Production froze in Chrome on an Intel Iris Xe laptop (ANGLE Direct3D 11) when Play Panjim was clicked, with the GPU
 * maxed out. So every visit starts on Low, a saved choice from an earlier visit is never read (a new key, kept for this
 * visit only), and Auto steps up only with proof, never before the board is on screen and playable:
 *   - a software renderer (SwiftShader, llvmpipe) or an integrated or unknown GPU (Intel, Mali, Adreno, PowerVR,
 *     anything not known) stays on Low;
 *   - another GPU may step to Medium after 10 s at 55 fps or better on Low with no frame over 100 ms;
 *   - nothing steps to High by itself;
 *   - the extras (sharper pixels, the water's shimmer, life, landmark detail, shadows) then come one piece at a time,
 *     and a piece is dropped again if frames slow.
 * `?lite=1` forces Low whatever is chosen.
 */

/**
 * The graphics choice in ☰, kept for this visit only, in memory: each visit starts on Auto (Low), nothing is stored
 * (Section 28.2), and the choice an earlier visit saved under the old quality key is never read.
 */
export const visitGraphics: { choice: QualityChoice } = { choice: "auto" };

export type GpuClass = "software" | "integrated" | "capable";

const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|software|basic render|lavapipe/i;
const INTEGRATED_GPU = /intel|mali|adreno|powervr|img tec|videocore|vivante|tegra/i;
const CAPABLE_GPU = /nvidia|geforce|quadro|rtx|gtx|radeon|amd|apple/i;

/**
 * The renderer string's class (`WEBGL_debug_renderer_info`'s UNMASKED_RENDERER, or null where the browser hides it).
 * Only a GPU known to be capable may step up; anything unknown counts as integrated.
 */
export function gpuClass(renderer: string | null | undefined): GpuClass {
  const name = renderer ?? "";
  if (SOFTWARE_GPU.test(name)) return "software";
  if (INTEGRATED_GPU.test(name)) return "integrated";
  if (CAPABLE_GPU.test(name)) return "capable";
  return "integrated";
}

/** The quality in use: `?lite=1` forces Low; Auto is Low unless it stepped up; a player's choice as chosen. */
export function resolveQuality(options: { choice: QualityChoice; lite: boolean; auto: Quality }): Quality {
  if (options.lite) return "low";
  return options.choice === "auto" ? options.auto : options.choice;
}

/** The line ☰ shows under a Medium or High choice. */
export const HIGHER_GRAPHICS_NOTE = "Higher graphics need a stronger computer.";

export const STEP_UP_SECONDS = 10;
export const STEP_UP_FPS = 55;
/** A frame longer than this (ms) restarts the watch, and counts as a slow frame for the extras. */
export const SLOW_FRAME_MS = 100;

/**
 * Auto's step up from Low to Medium: only for a capable GPU, only on frames of the playable board (the session resets
 * the watch while the board is not ready), after `STEP_UP_SECONDS` in a row at `STEP_UP_FPS` or better with no frame
 * over `SLOW_FRAME_MS`. A gap over half a second (a hidden tab) restarts it. True once, when it is time.
 */
export class StepUpWatch {
  private start: number | null = null;
  private frames = 0;
  private fired = false;

  constructor(private readonly gpu: GpuClass) {}

  get eligible(): boolean {
    return this.gpu === "capable" && !this.fired;
  }

  /** Forgets the frames so far (the board not ready, a storm, a choice made). */
  reset(): void {
    this.start = null;
    this.frames = 0;
  }

  frame(nowMs: number, lastMs: number | null): boolean {
    if (!this.eligible) return false;
    if (this.start === null || lastMs === null || nowMs - lastMs > SLOW_FRAME_MS) {
      this.start = nowMs;
      this.frames = 0;
      return false;
    }
    this.frames++;
    const elapsed = (nowMs - this.start) / 1000;
    if (elapsed < STEP_UP_SECONDS) return false;
    const fps = this.frames / elapsed;
    if (fps >= STEP_UP_FPS) {
      this.fired = true;
      return true;
    }
    // Not fast enough: watch the next stretch.
    this.start = nowMs;
    this.frames = 0;
    return false;
  }
}

/** The extras above Low, in the order they load. */
export type Extra = "pixels" | "shimmer" | "life" | "detail" | "shadows";
export const EXTRAS: readonly Extra[] = ["pixels", "shimmer", "life", "detail", "shadows"];

/** What a quality draws: its pixel ratio cap and shadow map size (0: none) once every extra has loaded. */
export function extrasFor(quality: Quality): readonly Extra[] {
  return quality === "low" ? [] : EXTRAS;
}

/** Milliseconds between two pieces; a piece is judged over this long after it loads. */
export const EXTRA_GAP_MS = 2000;
/** Below this frame rate over a piece's window, or with two frames over `SLOW_FRAME_MS`, the piece is dropped. */
export const EXTRA_KEEP_FPS = 40;

/**
 * Loads the extras one piece at a time and drops a piece again if frames slow after it. Fed only frames of the
 * playable board (the session resets it meanwhile). `drops`: whether a slow piece is dropped (Auto) or kept (a
 * player's own choice).
 */
export class ExtrasLadder {
  readonly on = new Set<Extra>();
  private readonly blocked = new Set<Extra>();
  private target: readonly Extra[] = [];
  private windowStart: number | null = null;
  private frames = 0;
  private slowFrames = 0;
  private last: Extra | null = null;

  constructor(private drops = true) {}

  /** A new target (the quality changed). Extras not in it go at once; the others load one at a time. */
  setTarget(extras: readonly Extra[], drops: boolean): Extra[] {
    this.drops = drops;
    this.target = extras;
    const gone = [...this.on].filter((e) => !extras.includes(e));
    for (const e of gone) this.on.delete(e);
    this.blocked.clear();
    this.last = null;
    this.reset();
    return gone;
  }

  reset(): void {
    this.windowStart = null;
    this.frames = 0;
    this.slowFrames = 0;
  }

  get complete(): boolean {
    return this.target.every((e) => this.on.has(e) || this.blocked.has(e));
  }

  /** One frame. Returns the piece to add or to drop, if any. */
  frame(nowMs: number, lastMs: number | null): { add?: Extra; drop?: Extra } {
    if (this.complete && this.last === null) return {};
    if (this.windowStart === null || lastMs === null || nowMs - lastMs > 500) {
      this.windowStart = nowMs;
      this.frames = 0;
      this.slowFrames = 0;
      return {};
    }
    this.frames++;
    if (nowMs - lastMs > SLOW_FRAME_MS) this.slowFrames++;
    const elapsed = nowMs - this.windowStart;
    const fps = (this.frames * 1000) / Math.max(1, elapsed);
    const slow = this.slowFrames >= 2 || (elapsed >= EXTRA_GAP_MS && fps < EXTRA_KEEP_FPS);
    if (slow && this.drops && !this.last) {
      // Slow before a new piece: wait for a better stretch.
      this.reset();
      return {};
    }
    if (slow && this.last && this.drops) {
      const drop = this.last;
      this.on.delete(drop);
      this.blocked.add(drop);
      this.last = null;
      // Nothing more loads after a slow piece.
      for (const e of this.target) if (!this.on.has(e)) this.blocked.add(e);
      this.reset();
      return { drop };
    }
    if (elapsed < EXTRA_GAP_MS) return {};
    // The window passed well (or the player's choice keeps what is slow): the next piece.
    this.last = null;
    this.reset();
    const next = this.target.find((e) => !this.on.has(e) && !this.blocked.has(e));
    if (!next) return {};
    this.on.add(next);
    this.last = next;
    return { add: next };
  }
}
