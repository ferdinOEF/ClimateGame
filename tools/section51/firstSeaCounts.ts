/** Section 51.2: the first sea counts the tests pin (Campal's, the seawall's). npx tsx tools/section51/firstSeaCounts.ts */
import { BOT_LEVEL, newRun } from "../panjimBots/bots";
import { axialDistance } from "../../src/core/hex";
const s = newRun("x", BOT_LEVEL).state;
const tiles = [...s.placed.values()];
console.log("first sea", tiles.filter((t) => s.isFirstSea(t.coord)).length, "near Campal", tiles.filter((t) => s.isFirstSea(t.coord) && axialDistance(t.coord, { q: 6, r: 10 }) <= 6).length, "seawall", tiles.filter((t) => s.canBuild(t.coord, "seawall")).length, "breakwater", tiles.filter((t) => s.canBuild(t.coord, "breakwater")).length);
