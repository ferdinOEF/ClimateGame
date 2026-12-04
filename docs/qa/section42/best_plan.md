# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=16 random=200`

Homes by the creek: 131; at risk with nothing built: 68 in the high tide, 131 in the second flood. Most points a day can give: 2290.
- Nothing built: high tide 68 of 68 lost, second flood 131 of 131 lost; Festa dry then wet; 0 of 6 stars, 0 points.
- 200 random runs (seed 42): points median 50, worst 0, best 770; homes lost in the high tide median 68, worst 68; in the second flood median 127, worst 131; the Festa dry in 5 of 200.
- Only mangroves (the best plan of that kind alone): high tide 0 of 68 lost, second flood 77 of 131 lost; Festa dry then dry; 4 of 6 stars, 1520 points.
- Only walls (the best plan of that kind alone): high tide 22 of 68 lost, second flood 87 of 131 lost; Festa dry then dry; 3 of 6 stars, 1200 points.
- Only khazans (the best plan of that kind alone): high tide 58 of 68 lost, second flood 108 of 131 lost; Festa dry then wet; 0 of 6 stars, 330 points.
- Only desilting (the best plan of that kind alone): high tide 8 of 68 lost, second flood 22 of 131 lost; Festa dry then dry; 5 of 6 stars, 1990 points.
- The best plan (16 restarts, 23 s): high tide 0 of 68 lost, second flood 0 of 131 lost; Festa dry then dry; 6 of 6 stars, 2290 points.
  Its actions: 1 khazan (tile 1662), 2 mangrove (tile 1222), 3 mangrove (tile 1709), 4 mangrove (tile 745), 5 mangrove (tile 202), 6 mangrove (tile 851), 7 desilt (tile 289), 8 desilt (tile 1385), 9 desilt (tile 1112), 10 desilt (tile 500), 11 desilt (tile 322), 12 mangrove (tile 200), 13 mangrove (tile 248), 14 desilt (tile 155), 15 mangrove (tile 108).
