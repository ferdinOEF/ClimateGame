/**
 * Section 49.1: "Getting Panjim ready", over the board while its shaders compile (render/scene.ts `prepare`). Under
 * the name card and How to play (they sit above it), so it shows only if the player reaches the board first. It fades
 * in after a moment, so a fast computer never sees it flash.
 */
export class GettingReady {
  readonly el: HTMLElement;

  constructor(container: HTMLElement, text: string, options: { now?: boolean } = {}) {
    this.el = document.createElement("div");
    // Section 51: shown at once (on the click of Play Panjim), not after a moment.
    this.el.className = options.now ? "getting-ready is-now" : "getting-ready";
    this.el.setAttribute("role", "status");
    this.el.setAttribute("aria-live", "polite");
    const card = document.createElement("div");
    card.className = "getting-ready-card";
    const spinner = document.createElement("span");
    spinner.className = "getting-ready-spinner";
    spinner.setAttribute("aria-hidden", "true");
    const words = document.createElement("span");
    words.className = "getting-ready-text";
    words.textContent = text;
    card.append(spinner, words);
    this.el.appendChild(card);
    container.appendChild(this.el);
  }

  /** The board is ready: the state fades away. */
  done(): void {
    this.el.classList.add("is-done");
    window.setTimeout(() => this.el.remove(), 300);
  }
}
