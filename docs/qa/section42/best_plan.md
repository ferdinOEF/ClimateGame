# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=16 random=200`

Homes by the creek: 81; at risk with nothing built: 17 in the high tide, 81 in the second flood. Most points a day can give: 1280.
- Nothing built: high tide 17 of 17 lost, second flood 81 of 81 lost; Festa dry then wet; 0 of 6 stars, 0 points.
- 200 random runs (seed 42): points median 1040, worst 640, best 1280; homes lost in the high tide median 6, worst 20; in the second flood median 17, worst 52; the Festa dry in 200 of 200.
  Stars: median 4 of 6, worst 1, best 6.
- 200 random runs by kind (seed 43: each action a random one of the four kinds, on a random tile that takes it): stars median 5 of 6, worst 1, best 6; points median 1110, worst 630; the Festa dry in 200 of 200.
- Only mangroves (the best plan of that kind alone): high tide 9 of 17 lost, second flood 79 of 81 lost; Festa dry then wet; 1 of 6 stars, 100 points.
- Only walls (the best plan of that kind alone): high tide 7 of 17 lost, second flood 75 of 81 lost; Festa dry then dry; 2 of 6 stars, 470 points.
- Only khazans (the best plan of that kind alone): high tide 5 of 17 lost, second flood 66 of 81 lost; Festa dry then wet; 2 of 6 stars, 270 points.
- Only desilting (the best plan of that kind alone): high tide 13 of 17 lost, second flood 39 of 81 lost; Festa dry then dry; 1 of 6 stars, 760 points.
- The best plan (16 restarts, 14 s): high tide 0 of 17 lost, second flood 0 of 81 lost; Festa dry then dry; 6 of 6 stars, 1280 points.
  Its actions: 1 wall (tile 430), 2 khazan (tile 1662), 3 wall (tile 501), 4 khazan (tile 1664), 5 wall (tile 743), 6 desilt (tile 1112), 7 desilt (tile 850), 8 desilt (tile 1005), 9 khazan (tile 1663), 10 mangrove (tile 587), 11 desilt (tile 500), 12 desilt (tile 544), 13 wall (tile 466), 14 desilt (tile 465), 15 desilt (tile 429).
