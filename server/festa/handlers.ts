import { randomBytes, randomUUID } from "node:crypto";
import { bestPerName, denseRank, nameKey } from "@core/boardRank";
import { checkName } from "@core/nameFilter";
import { WALL, buildTile } from "@core/festa/board";
import { ACTIONS, cannotBuild, resolveDay, type FestaDay } from "@core/festa/rules";
import { TAG_PATTERN, tagOf, type ServerEnv, type Sql } from "../db";
import { ipHash, type Reply } from "../handlers";

/**
 * Section 42.6: the Festa board, GET and POST /api/festa-board, as plain functions of a request (the Vercel adapter
 * is server/festa/index.ts). The same rules as Panjim's board: a client never sends a score, only its builds (tile
 * indices in action order); the server replays them with src/core/festa and stores the points it gets; one row a name,
 * its best day; a test post is stored and never ranked.
 *
 * Section 43.5 (owner decision): no table of its own. Every Festa record lives in Panjim's tables under the tag
 * FestaDoPovo26 (FESTA_TAG): the day in `runs` (so the four questions after it can go to Panjim's feedback endpoint,
 * which takes a form only for a run it has recorded), a named day in `board` (season FestaDoPovo26, never shown),
 * the answers in `feedback`. Every Panjim query on those tables reads `tag IS NULL` rows only, so no Festa row reaches
 * Panjim, and the Festa board reads `tag = FESTA_TAG` rows only. A test session (?tag=X) records under
 * FestaDoPovo26_X and a Preview deployment (its DEFAULT_TAG) under FestaDoPovo26_Test, never the bare tag.
 */
/**
 * The festival's tag (Section 43.5); also the season stored on its board rows, never shown to a player. The Festa reads,
 * changes and removes only board rows it wrote itself (edit_token "festa:..."): Panjim's /api/board takes a test tag
 * from its body, so a Panjim post could carry this tag, and must never be ranked on the Festa board.
 */
export const FESTA_TAG = "FestaDoPovo26";

/**
 * The tag a Festa record carries: FESTA_TAG for a player; FestaDoPovo26_X for a test session's ?tag=X; on a deployment
 * with a DEFAULT_TAG (Preview), FestaDoPovo26_Test. At most 30 characters (Panjim's TAG_PATTERN).
 */
export function festaTagOf(body: Record<string, unknown>, env: ServerEnv): string {
  if (typeof body.tag === "string" && TAG_PATTERN.test(body.tag)) return `${FESTA_TAG}_${body.tag}`.slice(0, 30);
  return tagOf({}, env) ? `${FESTA_TAG}_Test` : FESTA_TAG;
}

export interface FestaCtx {
  sql: Sql | null;
  env: ServerEnv;
  ip: string;
  now: Date;
  /** The Festa day (the board with nothing built), made once per function instance. */
  day: () => FestaDay;
}

interface Row {
  id: string;
  name: string;
  points: number;
  stars: number;
  createdAt: number;
}

export interface FestaRowOut {
  rank: number;
  name: string;
  points: number;
  stars: number;
}

const ok = (body: Record<string, unknown>): Reply => ({ status: 200, body });
const fail = (status: number, error: string): Reply => ({ status, body: { error } });
const OFFLINE: Reply = { status: 200, body: { offline: true } };
/** Festa posts an hour per salted IP: a separate count from Panjim's (kind "festa_board" in rate_limits), as generous. */
export const FESTA_LIMIT = 120;

async function underFestaLimit(ctx: FestaCtx): Promise<boolean> {
  const hour = new Date(Math.floor(ctx.now.getTime() / 3_600_000) * 3_600_000);
  const rows = await ctx.sql!.query<{ count: number }>(
    "INSERT INTO rate_limits (ip_hash, kind, window_start, count) VALUES ($1, 'festa_board', $2, 1) ON CONFLICT (ip_hash, kind, window_start) DO UPDATE SET count = rate_limits.count + 1 RETURNING count",
    [ipHash(ctx.env, ctx.ip), hour.toISOString()]
  );
  return Number(rows[0]?.count ?? 0) <= FESTA_LIMIT;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * A build list as sent: at most 15 whole numbers (a tile index, or a tile index plus WALL for a wall: Section 43.2),
 * no tile twice. Whether each is a build its tile takes is the replay's question.
 */
export function parseFestaBuilds(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length > ACTIONS) return null;
  if (!raw.every((t) => typeof t === "number" && Number.isInteger(t) && t >= 0 && t < 2 * WALL)) return null;
  return new Set(raw.map((t) => buildTile(t as number))).size === raw.length ? (raw as number[]) : null;
}

