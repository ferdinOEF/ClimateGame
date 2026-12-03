# Section 42.2: tuning, one change at a time

`npx tsx tools/festa/tuneSteps.ts`. Each row adds one change to the row above. "Lost" is homes lost in the high tide and in the second flood (the best plan the search finds, scored by the game's own resolveDay); the one-kind columns are the best plan of that kind alone.

Before tuning, Section 42.2 settled what a home is (src/core/festa/board.ts, rules.ts): a building within 150 m of the creek's centre line (the Mandovi's own shore and its islands flood too, but no action reaches them), on land (a few buildings are drawn with an edge on the mud bank or the river, ground from -0.22 to 0.32 m), that a flood reaches with nothing built; flooded when the mean depth over its footprint is more than 0.05 m. Every row uses those rules.

| Change | Homes at risk | Best plan: lost (high tide, second) | Festa (second) | Only mangroves | Only khazans | Only desilting |
|---|---|---|---|---|---|---|
| Start: the numbers Section 42.1 began with | 81, 131 | 59, 100 | dry | 61, 127 | 79, 125 | 73, 104 |
| Mangrove caps 0.45 and 0.45 m to 1.4 and 1.1 m | 81, 131 | 27, 51 | dry | 27, 116, Festa dry | 79, 125 | 73, 104 |
| Khazan caps 0.35 and 0.5 m to 1.0 and 1.4 m | 81, 131 | 24, 43 | dry | 27, 116, Festa dry | 75, 111 | 73, 104 |
| Desilting caps 0.15 and 0.7 m to 0.8 and 1.5 m | 81, 131 | 12, 8 | dry | 27, 116, Festa dry | 75, 111 | 19, 23, Festa dry |
| Desilting strength 0.6 to 0.5 | 81, 131 | 16, 10 | dry | 27, 116, Festa dry | 75, 111 | 28, 39, Festa dry |
| Mangrove reach 120 m to 200 m | 81, 131 | 4, 3 | dry | 12, 100, Festa dry | 75, 111 | 28, 39, Festa dry |
| Khazan reach 250 m to 300 m | 81, 131 | 3, 2 | dry | 12, 100, Festa dry | 70, 104 | 28, 39, Festa dry |
| Desilting reach 300 m to 400 m | 81, 131 | 2, 0 | dry | 12, 100, Festa dry | 70, 104 | 16, 22, Festa dry |
| High tide level 2.33 m to 2.1 m | 68, 131 | 0, 0 | dry | 6, 100, Festa dry | 56, 104 | 8, 23, Festa dry |
