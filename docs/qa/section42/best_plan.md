# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=32 random=200`

Homes by the creek: 79; at risk with nothing built: 9 in the high tide, 79 in the second flood. Most points a day can give: 1180.
- Nothing built: high tide 9 of 9 lost, second flood 79 of 79 lost; Festa dry then wet; 1 of 5 stars, 100 points.
- 200 random runs (seed 42): points median 920, worst 210, best 1220; homes lost in the high tide median 3, worst 11; in the second flood median 32, worst 72; the Festa dry in 182 of 200.
  Stars: median 1 of 5, worst 0, best 4.
- 200 random runs by kind (seed 43: each action a random one of the four kinds, on a random tile that takes it): stars median 2 of 5, worst 0, best 4; points median 1050, worst 660; the Festa dry in 194 of 200.
- Only mangroves (the best plan of that kind alone): high tide 2 of 9 lost, second flood 75 of 79 lost; Festa dry then wet; 1 of 5 stars, 360 points.
- Only walls (the best plan of that kind alone): high tide 7 of 9 lost, second flood 77 of 79 lost; Festa dry then wet; 0 of 5 stars, 140 points.
- Only khazans (the best plan of that kind alone): high tide 2 of 9 lost, second flood 47 of 79 lost; Festa dry then wet; 1 of 5 stars, 490 points.
- Only desilting (the best plan of that kind alone): high tide 6 of 9 lost, second flood 68 of 79 lost; Festa dry then dry; 2 of 5 stars, 540 points.
- The best plan (32 restarts, 20 s): high tide 0 of 9 lost, second flood 0 of 79 lost; Festa dry then dry; 5 of 5 stars, 1350 points.
  Its actions: 1 khazan (tile 1662), 2 mangrove (tile 743), 3 mangrove (tile 798), 4 wall (tile 1004), 5 mangrove (tile 690), 6 khazan (tile 1663), 7 desilt (tile 744), 8 mangrove (tile 430), 9 mangrove (tile 796), 10 mangrove (tile 1386), 11 mangrove (tile 587), 12 desilt (tile 689), 13 wall (tile 688), 14 desilt (tile 797), 15 khazan (tile 1715).
- The best plan without walls: high tide 0 of 9 lost, second flood 6 of 79 lost; Festa dry then dry; 4 of 5 stars, 1300 points; nature 120%.
- The best plan's nature: 115%; its walls: 2, on 0 banks with standing mangroves.
