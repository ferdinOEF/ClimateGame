import fs from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { FESTA_TAG, festaTagOf, getFestaBoard, parseFestaBuilds, postFestaBoard, type FestaCtx } from "../../server/festa/handlers";
import { getBoard, postFeedback } from "../../server/handlers";
import { PANJIM_POINTS_MODEL } from "../../src/levels/panjimRun";
import { ACTIONS, resolveDay as resolveOnBoard, type FestaDay, type Plan } from "../../src/core/festa/rules";
const resolveDay = (day: FestaDay, plan: Plan) => resolveOnBoard(day.board, plan);
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { memoryDb } from "../helpers/memoryDb";
import { feedbackTag } from "../../src/festa/net";

/**
 * Section 42.6: the Festa board against an in memory Postgres with db/schema.sql: the server replays the builds and
 * keeps its own points, one row a name (its best day), a day with no name is recorded but not ranked, a test tag is
 * never ranked, a second post for a day is refused, offline without a database, and the questions after a day reach
 * Panjim's feedback endpoint. Section 43.5: no table of its own; every record is in Panjim's tables under the tag
 * FestaDoPovo26 (a test session's FestaDoPovo26_X, a Preview deployment's FestaDoPovo26_Test), and no Festa row
 * reaches Panjim's GET /api/board.
 */
const best = JSON.parse(fs.readFileSync("docs/qa/section42/best_plan.json", "utf8")).plan as number[];
const uuid = (n: number) => `${String(n).padStart(8, "0")}-0000-4000-8000-${String(n).padStart(12, "0")}`;
let n = 0;
const ctxFor = (sql: ReturnType<typeof memoryDb> | null, env: FestaCtx["env"] = { RATE_SALT: "s" }): FestaCtx => ({ sql, env, ip: `10.1.0.${++n}`, now: new Date("2026-12-05T18:00:00Z"), day: () => loadFestaDay().day });

