# Section 50.4 (same tool as Section 49.4, tools/panjimBots/table49.ts): homes lost per storm, 20 bot seeds, dredging and never dredging

Median homes lost in each storm (worst seed), then median creek side homes lost [worst]; stars the median total.

| Strategy | Dredges | 2030 cyclone | 2040 flood | 2050 storm | Stars |
| --- | --- | --- | --- | --- | --- |
| Nothing built | never | 7 (7); creek 4 [4] | 46 (46); creek 4 [4] | 20 (20); creek 0 [0] | 0 |
| Casual, dredging | 20 of 20: 2026 (20) | 0 (2); creek 0 [0] | 9 (12); creek 0 [0] | 13.5 (20); creek 0 [0] | 5 |
| Casual, never dredging | never | 4 (6); creek 4 [4] | 13.5 (17); creek 4 [4] | 13 (19); creek 0 [0] | 5 |
| Greedy, dredging (made to dredge in its first year) | 20 of 20: 2026 (20) | 3 (3); creek 0 [0] | 21 (33); creek 0 [0] | 11.5 (19); creek 0 [0] | 5.5 |
| Greedy, never dredging | never | 7 (7); creek 4 [4] | 25 (37); creek 4 [4] | 12.5 (22); creek 0 [0] | 2.5 |
| Smart, dredging | 20 of 20: 2026 (20) | 0 (0); creek 0 [0] | 0 (6); creek 0 [0] | 4 (10); creek 0 [0] | 6 |
| Smart, never dredging | never | 4 (4); creek 4 [4] | 4.5 (8); creek 4 [4] | 2 (7); creek 0 [0] | 6 |
| Far, dredging (made to dredge in its first year) | 20 of 20: 2026 (20) | 3 (3); creek 0 [0] | 42 (42); creek 0 [0] | 20 (20); creek 0 [0] | 1 |
| Far, never dredging | never | 7 (7); creek 4 [4] | 46 (46); creek 4 [4] | 20 (20); creek 0 [0] | 0 |
| Random, dredging | 13 of 20: 2026, 2027, 2028 (2), 2031, 2033, 2034, 2035, 2037 (2), 2039 (2), 2042 | 6 (7); creek 4 [4] | 24 (34); creek 0 [4] | 17 (23); creek 0 [0] | 3 |
| Random, never dredging | never | 7 (7); creek 4 [4] | 23 (33); creek 4 [4] | 17 (22); creek 0 [0] | 2 |
| Nature only, dredging | 20 of 20: 2026 (20) | 0 (0); creek 0 [0] | 4 (7); creek 0 [0] | 9 (12); creek 0 [0] | 8 |
| Nature only, never dredging | never | 4 (4); creek 4 [4] | 8 (10); creek 4 [4] | 10 (12); creek 0 [0] | 5 |
| Seawalls only, dredging | 20 of 20: 2026 (20) | 2 (2); creek 0 [0] | 41 (41); creek 0 [0] | 6 (12); creek 0 [0] | 2 |
| Seawalls only, never dredging | never | 6 (6); creek 4 [4] | 45 (45); creek 4 [4] | 6 (12); creek 0 [0] | 1 |
| Guided (objective first), dredging | 20 of 20: 2027 (20) | 0 (0); creek 0 [0] | 1 (3); creek 0 [0] | 9.5 (11); creek 0 [0] | 7 |
| Guided (objective first), never dredging | never | 4 (4); creek 4 [4] | 5 (7); creek 4 [4] | 9 (10); creek 0 [0] | 6 |
| Best plan (docs/qa/section49/bestplan) | 2026 | 0 | 0 | 0 | 9 |

Never dredging, the creek takes 4 creek side homes in the 2030 cyclone and the other 4 in the 2040 flood, so all 8 are
lost by 2050; the 2050 storm shows 0 because a ruined home stays ruined (there is none left for it to take).
