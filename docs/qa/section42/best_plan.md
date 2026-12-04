# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=16 random=200`

Homes by the creek: 131; at risk with nothing built: 20 in the high tide, 131 in the second flood. Most points a day can give: 1810.
- Nothing built: high tide 20 of 20 lost, second flood 131 of 131 lost; Festa dry then wet; 0 of 6 stars, 0 points.
- 200 random runs (seed 42): points median 170, worst 0, best 870; homes lost in the high tide median 19, worst 20; in the second flood median 117, worst 131; the Festa dry in 5 of 200.
  Stars: median 0 of 6, worst 0, best 3.
- 200 random runs by kind (seed 43: each action a random one of the four kinds, on a random tile that takes it): stars median 1 of 6, worst 0, best 5; points median 440, worst 30; the Festa dry in 55 of 200.
- Only mangroves (the best plan of that kind alone): high tide 0 of 20 lost, second flood 93 of 131 lost; Festa dry then wet; 3 of 6 stars, 580 points.
- Only walls (the best plan of that kind alone): high tide 5 of 20 lost, second flood 118 of 131 lost; Festa dry then wet; 2 of 6 stars, 280 points.
- Only khazans (the best plan of that kind alone): high tide 3 of 20 lost, second flood 93 of 131 lost; Festa dry then wet; 3 of 6 stars, 550 points.
- Only desilting (the best plan of that kind alone): high tide 15 of 20 lost, second flood 81 of 131 lost; Festa dry then wet; 1 of 6 stars, 550 points.
- The best plan (16 restarts, 33 s): high tide 0 of 20 lost, second flood 0 of 131 lost; Festa dry then dry; 6 of 6 stars, 1810 points.
  Its actions: 1 mangrove (tile 1220), 2 khazan (tile 1766), 3 desilt (tile 17), 4 desilt (tile 1166), 5 desilt (tile 1057), 6 khazan (tile 1662), 7 wall (tile 743), 8 desilt (tile 406), 9 mangrove (tile 499), 10 mangrove (tile 202), 11 desilt (tile 1005), 12 wall (tile 796), 13 desilt (tile 201), 14 desilt (tile 155), 15 mangrove (tile 56).
