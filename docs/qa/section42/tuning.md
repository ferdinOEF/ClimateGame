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

## Section 43.4: tuning with the new strip and the wall, one change at a time

`npx tsx tools/festa/tune43.ts <row>`. Each row adds one change to the row above. "Lost" is homes lost in the high tide and in the second flood; the one kind columns are the best plan of that kind alone (homes lost in each flood, whether the Festa stays dry in the second flood, stars). The last row also gives the median random day (each action a random kind on a random tile it fits, 200 days). Targets: with one kind only the Festa floods and at most 3 stars; a mix keeps every home and the Festa dry; the median random day 1 or 2 stars.

| Change | Homes at risk | Best plan: lost, stars | Festa (second) | Only mangroves | Only walls | Only khazans | Only desilting | Random median |
|---|---|---|---|---|---|---|---|---|
| Start: the numbers Section 43.3 left (walls at their first numbers) | 68, 131 | 0, 0, 6★ | dry | 0, 75, Festa dry, 4★ | 22, 88, Festa dry, 3★ | 58, 108, 0★ | 8, 22, Festa dry, 5★ |  |
| High tide level 2.1 m to 1.7 m | 20, 131 | 0, 0, 6★ | dry | 0, 75, Festa dry, 4★ | 7, 89, Festa dry, 3★ | 14, 108, 1★ | 0, 22, Festa dry, 5★ |  |
| Mangrove cap in the second flood 1.1 m to 0.72 m | 20, 131 | 0, 5, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 14, 108, 1★ | 0, 22, Festa dry, 5★ |  |
| Mangrove reach 200 m to 320 m | 20, 131 | 0, 1, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 14, 108, 1★ | 0, 22, Festa dry, 5★ |  |
| Mangrove strength 0.75 to 0.9 | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 14, 108, 1★ | 0, 22, Festa dry, 5★ |  |
| Khazan cap in the high tide 1.0 m to 1.2 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 13, 108, 1★ | 0, 22, Festa dry, 5★ |  |
| Khazan cap in the second flood 1.4 m to 0.9 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 13, 112, 1★ | 0, 22, Festa dry, 5★ |  |
| Khazan reach 300 m to 520 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 3, 94, 3★ | 0, 22, Festa dry, 5★ |  |
| Khazan strength 0.55 to 0.7 | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 3, 93, 3★ | 0, 22, Festa dry, 5★ |  |
| Desilting cap in the high tide 0.8 m to 0.05 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 3, 93, 3★ | 16, 22, Festa dry, 2★ |  |
| Desilting cap in the second flood 1.5 m to 0.95 m | 20, 131 | 0, 5, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 3, 93, 3★ | 16, 88, 1★ |  |
| Desilting strength 0.5 to 0.85 | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 3, 93, 3★ | 15, 86, 1★ |  |
| Desilting reach 400 m to 500 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 3, 93, 3★ | 15, 86, 1★ |  |
| Desilting width along the creek 200 m to 260 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 7, 89, Festa dry, 3★ | 3, 93, 3★ | 15, 81, 1★ |  |
| Wall cap in the second flood 1.6 m to 0.95 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 8, 124, 2★ | 3, 93, 3★ | 15, 81, 1★ |  |
| Wall reach 75 m to 90 m | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 5, 119, 2★ | 3, 93, 3★ | 15, 81, 1★ |  |
| Wall strength 0.95 to 1.0 | 20, 131 | 0, 0, 6★ | dry | 0, 93, 3★ | 5, 118, 2★ | 3, 93, 3★ | 15, 81, 1★ | 1★ |
