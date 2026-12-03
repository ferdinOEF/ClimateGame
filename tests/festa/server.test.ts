import fs from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { getFestaBoard, parseFestaBuilds, postFestaBoard, type FestaCtx } from "../../server/festa/handlers";
import { postFeedback } from "../../server/handlers";
import { PANJIM_POINTS_MODEL } from "../../src/levels/panjimRun";
import { maxPoints, resolveDay } from "../../src/core/festa/rules";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { memoryDb } from "../helpers/memoryDb";
import { panjimSchema } from "../../tools/buildApi";

/**
 * Section 42.6: the Festa board against an in memory Postgres with db/schema.sql: the server replays the builds and
 * keeps its own points, one row a name (its best day), a day with no name is recorded but not ranked, a test tag is
 * never ranked, a second post for a day is refused, offline without a database, and the questions after a day reach
 * Panjim's feedback endpoint. Panjim's tables keep their shape and Panjim's bundled schema has no festa_board.
 */
const best = JSON.parse(fs.readFileSync("docs/qa/section42/best_plan.json", "utf8")).plan as number[];
const uuid = (n: number) => `${String(n).padStart(8, "0")}-0000-4000-8000-${String(n).padStart(12, "0")}`;
let n = 0;
const ctxFor = (sql: ReturnType<typeof memoryDb> | null, env: FestaCtx["env"] = { RATE_SALT: "s" }): FestaCtx => ({ sql, env, ip: `10.1.0.${++n}`, now: new Date("2026-12-05T18:00:00Z"), day: () => loadFestaDay().day });

let worse: number[];
beforeAll(() => {
  const { day } = loadFestaDay();
  // A weaker legal day: the first 15 mangrove tiles.
  worse = day.board.tiles.map((t, i) => (t.action === "mangrove" ? i : -1)).filter((i) => i >= 0).slice(0, 15);
}, 120_000);

