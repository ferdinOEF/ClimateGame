/**
 * Section 42.6: the Festa board and the feedback, through the game's own Vercel functions (api/festa-board.js and the
 * Panjim feedback endpoint, api/feedback.js). Best effort, as Panjim's src/services/board.ts: no network, no database,
 * a refusal or a slow answer reads as offline (null), and the game plays the same.
 */
export interface FestaRow {
  rank: number;
  name: string;
  points: number;
  stars: number;
}

export interface FestaPlace {
  rank: number;
  points: number;
  top: FestaRow[];
  around: FestaRow[];
  /** The name's better day stays on the board; `points` and `rank` are that row's. */
  kept?: boolean;
  tagged?: boolean;
  /** The day is recorded, but the board could not be read or written (festa_board not applied yet). */
  boardOffline?: boolean;
}

const TIMEOUT_MS = 15000;

async function call<T>(path: string, init?: RequestInit): Promise<T | null> {
  const abort = new AbortController();
  const timer = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(path, { ...init, signal: abort.signal, headers: { "content-type": "application/json" } });
    if (!r.ok) return null;
    const body = (await r.json()) as T & { offline?: boolean };
    return body && !body.offline ? body : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/** The top 10 (the start card shows the first 5). */
export async function festaTop(): Promise<FestaRow[] | null> {
  return (await call<{ rows: FestaRow[] }>("/api/festa-board"))?.rows ?? null;
}

/** Where a number of points would stand, with the top 10 and the rows around it. */
export function festaPlace(points: number): Promise<FestaPlace | null> {
  return call<FestaPlace>(`/api/festa-board?points=${Math.max(0, Math.floor(points))}`);
}

/**
 * POST a finished day. The server replays the builds with src/core/festa and counts the points itself; with no name it
 * only records the day (so the questions after it can be sent), and puts nothing on the board.
 */
export function postFestaDay(runId: string, name: string | null, builds: number[], tag: string | null): Promise<FestaPlace | null> {
  return call<FestaPlace>("/api/festa-board", { method: "POST", body: JSON.stringify({ runId, name, builds, tag }) });
}

/** The four questions, to Panjim's feedback endpoint, tagged as the Festa edition. */
export function postFestaFeedback(runId: string, answers: Record<string, number>, tag: string | null): void {
  void fetch("/api/feedback", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ runId, answers, tag }) }).catch(() => undefined);
}

export function newRunId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** A test session's tag (?tag=FestTesters, as Panjim's src/services/testTag.ts), or null for a real player. */
export function testTagOf(search: string): string | null {
  const raw = new URLSearchParams(search).get("tag");
  return raw && /^[A-Za-z0-9_]{2,24}$/.test(raw) ? raw : null;
}

/** The tag the Festa's feedback carries: "Festa" for a player, "Festa_" and the test tag for a test session. */
export function feedbackTag(test: string | null): string {
  return test ? `Festa_${test}` : "Festa";
}
