/**
 * Section 51.2: the north bank of the Mandovi in numbers. Its tiles and homes, and for each storm on the untouched
 * start board: the north bank homes in the storm's path (water or wind over the house loss line), and the homes the
 * game counts (`housesTotal`), which should hold none of them. Also the first sea tiles the board has.
 *
 *   npx tsx tools/section51/northBankCount.ts
 */
import { BOT_LEVEL, newRun } from "../panjimBots/bots";
import { computeCombos } from "../../src/core/combos";
import { shelterOf } from "../../src/core/climate";
import { resolveChallenge } from "../../src/core/zones";
import { ELEMENT_BY_ID } from "../../src/core/elements";
import { mapById } from "../../src/levels/levelMap";

const map = mapById("panaji")!;
const run = newRun("north-bank", BOT_LEVEL);
const state = run.state;
const bank = map.tiles.filter((t) => t.northBank).map((t) => `${t.coord.q},${t.coord.r}`);
const isHome = (key: string): boolean => {
  const inst = state.elements.get(key);
  return !!inst && ELEMENT_BY_ID.get(inst.elementId)?.kind === "building";
};
const bankHomes = bank.filter(isHome);
const firstSea = map.tiles.filter((t) => state.isFirstSea(t.coord)).length;
console.log(JSON.stringify({ northBankTiles: bank.length, northBankHomes: bankHomes.length, firstSeaTiles: firstSea }));
const climate = run.climate!;
const scale = run.houseRule?.resilience ?? climate.intensityPerStrength;
for (const challenge of run.schedule) {
  const board = state.clone();
  board.turn = challenge.turn - 1;
  const damage = new Map<string, number>();
  const outcome = resolveChallenge(board, run.zones!, challenge.kind, run.intensityOf(challenge), climate.intensityPerStrength, computeCombos(board).bonus, run.houseStarsFor(challenge), run.houseRule, (key, _w, _h, d) => damage.set(key, Math.max(damage.get(key) ?? 0, d)), run.landfallOf(challenge), shelterOf(challenge), challenge.wind);
  const inPath = bankHomes.filter((key) => (damage.get(key) ?? 0) >= scale);
  const counted = outcome.damagedHouses.filter((key) => bank.includes(key)).length;
  console.log(JSON.stringify({ storm: challenge.id, northBankHomesInPath: inPath.length, northBankHomesCounted: counted, homesCounted: outcome.housesTotal, homesLostWithNothingBuilt: outcome.housesDamaged }));
}
