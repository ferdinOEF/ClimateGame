/**
 * Maya, the field guide: a naturalist from the Goan coast who lives in the
 * bottom-left corner of the HUD and says one short, specific thing at a time.
 *
 * Drawn as a few layers and animated with CSS: no textures, no 3D, nothing to
 * load. Her look is an original design for this game (mayaArt.ts): a young
 * Goan field researcher with shoulder-length curly hair, a teal field shirt,
 * olive cargo trousers and binoculars. In the HUD she is shown whole, head to
 * boots, without her pack (the level brief and the Aftermath show her with
 * it), at MAYA_SCALE of her natural size, bubble and badge included.
 *
 * STATES. Each is a class on the root; CSS moves her arms, face and props:
 *   idle      blinks and breathes
 *   greeting  waves
 *   tip       points
 *   explains  a lightbulb
 *   warning   arms up, an alert badge
 *   worried   brows up, a sweat drop
 *   celebrates arms up, stars
 * She animates in place and never moves: with prefers-reduced-motion every
 * animation is switched off in CSS and the states stay as still poses.
 *
 * HOW SHE TALKS. Lines queue and never overlap. The controller decides when
 * she may speak (at most one line per moment, never mid-build, never over a
 * modal) and calls `next()`; Maya shows the next line, which fades by itself
 * after about 6 s, a bar running out under it, paused while the pointer is on
 * it (Section 48.6: no Got it), or closes when the player builds or a storm or
 * an urgent line takes its place, leaving a short shield where it was. Only
 * a guided step (`sticky`) waits for its click. Each line is
 * spoken once per session unless the player reopens it from the Field Guide.
 * The bubble is real text in an `aria-live="polite"` region.
 *
 * WHERE SHE STANDS. In one place, her home in the bottom-left corner
 * (Section 34c.2; mayaLayout.ts HOME_MARGIN), placed by a fixed CSS rule: not travelling to a
 * tile for a warning, not searching for a free spot, not following the
 * camera. If something would cover her home, that element moves. Only her
 * bubble is placed, beside her, and only when the page size or a HUD element
 * it must clear changes: nothing else on the page makes her lay out again.
 */
import { openSources } from "../sourcesScreen";
import { BADGE_PX, HOME_MARGIN, MAYA_SCALE, MINIMISE_PX, figureSize, homeRect, placeBubble, screenTier, type Rect } from "./mayaLayout";
import { TORSO_PX, headUrl, torsoUrl, type MayaExpression } from "./mayaArt";

export type MayaState = "idle" | "greeting" | "tip" | "explains" | "warning" | "worried" | "celebrates";

export interface MayaLine {
  id: string;
  text: string;
  state: MayaState;
  /** Skips the queue: warnings go first. */
  urgent?: boolean;
  /** Say it even if it was already said this session (reopened from the Field Guide). */
  force?: boolean;
  /** Runs when the line is shown (a warning's camera glide, a discovery counted). */
  onShow?: () => void;
  /** A game rule, not a fact about the world: the bubble says so ("Game rule"). */
  rule?: boolean;
  /**
   * Section 34b.2: a passing line (a storm's phases, the calm after it, the replay): no Got it, and it closes by itself
   * once read. Every other line has Got it and stays until Got it, a build, a storm or the next urgent line.
   */
  hint?: boolean;
  /**
   * A discovery (nuggetPopup.ts): the bubble shows its running count under
   * the line ("2 of 21"), and a Source button when it has a `credit`. It
   * waits behind a warning but goes ahead of ordinary tips.
   */
  fact?: { id: string; credit?: string; progress: () => string };
  /** Section 39.4: a second line in bold, under the text ("Click the glowing tile."). */
  bold?: string;
  /** Section 39.4: the guided start's footer: dots, "Step 1 of 2" and "Skip the help". */
  steps?: { at: number; of: number; onSkip: () => void };
  /** Section 39.4: no Got it and no timer; it stays until it is replaced (the guided start's steps). */
  sticky?: boolean;
  /** Section 39.4: runs when the line closes (Got it, a build, a storm, a newer line). */
  onDismiss?: () => void;
}

/** Her HUD figure: head to boots, filling her box (whose size, in whole pixels, is set from MAYA_SCALE and the screen's tier). */
/** Section 48.6: her torso's picture for each state (the full figure's four expressions, cropped). */
const STATE_EXPRESSION: Record<MayaState, MayaExpression> = {
  idle: "greet",
  greeting: "greet",
  tip: "greet",
  explains: "greet",
  warning: "warn",
  worried: "alarm",
  celebrates: "happy"
};