async function rows(sql: Sql): Promise<Row[]> {
  const r = await sql.query<{ id: string; name: string; points: number; stars: number; created_at: Date | string }>(
    "SELECT id, name, points, stars, created_at FROM board WHERE tag = $1 AND edit_token LIKE 'festa:%' ORDER BY points DESC, created_at ASC",
    [FESTA_TAG]
  );
  return bestPerName(r.map((x) => ({ id: x.id, name: x.name, points: Number(x.points), stars: Number(x.stars), createdAt: new Date(x.created_at).getTime() })));
}

const outRow = (all: readonly Row[], r: Row): FestaRowOut => ({ rank: denseRank(r.points, all), name: r.name, points: r.points, stars: r.stars });

/** The place `points` gets (dense), the top 10, and the rows just around it (two above, the own row, two below). */
async function placeOf(sql: Sql, points: number, own: string | null): Promise<{ rank: number; top: FestaRowOut[]; around: FestaRowOut[] }> {
  const all = await rows(sql);
  const rank = denseRank(points, all);
  const top = all.slice(0, 10).map((r) => outRow(all, r));
  const at = own ? all.findIndex((r) => r.id === own) : all.findIndex((r) => r.points <= points);
  const from = Math.max(0, (at < 0 ? all.length : at) - 2);
  const around = all.slice(from, from + 5).map((r) => outRow(all, r));
  return { rank, top, around };
}

/** GET /api/festa-board: the top 10; with `?points=N`, the place N would get and the rows around it. */
export async function getFestaBoard(ctx: FestaCtx, query: Record<string, string | undefined>): Promise<Reply> {
  if (!ctx.sql) return OFFLINE;
  if (query.points !== undefined) {
    const points = Number(query.points);
    if (!Number.isFinite(points) || points < 0 || points > 1_000_000) return fail(400, "bad points");
    return ok({ ...(await placeOf(ctx.sql, Math.round(points), null)), points: Math.round(points) });
  }
  const all = await rows(ctx.sql);
  return ok({ rows: all.slice(0, 10).map((r) => outRow(all, r)) });
}

async function rowsNamed(sql: Sql, name: string): Promise<Row[]> {
  const r = await sql.query<{ id: string; name: string; points: number; stars: number; created_at: Date | string }>("SELECT id, name, points, stars, created_at FROM board WHERE tag = $1 AND edit_token LIKE 'festa:%'", [FESTA_TAG]);
  const key = nameKey(name);
  return r.map((x) => ({ id: x.id, name: x.name, points: Number(x.points), stars: Number(x.stars), createdAt: new Date(x.created_at).getTime() })).filter((x) => nameKey(x.name) === key);
}

async function oneRowFor(sql: Sql, name: string): Promise<Row | null> {
  const same = await rowsNamed(sql, name);
  const [best] = bestPerName(same);
  for (const r of same) if (best && r.id !== best.id) await sql.query("DELETE FROM board WHERE id = $1 AND tag = $2 AND edit_token LIKE 'festa:%'", [r.id, FESTA_TAG]);
  return best ?? null;
}

/**
 * POST /api/festa-board: `{ runId, name, builds, tag }` for a finished day (15 builds). The server replays the builds
 * and keeps the points it gets. Without a name the day is only recorded (for the questions after it) and gets the place
 * its points would have, `unnamed: true`. One post a day (runId).
 */
