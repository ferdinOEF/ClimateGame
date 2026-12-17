/**
 * Section 48.4 (screens 13 to 15): the HUD chip "St Inez creek": Choked (pink), Cleaning... with a progress bar while
 * the moment plays, Clean and flowing (jade).
 */
export type CreekChipState = "choked" | "cleaning" | "clean";

const STATE_TEXT: Record<CreekChipState, string> = {
  choked: "Choked",
  cleaning: "Cleaning...",
  clean: "Clean and flowing"
};

export class CreekChip {
  readonly el: HTMLElement;
  private readonly stateEl: HTMLElement;
  private readonly bar: HTMLElement;
  private readonly fill: HTMLElement;
  private shown: CreekChipState | null = null;

  constructor(parent: HTMLElement, name: string) {
    this.el = document.createElement("div");
    this.el.className = "creek-chip";
    this.el.setAttribute("role", "status");
    this.el.innerHTML = `<svg class="creek-chip-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 10c2 0 2-1.5 4.5-1.5S9.5 10 12 10s2-1.5 4.5-1.5S18.5 10 21 10M3 15c2 0 2-1.5 4.5-1.5S9.5 15 12 15s2-1.5 4.5-1.5S18.5 15 21 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span><span class="creek-chip-name"></span><span class="creek-chip-state"></span></span><span class="creek-chip-bar" hidden><span></span></span>`;
    (this.el.querySelector(".creek-chip-name") as HTMLElement).textContent = name;
    this.stateEl = this.el.querySelector(".creek-chip-state") as HTMLElement;
    this.bar = this.el.querySelector(".creek-chip-bar") as HTMLElement;
    this.fill = this.bar.firstElementChild as HTMLElement;
    parent.appendChild(this.el);
  }

  set(state: CreekChipState, progress = 0): void {
    if (state !== this.shown) {
      this.shown = state;
      this.el.classList.remove("choked", "cleaning", "clean");
      this.el.classList.add(state);
      this.stateEl.textContent = STATE_TEXT[state];
      this.bar.hidden = state !== "cleaning";
    }
    if (state === "cleaning") this.fill.style.width = `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%`;
  }

  setVisible(visible: boolean): void {
    this.el.hidden = !visible;
  }

  dispose(): void {
    this.el.remove();
  }
}
