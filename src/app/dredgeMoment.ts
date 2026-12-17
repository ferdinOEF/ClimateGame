import type { CreekVisual } from "@render/creekVisual";
import type { CreekChip } from "@ui/panjim/creekChip";

/**
 * Section 48.4 (screen 14): the Dredge and clean moment, five seconds, so players see what dredging does. The camera
 * frames the whole creek, then goes back to where the player was. A Skip button stays in the corner.
 *
 *   0 to 1 s  "Cleaning St Inez creek"     the dredger and the trash boat arrive at the Campal mouth
 *   1 to 2 s  "Scooping out the mud"       the arm scoops; the silt banks drop away, brown turns clear behind it
 *   2 to 3 s  "Taking the plastic away"    bottles and bags lift into the boat; a counter of plastic taken out
 *   3 to 4 s  "The water can flow again"   the dredger reaches the Taleigao end; the flow speeds up to the Mandovi
 *   4 to 5 s  "The creek is clean!"        the chip turns; then Maya cheers and the year moves on (the controller)
 */
export const DREDGE_MOMENT_MS = 5000;

export const DREDGE_CAPTIONS = ["Cleaning St Inez creek", "Scooping out the mud", "Taking the plastic away", "The water can flow again", "The creek is clean!"] as const;

/** The caption at `ms` into the moment. */
export function dredgeCaption(ms: number): string {
  return DREDGE_CAPTIONS[Math.max(0, Math.min(DREDGE_CAPTIONS.length - 1, Math.floor(ms / 1000)))];
}

export interface DredgeMomentHost {
  container: HTMLElement;
  visual: CreekVisual;
  chip: CreekChip | null;
  /** Frame the whole creek; returns a function that puts the camera back. */
  frameCreek: () => () => void;
  /** Reduced motion: the moment is short and still (captions only). */
  reduced: boolean;
  /** Called when the creek's birds should come (the clean creek's egrets). */
  onClean?: () => void;
}

export function playDredgeMoment(host: DredgeMomentHost): Promise<void> {
  const { container, visual, chip } = host;
  const caption = document.createElement("div");
  caption.className = "creek-caption";
  caption.setAttribute("role", "status");
  caption.setAttribute("aria-live", "polite");
  const count = document.createElement("div");
  count.className = "creek-count";
  count.hidden = true;
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "creek-skip";
  skip.textContent = "Skip";
  container.append(caption, count, skip);
  container.classList.add("dredging");
  const restore = host.frameCreek();
  visual.setMachinesVisible(!host.reduced);
  const length = host.reduced ? 1500 : DREDGE_MOMENT_MS;
  return new Promise<void>((resolve) => {
    const started = performance.now();
    let done = false;
    let frame = 0;
    const finish = (): void => {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      visual.setProgress(1);
      visual.setMachinesVisible(false);
      chip?.set("clean");
      caption.remove();
      count.remove();
      skip.remove();
      container.classList.remove("dredging");
      restore();
      host.onClean?.();
      resolve();
    };
    const step = (): void => {
      if (done) return;
      const ms = performance.now() - started;
      const p = Math.min(1, ms / length);
      visual.setProgress(host.reduced ? (p > 0.5 ? 1 : 0) : p);
      const at = p * DREDGE_MOMENT_MS;
      const text = dredgeCaption(at);
      if (caption.textContent !== text) caption.textContent = text;
      count.hidden = at < 2000;
      if (!count.hidden) count.textContent = `Plastic taken out: ${visual.plasticOut}`;
      chip?.set(at >= 4000 ? "clean" : "cleaning", p);
      if (ms >= length) finish();
      else frame = requestAnimationFrame(step);
    };
    skip.addEventListener("click", (e) => {
      e.stopPropagation();
      finish();
    });
    skip.focus({ preventScroll: true });
    step();
  });
}
