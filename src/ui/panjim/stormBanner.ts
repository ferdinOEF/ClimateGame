import type { ChallengeKind } from "@core/climate";

/**
 * Section 48.7 (owner decision of 17 December 2026, mockup 05): while a storm plays (about 8 s), a banner at the top:
 * its name and year, three steps that fill as it goes (Wind, Surge, After; a flood's are Rain, Flood, After), the homes
 * hit and the homes held, live, and "Skip to result".
 */
export const SKIP_TO_RESULT = "Skip to result";

export const STAGE_WORDS: Record<ChallengeKind, readonly [string, string, string]> = {
  cyclone: ["Wind", "Surge", "After"],
  flood: ["Rain", "Flood", "After"],
  compound: ["Wind", "Surge", "After"]
};

/** The step a storm phase belongs to (stormDirector.ts's phase names): 0 the first, 2 the receding water. */
export function stageOf(phase: string, index: number): number {
  if (phase === "Recede") return 2;
  return Math.min(1, Math.max(0, index));
}

/** "Cyclone, 2030". */
export function bannerTitle(kind: ChallengeKind, year: number): string {
  return `${kind === "flood" ? "Flood" : kind === "compound" ? "Cyclone and flood" : "Cyclone"}, ${year}`;
}

export class StormBanner {
  readonly el: HTMLElement;
  private readonly hitEl: HTMLElement;
  private readonly heldEl: HTMLElement;
  private readonly steps: HTMLElement[];

  constructor(container: HTMLElement, onSkip: () => void) {
    this.el = document.createElement("div");
    this.el.className = "storm-banner";
    this.el.hidden = true;
    this.el.setAttribute("role", "status");
    this.el.innerHTML = `
      <div class="storm-banner-main">
        <b class="storm-banner-title"></b>
        <div class="storm-banner-steps"><span><i></i><em></em></span><span><i></i><em></em></span><span><i></i><em></em></span></div>
      </div>
      <div class="storm-banner-count hit"><span>Homes hit</span><b>0</b></div>
      <div class="storm-banner-count held"><span>Homes held</span><b>0</b></div>`;
    this.hitEl = this.el.querySelector(".hit b")!;
    this.heldEl = this.el.querySelector(".held b")!;
    this.steps = [...this.el.querySelectorAll<HTMLElement>(".storm-banner-steps > span")];
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "storm-skip";
    skip.textContent = SKIP_TO_RESULT;
    skip.addEventListener("click", (event) => {
      event.stopPropagation();
      onSkip();
    });
    this.skip = skip;
    skip.hidden = true;
    container.appendChild(this.el);
    container.appendChild(skip);
  }

  private readonly skip: HTMLButtonElement;

  show(kind: ChallengeKind, year: number, hit: number, held: number): void {
    this.el.querySelector(".storm-banner-title")!.textContent = bannerTitle(kind, year);
    STAGE_WORDS[kind].forEach((word, i) => (this.steps[i].querySelector("em")!.textContent = word));
    this.setStage(0);
    this.setCounts(hit, held);
    this.el.hidden = false;
    this.skip.hidden = false;
  }

  setStage(stage: number): void {
    this.steps.forEach((step, i) => {
      step.classList.toggle("done", i < stage);
      step.classList.toggle("on", i === stage);
    });
  }

  setCounts(hit: number, held: number): void {
    this.hitEl.textContent = String(Math.max(0, hit));
    this.heldEl.textContent = String(Math.max(0, held));
  }

  hide(): void {
    this.el.hidden = true;
    this.skip.hidden = true;
  }

  dispose(): void {
    this.el.remove();
    this.skip.remove();
  }
}
