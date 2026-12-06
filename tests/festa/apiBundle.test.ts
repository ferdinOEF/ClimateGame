import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { festaBundleText, FESTA_BUNDLE } from "../../tools/festa/buildApi";

/** Section 42.6: the Festa function's bundle is current, the function is thin, and the bundle makes no table. */
describe("the Festa api bundle", () => {
  it("api/_lib/festa.mjs is what tools/festa/buildApi.ts makes from the source now", async () => {
    expect(readFileSync(FESTA_BUNDLE, "utf8")).toBe(await festaBundleText());
  }, 120_000);

  it("the server's day is the game's day: the best plan scores the same in the bundle (Section 44 QA)", async () => {
    // @ts-expect-error the generated bundle has no type declarations
    const { festaDay } = (await import("../../api/_lib/festa.mjs")) as { festaDay: () => import("../../src/core/festa/rules").FestaDay };
    const { resolveDay } = await import("../../src/core/festa/rules");
    const { loadFestaDay } = await import("../../tools/festa/loadBoard");
    const plan = JSON.parse(readFileSync("docs/qa/section42/best_plan.json", "utf8")).plan as number[];
    const server = festaDay();
    const game = loadFestaDay().day;
    expect(server.board.standing).toEqual(game.board.standing);
    expect(server.board.front).toEqual(game.board.front);
    const a = resolveDay(server.board, plan);
    const b = resolveDay(game.board, plan);
    expect([a.points, a.cm, a.state]).toEqual([b.points, b.cm, b.state]);
  }, 120_000);

  it("api/festa-board.js only hands its request to the bundle's handler", () => {
    const source = readFileSync("api/festa-board.js", "utf8");
    expect(source).toContain('import { festaBoardHandler } from "./_lib/festa.mjs";');
    expect(source).toContain("export default festaBoardHandler;");
  });

  it("creates no table on its own (Section 43.5: the Festa uses Panjim's tables, tagged)", () => {
    expect(readFileSync(FESTA_BUNDLE, "utf8")).not.toMatch(/CREATE TABLE/i);
  });
});
