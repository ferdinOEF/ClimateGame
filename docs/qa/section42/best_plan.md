# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=16 random=200`

Homes by the creek: 131; at risk with nothing built: 68 in the high tide, 131 in the second flood. Most points a day can give: 2290.
- Nothing built: high tide 68 of 68 lost, second flood 131 of 131 lost; Festa dry then wet; 0 of 6 stars, 0 points.
- 200 random runs (seed 42): points median 50, worst 0, best 740; homes lost in the high tide median 68, worst 68; in the second flood median 127, worst 131; the Festa dry in 2 of 200.
- Only mangroves (the best plan of that kind alone): high tide 0 of 68 lost, second flood 75 of 131 lost; Festa dry then dry; 4 of 6 stars, 1540 points.
- Only walls (the best plan of that kind alone): high tide 22 of 68 lost, second flood 88 of 131 lost; Festa dry then dry; 3 of 6 stars, 1190 points.
- Only khazans (the best plan of that kind alone): high tide 58 of 68 lost, second flood 108 of 131 lost; Festa dry then wet; 0 of 6 stars, 330 points.
- Only desilting (the best plan of that kind alone): high tide 8 of 68 lost, second flood 22 of 131 lost; Festa dry then dry; 5 of 6 stars, 1990 points.
- The best plan (16 restarts, 23 s): high tide 0 of 68 lost, second flood 0 of 131 lost; Festa dry then dry; 6 of 6 stars, 2290 points.
  Its actions: 1 mangrove (tile 1386), 2 mangrove (tile 108), 3 mangrove (tile 1709), 4 mangrove (tile 745), 5 mangrove (tile 956), 6 desilt (tile 79), 7 desilt (tile 1439), 8 desilt (tile 1166), 9 desilt (tile 429), 10 desilt (tile 322), 11 desilt (tile 850), 12 mangrove (tile 287), 13 mangrove (tile 156), 14 mangrove (tile 154), 15 desilt (tile 109).