/** Her figure's box on a screen of this size, in whole pixels. */
function figureFor(viewport: { w: number; h: number }): { w: number; h: number } {
  // Section 48.6: 140 x 176 px on a desktop screen; smaller only in a phone sized window.
  const tier = viewport.w <= 700 ? 0.68 : 1;
  return { w: Math.round(TORSO_PX.w * tier), h: Math.round(TORSO_PX.h * tier) };
}

/** How often, while a line is up, the HUD is checked for anything that moved without a change the observer sees (a card sliding into place). */
const POLL_MS = 400;
/**
 * Section 30b: a placed bubble moves at most once in this long, and only to a spot that has held this long
 * (`SETTLE_MS`), so something on screen for a frame or two never makes it jump; the new spot fades in.
 */
export const MOVE_GAP_MS = 1000;
export const SETTLE_MS = 250;
/** Section 34b.2: how long the shield stays where a bubble closed by itself. */
export const SHIELD_MS = 500;

/**
 * Where a new line waits. Warnings (urgent) go first; a discovery goes after
 * them and ahead of ordinary tips, so it is said while it is news, never
 * ahead of a hazard warning; everything else queues in order.
 */
export function insertLine(queue: MayaLine[], line: MayaLine): void {
  if (line.urgent) {
    queue.unshift(line);
    return;
  }
  if (line.fact) {
    const at = queue.findIndex((queued) => !queued.urgent && !queued.fact);
    if (at >= 0) queue.splice(at, 0, line);
    else queue.push(line);
    return;
  }
  queue.push(line);
}

/**
 * Section 48.6 (owner decision of 17 December 2026): every line fades by itself, with a bar that runs out, after
 * about 6 s, longer for a long line; it pauses while the pointer or the keyboard is on her bubble. No Got it. Only a
 * line that waits for a click (the guided start's steps, `sticky`) stays.
 */
export const FADE_MIN_MS = 6000;
export const FADE_MAX_MS = 15000;
export function fadeMs(text: string): number {
  return Math.min(FADE_MAX_MS, Math.max(FADE_MIN_MS, 1500 + text.length * 55));
}

/**
 * Everything on screen her bubble must keep clear of. Read fresh on every
 * layout, so a card that appears, grows or collapses is allowed for. The two
 * HUD panels (hudPanels.ts) stand for everything in them: the status cluster,
 * the coin jar, the Field Guide button, and the settings toggles; shut, a panel
 * is just its small button.
 */
export const HUD_OBSTACLES = [
  ".hud-panel",
  // Section 38.2: "Back to your result", bottom centre, while the finished board shows.
  ".result-return",
  // Section 33b: the HUD card, top right since Section 34c.2, at its full size (status, ? and ☰, and the objective).
  ".panjim-clock",
  // ☰'s menu, open: it hangs below the card, outside its box.
  ".hud-panel-body:not([hidden])",
  ".map-corner",
  ".empty-prompt",
  ".era-banner",
  ".build-popover",
  ".hud-tooltip",
  ".field-guide-toast",
  ".field-guide-card",
  ".result-cards",
  ".brief-card",
  // Section 39.3: How to play, in the start popup's place.
  ".howto-card",
  ".replay-card",
  // Section 16 B6: a note beside a tile (Section 30.11: broken or cracked with age).
  ".map-note.beside",
  // Section 30.10: Speed up, bottom centre while a storm or its replay plays (its Tutorial hint just above it).
  ".speed-up:not([hidden])",
  // Section 48.6: the arrow at the edge of the screen toward a place she named.
  ".edge-arrow:not([hidden])",
  // Section 48.7: the storm's banner and Skip to result.
  ".storm-banner:not([hidden])",
  ".storm-skip:not([hidden])"
];

