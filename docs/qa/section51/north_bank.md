# Section 51.2: the north bank of the Mandovi is out of play (owner decision of 18 December 2026)

The region: `src/core/northBank.ts` (137 tiles: the generator's north of the Mandovi land, 134, and the three sea inlets
it closes in, 0,1, 1,0 and 6,0). Drawn as tiles outside the play area are (dimmed, desaturated, 0.15 lower), its houses
greyed with it; no build, ring, hover, click or keyboard cursor there.

## Homes that used to count

None. The north bank has been scenery since Section 11.4, and scenery homes were never counted (`isScenery` in
`zones.ts`, `exposure.ts`, `forecastCone.ts`, `phaseObjectives.ts`, `stormRecord.ts`, `resiliencePoints.ts`). It holds 90
homes; with nothing built, the storms reach 0 (2030 cyclone), 3 (2040 flood) and 13 (2050 storm) of them, and the game
counted 0 in each, before and after (`tools/section51/northBankCount.ts`, `north_bank_counts.jsonl`). The homes the game
counts per storm are unchanged: 7, 50, 62.

## What changed

- First sea tiles: 83 to 62 (a sea tile that touches only the north bank is no first sea tile). Breakwater tiles 46 to
  25, seawall tiles 69 to 48, first sea tiles within 6 of Campal 17 to 8, free places on the starting board 151 to 130.
- Best plan: Section 49's breakwater at 6,0 (an inlet inside Reis Magos) is refused. Searched again
  (`npm run bestplan -- beam=20 keep=16 jobs=4 out=docs/qa/section51/bestplan seed=tools/bestPlan/seed51.json`, 292 s):
  homes unchanged, 7 of 7, 50 of 50, 62 of 62, 9 of 9, none lost; points 5915 to 5920; the last three builds differ
  (small dams at 23,0 and 22,1, a mangrove at 25,6). The no dredge search was not rerun: the new board only takes
  choices away, so its result (under 9 stars) still holds.
- Bots, 20 seeds (`bots51.md` against `../section50/bots50.md`): every median star total is unchanged. Homes lost
  medians: Casual dredging 2040 9 to 9.5; Casual never 2050 13 to 13.5; Smart dredging 2050 4 to 5.5; Smart never 2040
  4.5 to 4; Seawalls only 2040 41 to 42 and 45 to 46, 2050 6 to 5; Random within a home. Far (builds away from every
  storm) unchanged, saving no home.
- The far player (bot tooling): Panjim now has fewer places where a build changes nothing than years (17 for 25), so
  `awayOrder` keeps a build only if it still changes no storm with every earlier away build in place and all of them
  young, and once they are all built the year's action takes the last one down again (a year's action in the game).
