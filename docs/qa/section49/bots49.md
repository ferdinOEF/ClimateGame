# Section 49.4: homes lost per storm, 20 bot seeds, dredging and never dredging

Median homes lost in each storm (worst seed), then median creek side homes lost [worst]; stars the median total.

| Strategy | Dredges | 2030 cyclone | 2040 flood | 2050 storm | Stars |
| --- | --- | --- | --- | --- | --- |
| Nothing built | never | 7 (7); creek 4 [4] | 46 (46); creek 4 [4] | 20 (20); creek 0 [0] | 0 |
| Casual, dredging | 20 of 20: 2026 (20) | 0.5 (2); creek 0 [0] | 8 (13); creek 0 [0] | 14 (19); creek 0 [0] | 6 |
| Casual, never dredging | never | 4 (6); creek 4 [4] | 12.5 (16); creek 4 [4] | 13.5 (19); creek 0 [0] | 5 |
| Greedy, dredging (made to dredge in its first year) | 20 of 20: 2026 (20) | 3 (3); creek 0 [0] | 29 (38); creek 0 [0] | 16.5 (21); creek 0 [0] | 4 |
| Greedy, never dredging | never | 7 (7); creek 4 [4] | 30.5 (42); creek 4 [4] | 16 (21); creek 0 [0] | 2 |
| Smart, dredging | 20 of 20: 2026 (20) | 0 (0); creek 0 [0] | 0.5 (5); creek 0 [0] | 4 (11); creek 0 [0] | 6.5 |
| Smart, never dredging | never | 4 (4); creek 4 [4] | 4 (8); creek 4 [4] | 2 (12); creek 0 [0] | 6 |
| Far, dredging (made to dredge in its first year) | 20 of 20: 2026 (20) | 3 (3); creek 0 [0] | 42 (42); creek 0 [0] | 20 (20); creek 0 [0] | 1 |
| Far, never dredging | never | 7 (7); creek 4 [4] | 46 (46); creek 4 [4] | 20 (20); creek 0 [0] | 0 |
| Random, dredging | 13 of 20: 2026, 2027, 2028, 2029, 2031, 2034, 2036, 2037, 2041, 2043, 2045, 2047 (2) | 7 (7); creek 4 [4] | 27 (37); creek 4 [4] | 17 (27); creek 0 [0] | 2 |
| Random, never dredging | never | 7 (7); creek 4 [4] | 27.5 (39); creek 4 [4] | 17.5 (24); creek 0 [0] | 2 |
| Nature only, dredging | 20 of 20: 2026 (20) | 0 (0); creek 0 [0] | 4 (7); creek 0 [0] | 9 (12); creek 0 [0] | 8 |
| Nature only, never dredging | never | 4 (4); creek 4 [4] | 8 (10); creek 4 [4] | 10 (12); creek 0 [0] | 5 |
| Seawalls only, dredging | 20 of 20: 2026 (20) | 2 (2); creek 0 [0] | 42 (42); creek 0 [0] | 5 (11); creek 0 [0] | 2 |
| Seawalls only, never dredging | never | 6 (6); creek 4 [4] | 46 (46); creek 4 [4] | 5 (8); creek 0 [0] | 1 |
| Guided (objective first), dredging | 20 of 20: 2027 (20) | 0 (0); creek 0 [0] | 1 (3); creek 0 [0] | 10 (11); creek 0 [0] | 7 |
| Guided (objective first), never dredging | never | 4 (4); creek 4 [4] | 5 (7); creek 4 [4] | 9 (11); creek 0 [0] | 6 |
| Best plan (docs/qa/section49/bestplan) | 2026 | 0 | 0 | 0 | 9 |

Never dredging, the creek takes 4 creek side homes in the 2030 cyclone and the other 4 in the 2040 flood, so all 8 are
lost by 2050; the 2050 storm shows 0 because a ruined home stays ruined (there is none left for it to take).