export class Maya {
  readonly el: HTMLElement;
  private readonly figure: HTMLElement;
  private readonly bubble: HTMLElement;
  private readonly textEl: HTMLElement;
  private readonly factEl: HTMLElement;
  private readonly countEl: HTMLElement;
  private readonly ruleEl: HTMLElement;
  private readonly sourceEl: HTMLButtonElement;
  /** Section 48.6: the bar that runs out as her line fades. */
  private readonly fadeEl: HTMLElement;
  /** Section 48.6: the time left on the current line's fade, and when its timer last started. */
  private fadeLeft = 0;
  private fadeFrom = 0;
  private readonly boldEl: HTMLElement;
  private readonly stepsEl: HTMLElement;
  private readonly badge: HTMLButtonElement;
  private readonly queue: MayaLine[] = [];
  /** Lines already spoken this session, by id. */
  private readonly spoken = new Set<string>();
  private current: MayaLine | null = null;
  private hideTimer = 0;
  private holding = false;
  private state: MayaState = "idle";
  private muted: boolean;
  private minimised = false;
  private readonly abort = new AbortController();
  private readonly observer: MutationObserver;
  private readonly resizeObserver: ResizeObserver | null;
  /** The HUD elements the observer watches (the ones in HUD_OBSTACLES), so nothing else on the page can make her lay out. */
  private readonly watched = new Set<Element>();
  /** Her figure's box now, in whole pixels (from the page size and MAYA_SCALE). */
  private figureBox = { w: 0, h: 0 };
  /** Where her bubble was last put, so an unchanged spot is not written again. */
  private bubbleAt = "";
  private layoutDirty = true;
  /** A line was held back because no bubble spot was free. */
  private heldBack = false;
  /** Test-only: lines stay up until dismissed, so a slow headless page cannot time them out mid-measurement. */
  holdLines = false;
  private readonly heightCache = new Map<string, number>();
  private heightCacheKey = "";
  private lastPollMs = 0;
  private obstacleKey = "";
  /** Section 30b: the pointer is over her figure or her bubble; while it is, the bubble does not move. */
  private pointerOver = false;
  /** Section 30b: when the bubble last moved, and the spot a re-layout found that is waiting to settle. */
  private lastMoveMs = -Infinity;
  private pendingSpot: { key: string; since: number } | null = null;
  /** Section 30b: a held move is looked at again at this time, not every frame. */
  private deferUntil = 0;
  /** Called when a line is shown: the Field Guide records it. */
  onSpoken: ((line: MayaLine) => void) | null = null;