let worse: number[];
beforeAll(() => {
  const { day } = loadFestaDay();
  // A weaker legal day: the first ACTIONS desilted creek tiles (Section 46.1: the Festa floods).
  worse = day.board.tiles.map((t, i) => (t.action === "desilt" ? i : -1)).filter((i) => i >= 0).slice(0, ACTIONS);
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
    expect(parseFestaBuilds(Array.from({ length: ACTIONS + 1 }, (_, i) => i))).toBeNull();
  });

  it("replays the builds, ranks one row a name, refuses a second post, and keeps unnamed and tagged days off the board", async () => {
    const db = memoryDb();
    await db.apply();
    const { day } = loadFestaDay();
    const a = await postFestaBoard(ctxFor(db), { runId: uuid(1), name: "Ana", builds: best, points: 99999 });
    expect(a.status).toBe(200);
    expect(a.body.points).toBe(resolveDay(day, best).points);
    expect(a.body.rank).toBe(1);
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(1), name: "Ana", builds: best })).status).toBe(409);
    const b = await postFestaBoard(ctxFor(db), { runId: uuid(2), name: "Ben", builds: worse });
    expect(b.body.points).toBe(resolveDay(day, worse).points);
    expect(b.body.rank).toBe(2);
    // Ana again with fewer points: her better day stays.
    const a2 = await postFestaBoard(ctxFor(db), { runId: uuid(3), name: " ana ", builds: worse });
    expect(a2.body.kept).toBe(true);
    expect(a2.body.points).toBe(resolveDay(day, best).points);
    const unnamed = await postFestaBoard(ctxFor(db), { runId: uuid(4), name: "", builds: best });
    expect(unnamed.body.unnamed).toBe(true);
    const tagged = await postFestaBoard(ctxFor(db), { runId: uuid(5), name: "Tester", builds: best, tag: "FestTesters" });
    expect(tagged.body.tagged).toBe(true);
    const preview = await postFestaBoard(ctxFor(db, { RATE_SALT: "s", DEFAULT_TAG: "Preview" }), { runId: uuid(6), name: "Pre", builds: best });
    expect(preview.body.tagged).toBe(true);
    const top = await getFestaBoard(ctxFor(db), {});
    expect((top.body.rows as { name: string; rank: number }[]).map((r) => [r.rank, r.name])).toEqual([[1, "Ana"], [2, "Ben"]]);
    const fplace = await getFestaBoard(ctxFor(db), { points: "500" });
    expect(fplace.body.rank).toBe(resolveDay(day, worse).points > 500 ? 3 : 2);
    // The Festa's rows: one a name under the bare tag, the test rows under their own tags, the season never Panjim's.
    const stored = await db.query<{ name: string; tag: string; season: string }>("SELECT name, tag, season FROM board ORDER BY name");
    expect(stored).toEqual([
      { name: "Ana", tag: FESTA_TAG, season: FESTA_TAG },
      { name: "Ben", tag: FESTA_TAG, season: FESTA_TAG },
      { name: "Pre", tag: "FestaDoPovo26_Test", season: FESTA_TAG },
      { name: "Tester", tag: "FestaDoPovo26_FestTesters", season: FESTA_TAG }
    ]);
    // Nothing reached Panjim's board: no untagged row, and Panjim's GET /api/board shows none of them.
    expect(await db.query("SELECT * FROM board WHERE tag IS NULL")).toEqual([]);
    const panjim = await getBoard({ sql: db, env: { RATE_SALT: "s" }, ip: "10.3.0.1", now: new Date("2026-12-05T18:00:00Z"), model: PANJIM_POINTS_MODEL }, {});
    expect(JSON.stringify(panjim.body)).not.toMatch(/Ana|Ben|Pre|Tester/);
    const place = await getBoard({ sql: db, env: { RATE_SALT: "s" }, ip: "10.3.0.2", now: new Date("2026-12-05T18:00:00Z"), model: PANJIM_POINTS_MODEL }, { points: "100" });
    expect(JSON.stringify(place.body)).not.toMatch(/Ana|Ben|Pre|Tester/);
  }, 120_000);

  it("refuses an unfinished day, a tile that takes no action and a refused name", async () => {
    const db = memoryDb();
    await db.apply();
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(7), name: "Cy", builds: best.slice(0, ACTIONS - 1) })).body.error).toBe("unfinished");
    const plaza = loadFestaDay().day.board.tiles.findIndex((t) => !t.action);
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(8), name: "Cy", builds: [plaza, ...best.slice(1)] })).body.error).toBe("bad builds");
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(9), name: "fuck", builds: best })).status).toBe(400);
  }, 120_000);

  it("lets the four questions after a day reach Panjim's feedback endpoint, with the tag the day was recorded under", async () => {
    for (const [env, test, want] of [
      [{ RATE_SALT: "s" }, null, FESTA_TAG],
      [{ RATE_SALT: "s", DEFAULT_TAG: "Preview" }, null, "FestaDoPovo26_Test"],
      [{ RATE_SALT: "s", DEFAULT_TAG: "Preview" }, "Ana", "FestaDoPovo26_Ana"]
    ] as const) {
      const db = memoryDb();
      await db.apply();
      const day = await postFestaBoard(ctxFor(db, env), { runId: uuid(10), name: "", builds: best, tag: test ?? undefined });
      expect(day.body.tag).toBe(want);
      const reply = await postFeedback({ sql: db, env, ip: "10.2.0.1", now: new Date("2026-12-05T18:00:00Z"), model: PANJIM_POINTS_MODEL }, { runId: uuid(10), answers: { q1: 4, q2: 5 }, tag: feedbackTag(test, day.body.tag as string) });
      expect(reply.body).toEqual({ saved: true });
      expect(await db.query("SELECT q1, tag FROM feedback")).toEqual([{ q1: 4, tag: want }]);
      expect(await db.query("SELECT tag FROM runs")).toEqual([{ tag: want }]);
    }
  }, 120_000);

  it("names the tag: the bare festival tag only for a player on Production", () => {
    expect(festaTagOf({}, {})).toBe("FestaDoPovo26");
    expect(festaTagOf({}, { DEFAULT_TAG: "Preview" })).toBe("FestaDoPovo26_Test");
    expect(festaTagOf({ tag: "FestTesters" }, {})).toBe("FestaDoPovo26_FestTesters");
    expect(festaTagOf({ tag: "bad tag!" }, {})).toBe("FestaDoPovo26");
    expect(festaTagOf({ tag: "A".repeat(24) }, {}).length).toBe(30);
    expect(feedbackTag(null)).toBe("FestaDoPovo26");
    expect(feedbackTag(null, "FestaDoPovo26_Test")).toBe("FestaDoPovo26_Test");
    expect(feedbackTag("X", "Festa")).toBe("FestaDoPovo26_X");
  });

  it("has no table of its own", () => {
    const schema = fs.readFileSync("db/schema.sql", "utf8");
    expect(schema).not.toContain("festa_board (");
    const src = fs.readFileSync("server/festa/handlers.ts", "utf8");
    expect(src).not.toMatch(/(FROM|INTO|UPDATE)\s+festa_board/);
  });

  it("never ranks, renames or removes a board row it did not write, even one tagged FestaDoPovo26 (review: Panjim's /api/board takes a test tag)", async () => {
    const db = memoryDb();
    await db.apply();
    // what Panjim's postBoard stores for a test post that sends tag FestaDoPovo26
    await db.query("INSERT INTO board (id, season, name, points, stars, edit_token, created_at, tag) VALUES ($1, 'x', 'Ana', 999999, 9, 'tagged:abc', now(), 'FestaDoPovo26')", [uuid(31)]);
    const a = await postFestaBoard(ctxFor(db), { runId: uuid(32), name: "Ana", builds: worse });
    expect(a.body.rank).toBe(1);
    const rows = (await getFestaBoard(ctxFor(db), {})).body.rows as { name: string; points: number }[];
    expect(rows.map((r) => r.points)).not.toContain(999999);
    expect(rows).toHaveLength(1);
    expect((await db.query("SELECT points FROM board WHERE id = $1", [uuid(31)]))[0].points).toBe(999999);
  }, 120_000);

  it("never claims a Panjim run as a Festa day", async () => {
    const db = memoryDb();
    await db.apply();
    await db.query("INSERT INTO runs (id, tag) VALUES ($1, 'FestaDoPovo26')", [uuid(21)]);
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(21), name: "", builds: best })).status).toBe(409);
    await db.query("INSERT INTO runs (id) VALUES ($1)", [uuid(22)]);
    expect((await postFestaBoard(ctxFor(db), { runId: uuid(22), name: "", builds: best })).status).toBe(409);
  }, 120_000);
});
