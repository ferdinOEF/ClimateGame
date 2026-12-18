import type { AxialCoord } from "@core/hex";

/**
 * Section 48.6 (owner decision of 17 December 2026): the camera stays still after a build or an objective. When
 * Maya names a place that is off screen, an arrow at the edge of the screen points to it and carries its name; a
 * click on it takes the camera there (the player asked). It hides while the place is on screen.
 */
export const EDGE_MARGIN = 64;

/** Where the arrow goes for a place at `p` on a `w` x `h` screen: null while the place is on screen (inside the margin). */
export function edgeSpot(p: { x: number; y: number }, w: number, h: number, margin = EDGE_MARGIN): { x: number; y: number; angle: number } | null {
  if (p.x >= margin && p.x <= w - margin && p.y >= margin && p.y <= h - margin) return null;
  const cx = w / 2;
  const cy = h / 2;
  const dx = p.x - cx;
  const dy = p.y - cy;
  // Along the line from the middle of the screen to the place, as far as the margin box allows.
  const sx = dx === 0 ? Infinity : (cx - margin) / Math.abs(dx);
  const sy = dy === 0 ? Infinity : (cy - margin) / Math.abs(dy);
  const s = Math.min(sx, sy, 1);
  return { x: cx + dx * s, y: cy + dy * s, angle: Math.atan2(dy, dx) };
}

export class EdgeArrow {
  readonly el: HTMLButtonElement;
  private readonly label: HTMLElement;
  private readonly arrow: HTMLElement;
  private target: { coord: AxialCoord; name: string } | null = null;

  constructor(container: HTMLElement, onGo: (coord: AxialCoord) => void) {
    this.el = document.createElement("button");
    this.el.type = "button";
    this.el.className = "edge-arrow";
    this.el.hidden = true;
    this.el.innerHTML = `<span class="edge-arrow-head" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" focusable="false"><path d="M4 12 H18 M12 5 L19 12 L12 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="edge-arrow-name"></span>`;
    this.label = this.el.querySelector(".edge-arrow-name")!;
    this.arrow = this.el.querySelector(".edge-arrow-head")!;
    this.el.addEventListener("click", (event) => {
      event.stopPropagation();
      const target = this.target;
      this.hide();
      if (target) onGo(target.coord);
    });
    container.appendChild(this.el);
  }

  /** Points to `coord` ("Caranzalem") until `hide`. */
  show(coord: AxialCoord, name: string): void {
    this.target = { coord, name };
    this.label.textContent = name;
    this.el.setAttribute("aria-label", `Go to ${name}`);
  }

  hide(): void {
    this.target = null;
    this.el.hidden = true;
  }

  get showing(): string | null {
    return this.target?.name ?? null;
  }

  /** Every frame: placed at the screen's edge toward the place, or hidden while the place is on screen. */
  frame(project: (coord: AxialCoord) => { x: number; y: number } | null, w: number, h: number, blocked: boolean): void {
    if (!this.target || blocked) {
      this.el.hidden = true;
      return;
    }
    const p = project(this.target.coord);
    const spot = p ? edgeSpot(p, w, h) : null;
    if (!spot) {
      this.el.hidden = true;
      return;
    }
    this.el.hidden = false;
    this.el.style.left = `${Math.round(spot.x)}px`;
    this.el.style.top = `${Math.round(spot.y)}px`;
    this.arrow.style.transform = `rotate(${spot.angle.toFixed(3)}rad)`;
  }

  dispose(): void {
    this.el.remove();
  }
}
