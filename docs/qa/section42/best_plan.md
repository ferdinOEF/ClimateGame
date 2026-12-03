# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=16 random=200`

Homes by the creek: 131; at risk with nothing built: 68 in the high tide, 131 in the second flood. Most points a day can give: 2290.
- Nothing built: high tide 68 of 68 lost, second flood 131 of 131 lost; Festa dry then wet; 0 of 6 stars, 0 points.
- 200 random runs (seed 42): points median 80, worst 0, best 1330; homes lost in the high tide median 68, worst 68; in the second flood median 125, worst 131; the Festa dry in 7 of 200.
- Only mangroves (the best plan of that kind alone): high tide 6 of 68 lost, second flood 100 of 131 lost; Festa dry then dry; 3 of 6 stars, 1230 points.
- Only khazans (the best plan of that kind alone): high tide 56 of 68 lost, second flood 104 of 131 lost; Festa dry then wet; 0 of 6 stars, 390 points.
- Only desilting (the best plan of that kind alone): high tide 8 of 68 lost, second flood 23 of 131 lost; Festa dry then dry; 5 of 6 stars, 1980 points.
- The best plan (16 restarts, 19 s): high tide 0 of 68 lost, second flood 0 of 131 lost; Festa dry then dry; 6 of 6 stars, 2290 points.
  Its actions: 1 mangrove (tile 225), 2 mangrove (tile 1199), 3 mangrove (tile 564), 4 desilt (tile 1416), 5 khazan (tile 1742), 6 mangrove (tile 1144), 7 desilt (tile 1307), 8 desilt (tile 1362), 9 desilt (tile 358), 10 desilt (tile 477), 11 desilt (tile 299), 12 desilt (tile 265), 13 mangrove (tile 56), 14 mangrove (tile 131), 15 desilt (tile 224).
