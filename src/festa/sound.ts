import { audioOut, playSound, setSoundEnabled, soundEnabled } from "../ui/audioHooks";

/**
 * Part C (Section 43): a few gentle sounds, through Panjim's own sound switch (its S key, the same remembered setting,
 * its master volume and its rule that nothing plays before the player's first click or key press). A build plays
 * Panjim's soft build tone; the water rising plays a low wash of filtered noise that swells with the flood, and a
 * shorter, lower one as the first flood drains. No files: the sounds are made in the browser. Sound is decoration: any
 * failure is swallowed.
 */
export function buildSound(): void {
  playSound("build");
}

/** A soft wash of water over `ms` (the flood rising, or with `falling` the water draining away). */
export function waterSound(ms: number, falling = false): void {
  if (!soundEnabled()) return;
  const io = audioOut();
  if (!io) return;
  try {
    const { ctx, out } = io;
    const secs = ms / 1000;
    const len = Math.ceil(ctx.sampleRate * (secs + 0.3));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    // brown noise: a soft rumble rather than a hiss
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    const t = ctx.currentTime;
    lp.frequency.setValueAtTime(falling ? 700 : 260, t);
    lp.frequency.linearRampToValueAtTime(falling ? 240 : 760, t + secs);
    const g = ctx.createGain();
    const peak = falling ? 0.1 : 0.16;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + secs * (falling ? 0.2 : 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t + secs + 0.25);
    src.connect(lp).connect(g).connect(out);
    src.start(t);
    src.stop(t + secs + 0.3);
  } catch {
    // Sound is decoration.
  }
}

/** The S key: sound on or off, the same switch as Panjim's (remembered on this device). */
export function toggleSound(): boolean {
  setSoundEnabled(!soundEnabled());
  return soundEnabled();
}
