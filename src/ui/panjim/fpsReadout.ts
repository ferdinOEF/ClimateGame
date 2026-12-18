/**
 * Section 49.6: `?fps=1` shows a small frame time readout in the top left corner, so frame times can be read on any
 * computer (the owner's laptop included): the mean and the 95th percentile frame time over the last two seconds, and
 * the frames per second they make. It measures the gaps between animation frames, which is what the player sees.
 */
export function fpsReadoutOn(): boolean {
  return typeof location !== "undefined" && new URLSearchParams(location.search).get("fps") === "1";
}

/** The mean and 95th percentile of `gaps` (ms). */
export function frameStats(gaps: readonly number[]): { mean: number; p95: number } {
  if (gaps.length === 0) return { mean: 0, p95: 0 };
  const sorted = [...gaps].sort((a, b) => a - b);
  const mean = gaps.reduce((s, g) => s + g, 0) / gaps.length;
  const p95 = sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1)];
  return { mean, p95 };
}

export class FpsReadout {
  readonly el: HTMLElement;
  private raf = 0;
  private last = 0;
  private readonly gaps: { at: number; gap: number }[] = [];
  private shownAt = 0;

  constructor(container: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "fps-readout";
    this.el.setAttribute("aria-hidden", "true");
    container.appendChild(this.el);
    const tick = (now: number): void => {
      if (this.last > 0) this.gaps.push({ at: now, gap: now - this.last });
      this.last = now;
      while (this.gaps.length > 0 && now - this.gaps[0].at > 2000) this.gaps.shift();
      if (now - this.shownAt > 250) {
        this.shownAt = now;
        const { mean, p95 } = frameStats(this.gaps.map((g) => g.gap));
        this.el.textContent = mean > 0 ? `${mean.toFixed(1)} ms (${(1000 / mean).toFixed(0)} fps), p95 ${p95.toFixed(1)} ms` : "measuring";
        (window as unknown as { __frameStats?: { mean: number; p95: number } }).__frameStats = { mean, p95 };
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.el.remove();
  }
}
