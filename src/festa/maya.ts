import { fullFigureSvg, type MayaExpression } from "@ui/panjim/mayaArt";

/**
 * Section 42.4: Maya, head and torso, bottom left (docs/design/festa/maya_torso_reference.svg): a crop of Panjim's own
 * art (src/ui/panjim/mayaArt.ts, read only) to viewBox 8 18 184 232, in a blue rounded frame with a white border.
 */
const cache = new Map<MayaExpression, string>();

export function mayaTorsoSvg(expression: MayaExpression): string {
  let svg = cache.get(expression);
  if (!svg) {
    svg = fullFigureSvg({ pack: false, expression, width: 184, height: 232, paint: "literal" }).replace(/viewBox="[^"]*"/, 'viewBox="8 18 184 232"');
    cache.set(expression, svg);
  }
  return svg;
}

export class FestaMaya {
  readonly el: HTMLElement;
  private readonly art: HTMLElement;
  private readonly bubble: HTMLElement;
  private expression: MayaExpression | null = null;

  constructor(parent: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "fm-maya";
    this.el.innerHTML = `<div class="fm-maya-frame" aria-hidden="true"></div><p class="fm-maya-bubble" role="status" aria-live="polite"></p>`;
    this.art = this.el.querySelector(".fm-maya-frame") as HTMLElement;
    this.bubble = this.el.querySelector(".fm-maya-bubble") as HTMLElement;
    parent.appendChild(this.el);
  }

  say(expression: MayaExpression, line: string): void {
    if (expression !== this.expression) {
      this.art.innerHTML = mayaTorsoSvg(expression);
      this.expression = expression;
    }
    this.bubble.textContent = line;
    this.bubble.hidden = !line;
  }

  /** Where she stands: bottom left (the game), or bottom right beside the last cards (screens 8 and 9). */
  place(side: "left" | "right"): void {
    this.el.classList.toggle("fm-maya-right", side === "right");
  }

  show(on: boolean): void {
    this.el.hidden = !on;
  }
}
