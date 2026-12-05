# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=16 random=200`

Homes by the creek: 81; at risk with nothing built: 15 in the high tide, 81 in the second flood. Most points a day can give: 1260.
- Nothing built: high tide 15 of 15 lost, second flood 81 of 81 lost; Festa dry then wet; 0 of 6 stars, 0 points.
- 200 random runs (seed 42): points median 1240, worst 900, best 1260; homes lost in the high tide median 0, worst 12; in the second flood median 2, worst 33; the Festa dry in 200 of 200.
  Stars: median 6 of 6, worst 2, best 6.
- 200 random runs by kind (seed 43: each action a random one of the four kinds, on a random tile that takes it): stars median 6 of 6, worst 2, best 6; points median 1240, worst 950; the Festa dry in 200 of 200.
- Only mangroves (the best plan of that kind alone): high tide 0 of 15 lost, second flood 69 of 81 lost; Festa dry then wet; 3 of 6 stars, 270 points.
- Only walls (the best plan of that kind alone): high tide 3 of 15 lost, second flood 72 of 81 lost; Festa dry then wet; 2 of 6 stars, 210 points.
- Only khazans (the best plan of that kind alone): high tide 2 of 15 lost, second flood 71 of 81 lost; Festa dry then wet; 3 of 6 stars, 230 points.
- Only desilting (the best plan of that kind alone): high tide 12 of 15 lost, second flood 59 of 81 lost; Festa dry then wet; 0 of 6 stars, 250 points.
- The best plan (16 restarts, 3 s): high tide 0 of 15 lost, second flood 0 of 81 lost; Festa dry then dry; 6 of 6 stars, 1260 points.
  Its actions: 1 mangrove (tile 901), 2 wall (tile 903), 3 desilt (tile 1112), 4 wall (tile 1220), 5 wall (tile 743), 6 khazan (tile 1662), 7 desilt (tile 1166), 8 desilt (tile 850), 9 mangrove (tile 796), 10 wall (tile 1004), 11 mangrove (tile 428), 12 desilt (tile 429), 13 mangrove (tile 430), 14 mangrove (tile 464), 15 desilt (tile 465).