  constructor(private readonly container: HTMLElement, options: { muted: boolean; reducedMotion?: boolean }) {
    this.muted = options.muted;
    this.el = document.createElement("div");
    this.el.className = "maya state-idle";
    // The one scale and the figure's box, for panjim.css (every size of hers is a multiple of --maya-scale).
    this.el.style.setProperty("--maya-scale", String(MAYA_SCALE));
    this.el.style.setProperty("--maya-home", `${HOME_MARGIN}px`);
    this.el.style.setProperty("--maya-badge", `${BADGE_PX}px`);
    this.el.style.setProperty("--maya-minimise", `${MINIMISE_PX}px`);
    if (options.reducedMotion) this.el.classList.add("reduced-motion");
    this.el.innerHTML = `
      <div class="maya-figure-wrap"><img class="maya-figure maya-torso-crop" src="${torsoUrl()}" width="${TORSO_PX.w}" height="${TORSO_PX.h}" alt="" draggable="false"><button type="button" class="maya-minimise" aria-label="Minimise Maya">&minus;</button></div>
      <div class="maya-bubble side-right" role="status" aria-live="polite" hidden>
        <span class="maya-name">Maya</span>
        <p class="maya-text"></p>
        <p class="maya-bold" hidden></p>
        <div class="maya-fact" hidden>
          <span class="maya-count"></span>
          <span class="maya-rule" hidden>Game rule</span>
          <button type="button" class="maya-source" hidden>Source</button>
        </div>
        <span class="maya-timer" aria-hidden="true"><i></i></span>
        <div class="maya-steps" hidden>
          <span class="maya-dots" aria-hidden="true"></span>
          <span class="maya-step"></span>
          <button type="button" class="maya-skip">Skip the help</button>
        </div>
      </div>
      <button type="button" class="maya-badge" aria-label="Show Maya" hidden>
        <img class="maya-badge-face" src="${headUrl()}" width="44" height="44" alt="" draggable="false">
      </button>`;
    this.figure = this.el.querySelector(".maya-figure-wrap")!;
    this.bubble = this.el.querySelector(".maya-bubble")!;
    this.textEl = this.el.querySelector(".maya-text")!;
    this.boldEl = this.el.querySelector(".maya-bold")!;
    this.stepsEl = this.el.querySelector(".maya-steps")!;
    this.el.querySelector(".maya-skip")!.addEventListener("click", (event) => {
      event.stopPropagation();
      this.current?.steps?.onSkip();
      // Section 49.6: the button goes with the steps; focus moves on to the game's next control, never the page body.
      requestAnimationFrame(() => {
        const active = document.activeElement;
        if (active && active !== document.body && (active as HTMLElement).offsetParent !== null) return;
        const next = [...document.querySelectorAll<HTMLElement>(".objectives-panel button, .objectives-panel [tabindex='0'], .panjim-hud button, .hud-corner button")].find((el) => el.offsetParent !== null && !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true");
        if (!next) this.bubble.tabIndex = -1;
        (next ?? this.bubble).focus({ preventScroll: true });
      });
    });
    this.factEl = this.el.querySelector(".maya-fact")!;
    this.countEl = this.el.querySelector(".maya-count")!;
    this.ruleEl = this.el.querySelector(".maya-rule")!;
    this.sourceEl = this.el.querySelector(".maya-source")!;
    this.sourceEl.addEventListener("click", (event) => {
      event.stopPropagation();
      const fact = this.current?.fact;
      this.dismiss();
      if (fact) openSources(fact.id);
    });
    // A line waits while the pointer or keyboard focus is in the bubble, so its Source can be reached and read.
    const hold = (on: boolean): void => {
      this.holding = on;
      if (on) this.pauseFade();
      else this.resumeFade(4000);
    };
    this.bubble.addEventListener("pointerenter", () => hold(true));
    this.bubble.addEventListener("pointerleave", () => hold(false));
    // Section 30b: while the pointer is on her or her bubble, nothing moves the bubble out from under it.
    for (const part of [this.bubble, this.figure]) {
      part.addEventListener("pointerenter", () => (this.pointerOver = true));
      part.addEventListener("pointerleave", (event) => {
        const to = event.relatedTarget as Node | null;
        if (!to || !(this.bubble.contains(to) || this.figure.contains(to))) this.pointerOver = false;
      });
    }
    this.bubble.addEventListener("focusin", () => hold(true));
    this.bubble.addEventListener("focusout", () => hold(false));
    this.badge = this.el.querySelector(".maya-badge")!;
    this.fadeEl = this.el.querySelector(".maya-timer")!;
    this.el.querySelector(".maya-minimise")!.addEventListener("click", (event) => {
      event.stopPropagation();
      this.setMinimised(true);
    });
    this.badge.addEventListener("click", (event) => {
      event.stopPropagation();
      this.setMinimised(false);
    });
    // Esc with nothing else open closes her line (Section 34b.8: the session's Esc handler; it no longer asks to leave).
    // The page changed size: her box is worked out again (whole pixels), and her bubble is placed again.
    const resized = (): void => {
      this.applyFigureSize();
      this.layoutDirty = true;
      // Text may reflow at another size: measure again.
      this.heightCache.clear();
    };
    if (typeof ResizeObserver === "function") {
      this.resizeObserver = new ResizeObserver(resized);
      this.resizeObserver.observe(container);
    } else {
      this.resizeObserver = null;
      window.addEventListener("resize", resized, { signal: this.abort.signal });
    }
    // Only the HUD elements her bubble must clear are watched: when one appears,
    // hides, grows or moves, the bubble is placed again. Nothing else in the page
    // counts (the map's labels, the storm's words and the camera change on
    // every frame), and her own changes are never seen.
    this.observer = new MutationObserver(() => {
      this.layoutDirty = true;
    });
    this.watchHud();
    // New HUD elements are added to the container itself.
    this.observer.observe(container, { childList: true });
    for (const part of [this.bubble, this.badge, this.el.querySelector(".maya-minimise")!]) {
      part.addEventListener("pointerdown", (event) => event.stopPropagation());
    }
    container.appendChild(this.el);
    this.applyFigureSize();
    this.setState("idle");
  }

  /** Works out her figure's box for this page size, in whole pixels, and tells the CSS. */
  private applyFigureSize(): void {
    const viewport = { w: this.container.clientWidth, h: this.container.clientHeight };
    if (viewport.w < 50 || viewport.h < 50) return;
    const box = figureFor(viewport);
    if (box.w === this.figureBox.w && box.h === this.figureBox.h) return;
    this.figureBox = box;
    this.el.style.setProperty("--maya-fig-w", `${box.w}px`);
    this.el.style.setProperty("--maya-fig-h", `${box.h}px`);
  }

  /** Starts watching any HUD element not watched yet (and forgets the ones that have gone). */
  private watchHud(): void {
    for (const el of this.watched) if (!el.isConnected) this.watched.delete(el);
    for (const el of Array.from(this.container.querySelectorAll(HUD_OBSTACLES.join(",")))) {
      if (this.watched.has(el) || this.el.contains(el)) continue;
      this.watched.add(el);
      this.observer.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class", "style"] });
    }
  }

  /** True while a line is up. */
  get speaking(): boolean {
    return this.current !== null;
  }

  get currentLine(): MayaLine | null {
    return this.current;
  }

  get isMuted(): boolean {
    return this.muted;
  }

  get isMinimised(): boolean {
    return this.minimised;
  }

  /** Whether a line with this id has been said this session. */
  hasSaid(id: string): boolean {
    return this.spoken.has(id);
  }

  /** Lines waiting to be said. */
  get pending(): number {
    return this.queue.length;
  }

  /**
   * Queues a line. Ignored if it was already said this session (unless
   * `force`) or is already waiting. Urgent lines (warnings) go to the front.
   */
  say(line: MayaLine): void {
    if (!line.force && this.spoken.has(line.id)) return;
    if (this.queue.some((queued) => queued.id === line.id) || this.current?.id === line.id) return;
    insertLine(this.queue, line);
    this.el.classList.toggle("has-pending", this.queue.length > 0);
  }

  /** Drops any queued line whose id matches (a warning that no longer applies). */
  withdraw(predicate: (line: MayaLine) => boolean): void {
    for (let i = this.queue.length - 1; i >= 0; i--) if (predicate(this.queue[i])) this.queue.splice(i, 1);
  }

  /** The next line she would say, without saying it. */
  peek(): MayaLine | null {
    return this.queue[0] ?? null;
  }

  /**
   * Says the next queued line now, if there is one and she is free; with `pick`, the first queued line it allows
   * (Section 34b.2: a tip held to one a year lets a line behind it go first). Returns true if she spoke.
   */
  next(pick?: (line: MayaLine) => boolean): boolean {
    if (this.current || this.muted || this.minimised || this.tucked) return false;
    const at = pick ? this.queue.findIndex(pick) : 0;
    if (at < 0 || at >= this.queue.length) return false;
    const [line] = this.queue.splice(at, 1);
    this.show(line);
    return true;
  }

  /** Section 34b (owner, 28 October): her bubble has stepped aside for an open build menu or tile card. */
  private tucked = false;

  /**
   * Section 34b (owner, 28 October): while a build menu or tile card is open her bubble steps aside (only her figure
   * shows, as with Minimise for the bubble) and comes back as it was when the menu closes, unless Got it was pressed.
   * A passing line's timer waits meanwhile; no new line starts.
   */
  setTucked(on: boolean): void {
    if (on === this.tucked) return;
    this.tucked = on;
    this.el.classList.toggle("tucked", on);
    if (!this.current) return;
    this.bubble.hidden = on;
    if (on) {
      this.pauseFade();
      // A hidden bubble never hears the pointer leave it: it starts afresh when it comes back.
      this.holding = false;
      this.pointerOver = false;
    } else {
      this.resumeFade(4000);
      this.bubbleAt = "";
      this.layoutDirty = true;
    }
  }

  get isTucked(): boolean {
    return this.tucked;
  }

  /** The queued lines, in order, without saying any (Section 34b.2: the director picks the one it may say). */
  get queued(): readonly MayaLine[] {
    return this.queue;
  }

  private show(line: MayaLine): void {
    this.current = line;
    this.spoken.add(line.id);
    this.textEl.textContent = line.text;
    this.boldEl.textContent = line.bold ?? "";
    this.boldEl.hidden = !line.bold;
    this.renderSteps(line);
    this.bubble.hidden = false;
    this.el.classList.add("talking");
    this.el.classList.toggle("has-pending", this.queue.length > 0);
    this.setState(line.state);
    line.onShow?.();
    this.renderFact(line);
    // Section 48.6: every line fades by itself but a guided step (sticky), which waits for its click.
    this.fadeEl.hidden = !!line.sticky;
    window.clearTimeout(this.hideTimer);
    this.holding = false;
    if (!this.holdLines) this.armHide(line);
    this.onSpoken?.(line);
    this.layout();
  }

  /** Section 39.4: the guided start's footer (a dot per step, the step's own filled), or nothing. */
  private renderSteps(line: MayaLine): void {
    const steps = line.steps;
    this.stepsEl.hidden = !steps;
    if (!steps) return;
    const dots = this.stepsEl.querySelector(".maya-dots")!;
    dots.innerHTML = Array.from({ length: steps.of }, (_, i) => `<i class="${i + 1 === steps.at ? "on" : ""}"></i>`).join("");
    this.stepsEl.querySelector(".maya-step")!.textContent = `Step ${steps.at} of ${steps.of}`;
  }

  /** The footer under a discovery or a rule: its count, "Game rule", a Source button. Nothing for an ordinary line. */
  private renderFact(line: MayaLine): void {
    const fact = line.fact;
    this.countEl.textContent = fact ? fact.progress() : "";
    this.countEl.hidden = !fact;
    this.ruleEl.hidden = !line.rule;
    this.sourceEl.hidden = !fact?.credit;
    if (fact?.credit) {
      this.sourceEl.setAttribute("aria-label", `Source: ${fact.credit}`);
      this.sourceEl.title = fact.credit;
    }
    this.factEl.hidden = !fact && !line.rule;
  }

  /** Section 48.6: a line's fade, from the start (never for a guided step). */
  private armHide(line: MayaLine): void {
    window.clearTimeout(this.hideTimer);
    if (line.sticky) return;
    this.fadeLeft = fadeMs(line.text);
    this.fadeEl.style.setProperty("--maya-timer-ms", `${this.fadeLeft}ms`);
    // The bar starts again from full: its animation is restarted.
    this.fadeEl.classList.remove("running");
    void this.fadeEl.offsetWidth;
    this.fadeEl.classList.add("running");
    this.startFade();
  }

  private startFade(): void {
    window.clearTimeout(this.hideTimer);
    this.fadeFrom = performance.now();
    this.bubble.classList.remove("paused");
    this.hideTimer = window.setTimeout(() => this.dismiss(true), this.fadeLeft);
  }

  /** Section 48.6: the pointer or the keyboard is on her bubble, or a menu tucked it: the fade waits, its bar too. */
  private pauseFade(): void {
    if (!this.hideTimer) return;
    window.clearTimeout(this.hideTimer);
    this.hideTimer = 0;
    this.fadeLeft = Math.max(0, this.fadeLeft - (performance.now() - this.fadeFrom));
    this.bubble.classList.add("paused");
  }

  /** The fade goes on, with at least `minMs` left so a line the player just let go of can still be read. */
  private resumeFade(minMs: number): void {
    const line = this.current;
    if (!line || line.sticky || this.holdLines || this.holding || this.tucked || this.hideTimer) return;
    if (this.fadeLeft < minMs) {
      this.fadeLeft = minMs;
      this.fadeEl.style.setProperty("--maya-timer-ms", `${minMs}ms`);
      this.fadeEl.classList.remove("running");
      void this.fadeEl.offsetWidth;
      this.fadeEl.classList.add("running");
    }
    this.startFade();
  }

  /**
   * Section 34b.2: after a bubble closed by itself, a transparent shield over where it was takes clicks for
   * `SHIELD_MS`, so a click aimed at it does not land on the board under it.
   */
  private shield(): void {
    const box = this.container.getBoundingClientRect();
    const r = this.bubble.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    const el = document.createElement("div");
    el.className = "maya-shield";
    el.setAttribute("aria-hidden", "true");
    el.style.left = `${r.left - box.left}px`;
    el.style.top = `${r.top - box.top}px`;
    el.style.width = `${r.width}px`;
    el.style.height = `${r.height}px`;
    for (const type of ["pointerdown", "pointerup", "click"]) el.addEventListener(type, (event) => event.stopPropagation());
    this.container.appendChild(el);
    window.setTimeout(() => el.remove(), SHIELD_MS);
  }

  /** Closes the current line (`byItself`: its own timer closed it, Section 34b.2). */
  dismiss(byItself = false): void {
    window.clearTimeout(this.hideTimer);
    this.hideTimer = 0;
    this.bubble.classList.remove("paused");
    this.fadeEl.classList.remove("running");
    if (!this.current) return;
    if (byItself) this.shield();
    const closed = this.current;
    this.current = null;
    this.bubble.hidden = true;
    this.el.classList.remove("talking");
    this.setState("idle");
    // Section 30b: the next line is placed at once, wherever it fits; the pointer counts as on her only if it is on her figure.
    this.pointerOver = this.figure.matches(":hover");
    this.bubbleAt = "";
    this.pendingSpot = null;
    this.bubble.classList.remove("moved");
    this.layoutDirty = true;
    closed.onDismiss?.();
  }

  /** Silences her lines (M). The heat and everything else carry on. */
  /** Section 30.12: the text size changed (Larger text): her bubble is measured and placed again. */
  textResized(): void {
    this.heightCache.clear();
    this.layoutDirty = true;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.el.classList.toggle("muted", muted);
    if (muted) this.dismiss();
  }

  /** Collapses her to a small badge in a free corner, or brings her back. */
  setMinimised(minimised: boolean): void {
    if (minimised === this.minimised) return;
    this.minimised = minimised;
    // Section 30b: her figure hides under the pointer when she is minimised; the freeze goes with it.
    this.pointerOver = false;
    if (minimised) this.dismiss();
    this.el.classList.toggle("minimised", minimised);
    this.figure.hidden = minimised;
    this.badge.hidden = !minimised;
    (minimised ? this.badge : (this.el.querySelector(".maya-minimise") as HTMLElement)).focus({ preventScroll: true });
  }

  /** Sets a pose without a line (the Aftermath's celebrate or worried). */
  setState(state: MayaState): void {
    this.el.classList.remove(`state-${this.state}`);
    this.state = state;
    this.el.classList.add(`state-${state}`);
    const img = this.figure.querySelector<HTMLImageElement>(".maya-torso-crop");
    const src = torsoUrl(STATE_EXPRESSION[state]);
    if (img && img.getAttribute("src") !== src) img.src = src;
  }

  /** The rectangles of every other HUD element, in container pixels. */
  obstacles(): Rect[] {
    const box = this.container.getBoundingClientRect();
    const rects: Rect[] = [];
    // Section 30b: a tooltip on one of her own controls ("Got it") is about her, never something to clear.
    const ownTips = new Set(Array.from(this.el.querySelectorAll("[aria-describedby]")).flatMap((el) => (el.getAttribute("aria-describedby") ?? "").split(/\s+/)));
    for (const el of Array.from(this.container.querySelectorAll<HTMLElement>(HUD_OBSTACLES.join(",")))) {
      if (this.el.contains(el) || el.closest("[hidden]")) continue;
      if (el.matches(".hud-tooltip") && el.id && ownTips.has(el.id)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (getComputedStyle(el).visibility === "hidden" || getComputedStyle(el).display === "none") continue;
      rects.push({ x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height });
    }
    return rects;
  }

  /** Her figure's and bubble's rectangles now, in container pixels (for the layout tests). */
  rects(): { figure: Rect | null; bubble: Rect | null; badge: Rect | null } {
    const box = this.container.getBoundingClientRect();
    const rel = (el: HTMLElement): Rect | null => {
      if (el.hidden) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 ? { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height } : null;
    };
    return { figure: rel(this.figure), bubble: rel(this.bubble), badge: rel(this.badge) };
  }

  /**
   * Places her bubble beside her figure, clear of everything else (see
   * mayaLayout.ts). Her figure is not placed: it stands at home by a fixed
   * CSS rule, and the bubble works around it. With no line up there is nothing
   * to place.
   */
  private layout(): void {
    this.layoutDirty = false;
    if (this.minimised || this.tucked || !this.current) return;
    // Section 30b: frozen while the pointer is on her or her bubble (it is laid out again once the pointer leaves).
    if (this.pointerOver && this.bubbleAt !== "") {
      this.layoutDirty = true;
      return;
    }
    const viewport = { w: this.container.clientWidth, h: this.container.clientHeight };
    if (viewport.w < 50 || viewport.h < 50 || this.figureBox.w === 0) return;
    this.watchHud();
    const obstacles = this.obstacles();
    this.obstacleKey = obstacles.map((o) => `${o.x},${o.y},${o.w},${o.h}`).join("|");
    this.placeBubble(homeRect(this.figureBox, viewport), obstacles, viewport);
  }

  private placeBubble(figure: Rect, obstacles: Rect[], viewport: { w: number; h: number }): void {
    // Section 30b: the search tries widths (and the compact look) on the live bubble; whenever it ends without a
    // move, they are put back, so the bubble never changes shape where it stands.
    const keptWidth = this.bubble.style.width;
    const keptCompact = this.bubble.classList.contains("compact");
    const putBack = (): void => {
      this.bubble.style.width = keptWidth;
      this.bubble.classList.toggle("compact", keptCompact);
    };
    // Heights by width for this line (and look), so a re-layout does not force a reflow per candidate.
    const cacheKey = `${this.textEl.textContent ?? ""}|${this.boldEl.textContent ?? ""}|${this.stepsEl.hidden}|${this.fadeEl.hidden}|${this.factEl.hidden}|${this.sourceEl.hidden}|${this.ruleEl.hidden}`;
    if (this.heightCacheKey !== cacheKey) {
      this.heightCache.clear();
      this.heightCacheKey = cacheKey;
    }
    const measure = (width: number): number => {
      const key = `${width}|${this.bubble.classList.contains("compact")}`;
      const cached = this.heightCache.get(key);
      if (cached !== undefined) return cached;
      this.bubble.style.width = `${width}px`;
      const height = this.bubble.offsetHeight;
      this.heightCache.set(key, height);
      return height;
    };
    this.bubble.classList.remove("compact");
    let spot = placeBubble(figure, measure, obstacles, viewport);
    if (!spot) {
      this.bubble.classList.add("compact");
      spot = placeBubble(figure, measure, obstacles, viewport, 260);
    }
    // Section 30b: a bubble already up changes only for a state that holds (SETTLE_MS), at most once a MOVE_GAP_MS.
    const placed = this.bubbleAt !== "";
    const key = spot ? `${spot.rect.x},${spot.rect.y},${spot.rect.w},${spot.side}` : "none";
    if (placed && key !== this.bubbleAt) {
      const now = performance.now();
      if (this.pendingSpot?.key !== key) this.pendingSpot = { key, since: now };
      if (now - this.pendingSpot.since < SETTLE_MS || now - this.lastMoveMs < MOVE_GAP_MS) {
        putBack();
        this.deferUntil = Math.max(this.pendingSpot.since + SETTLE_MS, this.lastMoveMs + MOVE_GAP_MS);
        this.layoutDirty = true;
        return;
      }
    }
    this.pendingSpot = null;
    if (!spot && placed) {
      // Section 34b.2: a line already up stays where it is (it was taken down and said again later, so a player saw
      // the same fact twice).
      putBack();
      return;
    }
    if (!spot) {
      // No room anywhere beside her: hold the line back and try again when something moves. She does not move.
      const line = this.current!;
      this.current = null;
      this.spoken.delete(line.id);
      window.clearTimeout(this.hideTimer);
      this.bubble.hidden = true;
      this.el.classList.remove("talking");
      this.queue.unshift(line);
      this.heldBack = true;
      this.bubbleAt = "";
      this.bubble.classList.remove("moved");
      return;
    }
    // Only a changed spot is written.
    const at = key;
    if (at === this.bubbleAt) {
      putBack();
      return;
    }
    this.bubbleAt = at;
    // Section 30b: the once-a-second count starts when a line first appears, too.
    if (!placed) this.lastMoveMs = performance.now();
    if (placed) {
      // Section 30b: a move fades in at its new spot (never a jump for a frame).
      this.lastMoveMs = performance.now();
      this.bubble.classList.remove("moved");
      void this.bubble.offsetWidth;
      this.bubble.classList.add("moved");
    }
    this.bubble.style.width = `${spot.rect.w}px`;
    this.bubble.style.left = `${spot.rect.x}px`;
    this.bubble.style.top = `${spot.rect.y}px`;
    this.bubble.classList.remove("side-right", "side-above");
    this.bubble.classList.add(`side-${spot.side}`);
  }

  /**
   * Called every frame, and does nothing unless something changed: the page
   * changed size, or a HUD element her bubble must clear appeared, hid, grew
   * or moved. At most one layout a frame, and none at all while no line is up.
   */
  frame(nowMs: number): void {
    const waiting = this.current !== null || this.heldBack;
    // Something can slide into place with no change the observer sees: while she is talking, look now and then.
    if (waiting && nowMs - this.lastPollMs > POLL_MS) {
      this.lastPollMs = nowMs;
      this.watchHud();
      const key = this.obstacles().map((o) => `${o.x},${o.y},${o.w},${o.h}`).join("|");
      if (key !== this.obstacleKey) this.layoutDirty = true;
    }
    if (!this.layoutDirty) return;
    // Section 30b: a held move waits for its time.
    if (nowMs < this.deferUntil) return;
    if (!waiting) {
      this.layoutDirty = false;
      return;
    }
    this.layout();
    // A line held back for lack of room gets another try once things move.
    if (this.heldBack && !this.current) {
      this.heldBack = false;
      this.next();
    }
  }

  dispose(): void {
    window.clearTimeout(this.hideTimer);
    this.observer.disconnect();
    this.resizeObserver?.disconnect();
    this.abort.abort();
    this.el.remove();
  }
}
