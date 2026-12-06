# Section 42.2: the best Festa plan

`npx tsx tools/festa/bestPlan.ts restarts=32 random=200`

Homes by the creek: 79; at risk with nothing built: 9 in the high tide, 79 in the second flood. Most points a day can give: 1180.
- Nothing built: high tide 9 of 9 lost, second flood 79 of 79 lost; Festa dry then wet; 1 of 5 stars, 100 points.
- 200 random runs (seed 42): points median 1230, worst 530, best 1310; homes lost in the high tide median 0, worst 10; in the second flood median 4, worst 69; the Festa dry in 198 of 200.
  Stars: median 3 of 5, worst 0, best 5.
- 200 random runs by kind (seed 43: each action a random one of the four kinds, on a random tile that takes it): stars median 3 of 5, worst 1, best 5; points median 1260, worst 610; the Festa dry in 200 of 200.
- Only mangroves (the best plan of that kind alone): high tide 2 of 9 lost, second flood 75 of 79 lost; Festa dry then wet; 1 of 5 stars, 360 points.
- Only walls (the best plan of that kind alone): high tide 7 of 9 lost, second flood 77 of 79 lost; Festa dry then wet; 0 of 5 stars, 140 points.
- Only khazans (the best plan of that kind alone): high tide 0 of 9 lost, second flood 10 of 79 lost; Festa dry then dry; 4 of 5 stars, 1180 points.
- Only desilting (the best plan of that kind alone): high tide 6 of 9 lost, second flood 68 of 79 lost; Festa dry then dry; 2 of 5 stars, 540 points.
- Only the open field's 9 khazans: high tide 0 of 9 lost, second flood 10 of 79 lost; Festa dry then dry; 4 of 5 stars, 1180 points.
- The best plan (32 restarts, 14 s): high tide 0 of 9 lost, second flood 0 of 79 lost; Festa dry then dry; 5 of 5 stars, 1390 points.
  Its actions: 1 khazan (tile 1332), 2 khazan (tile 1333), 3 mangrove (tile 1386), 4 mangrove (tile 587), 5 mangrove (tile 690), 6 khazan (tile 1388), 7 desilt (tile 850), 8 mangrove (tile 464), 9 mangrove (tile 428), 10 mangrove (tile 589), 11 mangrove (tile 636), 12 mangrove (tile 688), 13 mangrove (tile 430), 14 mangrove (tile 743), 15 mangrove (tile 745).
- The best plan without walls: high tide 0 of 9 lost, second flood 0 of 79 lost; Festa dry then dry; 5 of 5 stars, 1390 points; nature 127%.
- The best plan's nature: 127%; its walls: 0, on 0 banks with standing mangroves.
