import { describe, expect, it } from "vitest";
import { loadFestaDay } from "../../tools/festa/loadBoard";
import { WALL } from "@core/festa/board";
import { PRAISE_MIX, costTip, dayCosts } from "@core/festa/advice";
import { pushedHomes, siltBack } from "@core/festa/rules";
import * as T from "../../src/festa/copy";
import { pickPictureBank } from "../../src/festa/tutorial";

/** Section 44.8: what each defence does well, and what it costs. */
const { board, day } = loadFestaDay();
const creek = board.tiles.flatMap((t, i) => (t.playable && t.type === "creek" ? [i] : []));
const khazans = board.tiles.flatMap((t, i) => (t.playable && t.type === "khazan" ? [i] : []));
const bare = board.tiles.flatMap((t, i) => (t.playable && t.type === "bank" && !t.standing ? [i] : []));

describe("Section 44.8: does well, and its catch", () => {
  it("the four pairs, word for word", () => {
    expect([T.ACTION_COPY.desilt.good, T.ACTION_COPY.desilt.catch]).toEqual(["Works at once: a deeper creek carries water away.", "The silt comes back."]);
    expect([T.ACTION_COPY.mangrove.good, T.ACTION_COPY.mangrove.catch]).toEqual(["Slow the water and shelter crabs, fish and birds.", "Only where the bank is bare mud."]);
    expect([T.ACTION_COPY.khazan.good, T.ACTION_COPY.khazan.catch]).toEqual(["Soaks up flood water.", "Far from the Festa, so each one helps less."]);
    expect([T.ACTION_COPY.wall.good, T.ACTION_COPY.wall.catch]).toEqual(["The strongest, right behind it.", "Pushes water across and along the creek, and leaves less life on the bank."]);
  });

  it("the cost rows", () => {
    expect(T.siltRow(2)).toBe("Silt came back: 2 stretches");
    expect(T.cutRow(1)).toBe("Mangroves cut: 1");
    expect(T.pushRow(4)).toBe("Walls pushed water onto: 4 homes");
    expect(T.natureRow(96.4)).toBe("Nature on the creek: 96%");
  });

  it("the pictures are taken on a bare playable bank", () => {
    const b = pickPictureBank(board);
    expect(board.tiles[b].playable && board.tiles[b].type === "bank" && !board.tiles[b].standing).toBe(true);
  });
});

describe("Section 44.8: what it cost", () => {
  it("silt comes back on stretches desilted more than 8 actions before a flood", () => {
    const plan = [creek[0], creek[1], ...khazans.slice(0, 13)];
    expect(siltBack(board, plan, 0)).toBe(0);
    expect(siltBack(board, plan, 1)).toBe(2);
    expect(dayCosts(day, plan, 1).silt).toBe(2);
  });

  it("counts the mangroves cut, the homes pushed, and nature", () => {
    const plan = [board.standing[0] + WALL, bare[0] + WALL];
    const c = dayCosts(day, plan, 1);
    expect(c.cut).toBe(1);
    expect(c.pushed).toBe(pushedHomes(day, plan, 1).homes);
    expect(c.nature).toBeLessThan(100);
  });

  it("the tip names the biggest cost and one way round it", () => {
    // walls that push water onto homes
    const tip = costTip(day, [743 + WALL])!; // Section 44 balance: 743 (was 1113) pushes water onto a home
    expect(tip.line).toMatch(/^Your walls held, but pushed water onto \d+ homes? across the creek\. Try a khazan to soak it up\.$/);
    // early desilting only: the silt came back
    const early = [...creek.slice(0, 3), ...khazans.slice(0, 12)];
    expect(costTip(day, early)!.line).toMatch(/silt came back in 3 stretches/);
    // many walls: nature fell furthest
    const walls = bare.slice(0, 15).map((b) => b + WALL);
    expect(costTip(day, walls)!.line).toMatch(/^Nature on the creek fell to \d+%\. Plant mangroves on bare mud to bring it back\.$/);
    // a day that cost nothing: no tip, so the card praises the mix
    expect(costTip(day, [...bare.slice(0, 5), ...khazans.slice(0, 10)])).toBeNull();
    expect(PRAISE_MIX.rule.startsWith("In this game")).toBe(true);
  });
});
