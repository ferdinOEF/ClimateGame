# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=16 random=200`

Homes by the creek: 131; at risk with nothing built: 68 in the high tide, 131 in the second flood. Most points a day can give: 2290.
- Nothing built: high tide 68 of 68 lost, second flood 131 of 131 lost; Festa dry then wet; 0 of 6 stars, 0 points.
- 200 random runs (seed 42): points median 110, worst 0, best 1000; homes lost in the high tide median 67, worst 68; in the second flood median 124, worst 131; the Festa dry in 12 of 200.
- Only mangroves (the best plan of that kind alone): high tide 0 of 68 lost, second flood 77 of 131 lost; Festa dry then dry; 4 of 6 stars, 1520 points.
- Only khazans (the best plan of that kind alone): high tide 58 of 68 lost, second flood 108 of 131 lost; Festa dry then wet; 0 of 6 stars, 330 points.
- Only desilting (the best plan of that kind alone): high tide 8 of 68 lost, second flood 22 of 131 lost; Festa dry then dry; 5 of 6 stars, 1990 points.
- The best plan (16 restarts, 20 s): high tide 0 of 68 lost, second flood 0 of 131 lost; Festa dry then dry; 6 of 6 stars, 2290 points.
  Its actions: 1 mangrove (tile 108), 2 mangrove (tile 798), 3 desilt (tile 1439), 4 mangrove (tile 1222), 5 mangrove (tile 1709), 6 mangrove (tile 202), 7 desilt (tile 902), 8 desilt (tile 1385), 9 desilt (tile 27), 10 desilt (tile 465), 11 desilt (tile 322), 12 desilt (tile 109), 13 desilt (tile 381), 14 desilt (tile 1330), 15 mangrove (tile 154).
