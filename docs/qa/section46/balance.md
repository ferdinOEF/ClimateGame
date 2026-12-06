# Section 46.6: the balance record

`npx tsx tools/festa/balance46.ts` (every legal mix of 10 actions on the real board; the game's numbers are not changed)

Numbers: SURGE_CM 98, KHAZAN_CM 15, MANGROVE_CM 11, DESILT_FULL_CM 6, DESILT_FULL_COUNT 2, DESILT_LATER_CM 3, FRONT_WALLS_CM 45, CUT_CM 11, PARTLY_UP_TO_CM 10.

Playable: 5 khazans, 11 bare banks, 4 with standing mangroves, 18 creek tiles. In front of the Festa: 798, 851, 903.

## Days

- Nothing built: fully flooded, 98 cm over; 40 points (Festa 0, biodiversity 40).
- Each kind alone, 5 khazans (and 5 walls elsewhere): fully flooded, 23 cm over; 40 points (Festa 0, biodiversity 40).
- Each kind alone, 10 mangroves: dry, 12 cm to spare; 640 points (Festa 500, biodiversity 140).
- Each kind alone, 10 desilts: fully flooded, 62 cm over; 40 points (Festa 0, biodiversity 40).
- Each kind alone, the 3 walls in front (and 7 walls elsewhere): fully flooded, 64 cm over; 30 points (Festa 0, biodiversity 30).

The owner's scenarios (count terms pinned in tests/festa/rules.test.ts; on real tiles the front walls cut one standing bank, 903, not three):

| Scenario | By the counts | On real tiles |
|---|---|---|
| 5 mangroves, 2 khazans, 3 desilts | dry, 2 cm to spare | dry, 2 cm to spare |
| 5 mangroves, 1 khazan, 4 desilts | partly, 10 cm over | partly, 10 cm over |
| 4 mangroves, 2 khazans, 4 desilts | partly, 6 cm over | partly, 6 cm over |
| 3 walls in front cutting 3 mangroves, 5 khazans, 2 desilts | dry, 1 cm to spare | dry, 23 cm to spare |
| 3 walls in front cutting 3 mangroves, 4 khazans, 3 desilts | fully flooded, 11 cm over | dry, 11 cm to spare |
| 5 khazans, 5 desilts | partly, 2 cm over | partly, 2 cm over |
| 5 mangroves, 2 khazans, 2 desilts, 1 wall | partly, 1 cm over | partly, 1 cm over |

Every legal mix (367): dry 84 (23%), partly 49 (13%), fully flooded 234 (64%).
200 random days (seed 42, each action a random kind on a random free tile): dry 7 (3.5%), partly 16 (8.0%), fully flooded 177 (88.5%).
The best plan (0 khazans, 10 mangroves, 0 desilts): dry, 12 cm to spare; 640 points (Festa 500, biodiversity 140) (pinned by tests/festa/bestPlan.test.ts).

## The owner's aims, with the game's numbers

- HOLDS: a win (dry) is always possible in 10 actions.
- FAILS: at least 2 khazans are needed to win.
- HOLDS: 5 mangroves with 2 khazans can win.
- FAILS: walls that cut mangroves need all 5 khazans (on this board: the front walls, which cut 903).
- FAILS: the same in the owner's counts (front walls cutting 3 mangroves): fewer than 5 khazans never wins.
- HOLDS: many plans come close (at least 10% of mixes within 10 cm of dry, either side).
  (dry mixes 84; within 10 cm of dry either side 86 of 367)

## The smallest change to one number for each failing aim

### at least 2 khazans are needed to win

Fixed, keeping every aim that holds now, by: SURGE_CM 98 → 116; MANGROVE_CM 11 → 8.

### walls that cut mangroves need all 5 khazans (on this board: the front walls, which cut 903)

Fixed, keeping every aim that holds now, by: FRONT_WALLS_CM 45 → 15; CUT_CM 11 → 41.
- SURGE_CM 98 → 128: breaks "5 mangroves with 2 khazans can win", "many plans come close (at least 10% of mixes within 10 cm of dry, either side)".

### the same in the owner's counts (front walls cutting 3 mangroves): fewer than 5 khazans never wins

Fixed, keeping every aim that holds now, by: SURGE_CM 98 → 106; KHAZAN_CM 15 → 13; FRONT_WALLS_CM 45 → 37; MANGROVE_CM 11 → 8; CUT_CM 11 → 14.

### Every aim at once

No single number, at any value from 0 to four times its own, meets every aim at once. Meeting them all needs two numbers changed, or a new rule (for example, a cap on how many planted banks count), which is the owner's call.