describe("the Festa board's server", () => {
  it("answers offline with no database", async () => {
    expect(await getFestaBoard(ctxFor(null), {})).toEqual({ status: 200, body: { offline: true } });
    expect(await postFestaBoard(ctxFor(null), {})).toEqual({ status: 200, body: { offline: true } });
  });

  it("reads a build list strictly", () => {
    expect(parseFestaBuilds([1, 2, 3])).toEqual([1, 2, 3]);
    expect(parseFestaBuilds([1, 1])).toBeNull();
    expect(parseFestaBuilds([1.5])).toBeNull();
    expect(parseFestaBuilds("1,2")).toBeNull();
    expect(parseFestaBuilds(Array.from({ length: 16 }, (_, i) => i))).toBeNull();
  });

  it("replays the builds, ranks one row a name, refuses a second post, and keeps unnamed and tagged days off the board", async () => {
    const db = memoryDb();
    await db.apply();
    const { day } = loadFestaDay();
    const a = await postFestaBoard(ctxFor(db), { runId: uuid(1), name: "Ana", builds: best, points: 99999 });
    expect(a.status).toBe(200);
    expect(a.body.points).toBe(maxPoints(day));
    expect(a.body.rank).toBe(1);
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(1), name: "Ana", builds: best })).status).toBe(409);
    const b = await postFestaBoard(ctxFor(db), { runId: uuid(2), name: "Ben", builds: worse });
    expect(b.body.points).toBe(resolveDay(day, worse).points);
    expect(b.body.rank).toBe(2);
    // Ana again with fewer points: her better day stays.
    const a2 = await postFestaBoard(ctxFor(db), { runId: uuid(3), name: " ana ", builds: worse });
    expect(a2.body.kept).toBe(true);
    expect(a2.body.points).toBe(maxPoints(day));
    const unnamed = await postFestaBoard(ctxFor(db), { runId: uuid(4), name: "", builds: best });
    expect(unnamed.body.unnamed).toBe(true);
    const tagged = await postFestaBoard(ctxFor(db), { runId: uuid(5), name: "Tester", builds: best, tag: "FestTesters" });
    expect(tagged.body.tagged).toBe(true);
    const preview = await postFestaBoard(ctxFor(db, { RATE_SALT: "s", DEFAULT_TAG: "Preview" }), { runId: uuid(6), name: "Pre", builds: best });
    expect(preview.body.tagged).toBe(true);
    const top = await getFestaBoard(ctxFor(db), {});
    expect((top.body.rows as { name: string; rank: number }[]).map((r) => [r.rank, r.name])).toEqual([[1, "Ana"], [2, "Ben"]]);
    const place = await getFestaBoard(ctxFor(db), { points: "500" });
    expect(place.body.rank).toBe(resolveDay(day, worse).points > 500 ? 3 : 2);
    // Nothing reached Panjim's board.
    expect(await db.query("SELECT * FROM board")).toEqual([]);
  }, 120_000);

  it("refuses an unfinished day, a tile that takes no action and a refused name", async () => {
    const db = memoryDb();
    await db.apply();
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(7), name: "Cy", builds: best.slice(0, 14) })).body.error).toBe("unfinished");
    const plaza = loadFestaDay().day.board.tiles.findIndex((t) => !t.action);
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(8), name: "Cy", builds: [plaza, ...best.slice(1)] })).body.error).toBe("bad builds");
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(9), name: "fuck", builds: best })).status).toBe(400);
  }, 120_000);

  it("lets the four questions after a day reach Panjim's feedback endpoint, tagged as the Festa edition", async () => {
    const db = memoryDb();
    await db.apply();
    await postFestaBoard(ctxFor(db), { runId: uuid(10), name: "", builds: best });
    const reply = await postFeedback({ sql: db, env: { RATE_SALT: "s" }, ip: "10.2.0.1", now: new Date("2026-12-05T18:00:00Z"), model: PANJIM_POINTS_MODEL }, { runId: uuid(10), answers: { q1: 4, q2: 5 }, tag: "Festa" });
    expect(reply.body).toEqual({ saved: true });
    const rows = await db.query<{ q1: number; tag: string }>("SELECT q1, tag FROM feedback");
    expect(rows).toEqual([{ q1: 4, tag: "Festa" }]);
    const runs = await db.query<{ tag: string }>("SELECT tag FROM runs");
    expect(runs).toEqual([{ tag: "Festa" }]);
  }, 120_000);

  it("keeps festa_board out of Panjim's bundled schema", () => {
    const schema = fs.readFileSync("db/schema.sql", "utf8");
    expect(schema).toContain("CREATE TABLE IF NOT EXISTS festa_board");
    expect(panjimSchema(schema)).not.toContain("festa_board");
    expect(panjimSchema(schema)).toContain("CREATE TABLE IF NOT EXISTS rate_limits");
  });
});

describe("the Festa board before festa_board is applied", () => {
  it("records the day (so its questions can follow) and answers the board as offline", async () => {
    const db = memoryDb();
    for (const statement of (await import("../../server/db")).schemaStatements(panjimSchema(fs.readFileSync("db/schema.sql", "utf8")))) await db.query(statement);
    const reply = await postFestaBoard(ctxFor(db), { runId: uuid(20), name: "Ana", builds: best });
    expect(reply.body).toMatchObject({ recorded: true, boardOffline: true });
    const fb = await postFeedback({ sql: db, env: { RATE_SALT: "s" }, ip: "10.2.0.2", now: new Date("2026-12-05T18:00:00Z"), model: PANJIM_POINTS_MODEL }, { runId: uuid(20), answers: { q1: 3 }, tag: "Festa" });
    expect(fb.body).toEqual({ saved: true });
    // A Panjim test run whose tag starts "Festa" is never claimed as a Festa day.
    await db.query("INSERT INTO runs (id, tag) VALUES ($1, 'FestaTesters')", [uuid(21)]);
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(21), name: "", builds: best })).status).toBe(409);
  }, 120_000);
});