export async function postFestaBoard(ctx: FestaCtx, body: Record<string, unknown>): Promise<Reply> {
  if (!ctx.sql) return OFFLINE;
  const runId = typeof body.runId === "string" && UUID.test(body.runId) ? body.runId.toLowerCase() : null;
  const builds = parseFestaBuilds(body.builds);
  if (!runId || !builds) return fail(400, "bad day");
  if (builds.length !== ACTIONS) return fail(400, "unfinished");
  const day = ctx.day();
  if (builds.some((b, i) => cannotBuild(day.board, builds.slice(0, i), b) !== null)) return fail(400, "bad builds");
  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  const name = rawName ? checkName(rawName) : null;
  if (name && !name.ok) return fail(400, name.reason === "refused" ? "name refused" : "bad name");
  if (!(await underFestaLimit(ctx))) return fail(429, "limit");
  const result = resolveDay(day, builds);
  const festaTag = festaTagOf(body, ctx.env);
  const testTag = festaTag === FESTA_TAG ? null : festaTag;
  // The day, in Panjim's runs table under its own id and the Festa's tag (never on Panjim's board), so the questions
  // can follow. One post a day: an id already in runs (this day posted before, or any Panjim run, whatever its tag) is
  // refused, so a Panjim run is never claimed as a Festa day; two posts of a new id at once both insert (one does
  // nothing) and only one wins the claim (its on_board flag is set once), before anything else is written.
  if ((await ctx.sql.query("SELECT id FROM runs WHERE id = $1", [runId])).length > 0) return fail(409, "already posted");
  await ctx.sql.query(
    "INSERT INTO runs (id, finished, points, stars, builds, ended_at, tag) VALUES ($1, true, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING",
    [runId, result.points, [result.floods[0].stars, result.stars - result.floods[0].stars], JSON.stringify(builds), ctx.now.toISOString(), festaTag]
  );
  const claimed = await ctx.sql.query("UPDATE runs SET on_board = true WHERE id = $1 AND on_board = false AND tag = $2 RETURNING id", [runId, festaTag]);
  if (claimed.length === 0) return fail(409, "already posted");
  try {
    const reply = await boardPart(ctx, name, testTag, result.points, result.stars);
    // The tag this day was recorded under: the client sends it with the four questions (Section 43.5).
    return { ...reply, body: { ...reply.body, tag: festaTag } };
  } catch (error) {
    // The day is recorded (its questions can follow); the board itself failed. The game shows the board as offline.
    console.error("festa board offline", error instanceof Error ? error.message : error);
    return ok({ recorded: true, boardOffline: true, points: result.points, tag: festaTag });
  }
}

async function boardPart(ctx: FestaCtx, name: { name: string } | null, testTag: string | null, points: number, stars: number): Promise<Reply> {
  const sql = ctx.sql!;
  const result = { points };
  const day0 = `${ctx.now.toISOString().slice(0, 10)}T00:00:00.000Z`;
  if (!name) return ok({ ...(await placeOf(sql, result.points, null)), points: result.points, unnamed: true });
  if (testTag) {
    await sql.query("INSERT INTO board (id, season, name, points, stars, edit_token, created_at, tag) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", [randomUUID(), FESTA_TAG, name.name, result.points, stars, `tagged:${randomBytes(24).toString("base64url")}`, day0, testTag]);
    return ok({ tagged: true, points: result.points, name: name.name });
  }
  const known = await oneRowFor(sql, name.name);
  if (known && known.points >= result.points) return ok({ ...(await placeOf(sql, known.points, known.id)), points: known.points, name: known.name, kept: true });
  let id: string;
  if (known) {
    id = known.id;
    await sql.query("UPDATE board SET name = $1, points = $2, stars = $3, created_at = $4 WHERE id = $5 AND tag = $6 AND edit_token LIKE 'festa:%' AND points < $2", [name.name, result.points, stars, day0, id, FESTA_TAG]);
  } else {
    id = randomUUID();
    await sql.query("INSERT INTO board (id, season, name, points, stars, edit_token, created_at, tag) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", [id, FESTA_TAG, name.name, result.points, stars, `festa:${randomBytes(24).toString("base64url")}`, day0, FESTA_TAG]);
  }
  const kept = (await oneRowFor(sql, name.name)) ?? { id, points: result.points, name: name.name };
  return ok({ ...(await placeOf(sql, kept.points, kept.id)), points: kept.points, name: kept.name });
}
