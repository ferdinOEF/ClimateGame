# Section 35.6: the points, tuned on the bots

`npx tsx tools/panjimBots/points35.ts jobs=4`, 20 seeds (`bot-seed-1` to `bot-seed-20`), 222 s. Each
bot's run was replayed with points on; the stars matched the bots' own runs on every seed (the tool stops if not).
The best plan is tools/bestPlan's for this board (`docs/qa/section48/bestplan/best_plan.json`, goal 1). "Smart" is the
mixed run (the defences it builds, a mean per run: mangrove 7.1, khazan 5.5, sandy_vegetation 3.3, seawall 2.9, small_dam 2.6, breakwater 1.8, dredge 1.0, dune 0.9); "seawalls" is Smart limited to seawalls and
breakwaters (seawall 19.9, breakwater 4.0, dredge 1.0).

## The starting values

{"home":10,"place":250,"objective":300,"coastStanding":20,"coastProtecting":30,"biodiversity":5,"veteran":50}

largest single source in a best play run 42% (Places; target at most 40%); mixed over seawalls at least 131% on every seed (target 15%); the worst best run is 2.11 times the best random run (target above 1): **not every target met**.

| Player | Median | Spread (min to max) | Best | Median stars of 9 | Best run: Homes | Places | Objective | Living coast | Biodiversity | Veterans |
|---|---|---|---|---|---|---|---|---|---|---|
| random | 1385 | 680 to 1960 | 1960 | 2 | 400 | 1250 | 0 | 310 | 0 | 0 |
| far | 0 | 0 to 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nature | 3885 | 3325 to 4240 | 4240 | 8 | 990 | 750 | 300 | 1640 | 310 | 250 |
| seawalls | 1370 | 1310 to 1370 | 1370 | 2 | 370 | 1000 | 0 | 0 | 0 | 0 |
| smart | 3983 | 3170 to 4550 | 4550 | 7 | 1030 | 1750 | 300 | 1190 | 130 | 150 |
| guided | 4225 | 3865 to 4760 | 4760 | 7 | 1000 | 750 | 900 | 1670 | 240 | 200 |
| best | 4293 | 4145 to 4480 | 4480 | 7 | 1150 | 1750 | 0 | 1230 | 150 | 200 |
| bestPlan | 4835 | 4835 to 4835 | 4835 | 9 | 1190 | 1250 | 300 | 1620 | 225 | 250 |

## The final values

{"home":10,"place":200,"objective":300,"coastStanding":20,"coastProtecting":30,"biodiversity":5,"veteran":50}

largest single source in a best play run 37% (Places; target at most 40%); mixed over seawalls at least 158% on every seed (target 15%); the worst best run is 2.22 times the best random run (target above 1): **every target met**. Chosen as the values
nearest the starting ones (by ratio) that meet every target, keeping their order of importance
(objective ≥ place ≥ veteran ≥ coastProtecting ≥ coastStanding ≥ home ≥ biodiversity), from 1068 candidates.

| Player | Median | Spread (min to max) | Best | Median stars of 9 | Best run: Homes | Places | Objective | Living coast | Biodiversity | Veterans |
|---|---|---|---|---|---|---|---|---|---|---|
| random | 1285 | 680 to 1710 | 1710 | 2 | 400 | 1000 | 0 | 310 | 0 | 0 |
| far | 0 | 0 to 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nature | 3753 | 3290 to 4090 | 4090 | 8 | 990 | 600 | 300 | 1640 | 310 | 250 |
| seawalls | 1170 | 1110 to 1170 | 1170 | 2 | 370 | 800 | 0 | 0 | 0 | 0 |
| smart | 3695 | 3020 to 4200 | 4200 | 7 | 1030 | 1400 | 300 | 1190 | 130 | 150 |
| guided | 4148 | 3815 to 4610 | 4610 | 7 | 1000 | 600 | 900 | 1670 | 240 | 200 |
| best | 3943 | 3795 to 4130 | 4130 | 7 | 1150 | 1400 | 0 | 1230 | 150 | 200 |
| bestPlan | 4585 | 4585 to 4585 | 4585 | 9 | 1190 | 1000 | 300 | 1620 | 225 | 250 |

### Mixed against seawalls only, seed by seed (final values)

| Seed | Smart (mixed) | Seawalls only | Mixed over seawalls | Random | Best |
|---|---|---|---|---|---|
| bot-seed-1 | 3840 | 1140 | 237% | 1650 | 3795 |
| bot-seed-2 | 3560 | 1170 | 204% | 930 | 3950 |
| bot-seed-3 | 3685 | 1170 | 215% | 1160 | 3980 |
| bot-seed-4 | 3400 | 1170 | 191% | 1240 | 3835 |
| bot-seed-5 | 3905 | 1170 | 234% | 1280 | 4130 |
| bot-seed-6 | 4000 | 1110 | 260% | 1580 | 3830 |
| bot-seed-7 | 4200 | 1110 | 278% | 1240 | 3850 |
| bot-seed-8 | 3855 | 1140 | 238% | 1620 | 3925 |
| bot-seed-9 | 3555 | 1170 | 204% | 1600 | 3940 |
| bot-seed-10 | 3345 | 1170 | 186% | 1710 | 3945 |
| bot-seed-11 | 3595 | 1170 | 207% | 1530 | 3985 |
| bot-seed-12 | 3020 | 1170 | 158% | 1280 | 3970 |
| bot-seed-13 | 3545 | 1170 | 203% | 1550 | 4010 |
| bot-seed-14 | 3705 | 1170 | 217% | 1200 | 3815 |
| bot-seed-15 | 3620 | 1170 | 209% | 680 | 3950 |
| bot-seed-16 | 3850 | 1170 | 229% | 1290 | 3830 |
| bot-seed-17 | 3760 | 1170 | 221% | 1550 | 3920 |
| bot-seed-18 | 3900 | 1140 | 242% | 1220 | 3955 |
| bot-seed-19 | 3605 | 1170 | 208% | 940 | 3795 |
| bot-seed-20 | 3720 | 1140 | 226% | 1450 | 4080 |

## The game's values, as played (`POINT_VALUES`, src/core/resiliencePoints.ts)

{"home":30,"place":50,"objective":100,"coastStanding":20,"coastProtecting":30,"biodiversity":5,"veteran":50}

largest single source in a best play run 68% (Homes; target at most 40%); mixed over seawalls at least 246% on every seed (target 15%); the worst best run is 1.90 times the best random run (target above 1): **not every target met**. These are the values the game
counts with (Section 35.6); the search above is this tool's own and changes nothing.

| Player | Median | Spread (min to max) | Best | Median stars of 9 | Best run: Homes | Places | Objective | Living coast | Biodiversity | Veterans |
|---|---|---|---|---|---|---|---|---|---|---|
| random | 1905 | 1160 to 2650 | 2650 | 2 | 1770 | 50 | 0 | 780 | 0 | 50 |
| far | 0 | 0 to 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nature | 5230 | 4980 to 5420 | 5420 | 8 | 2970 | 150 | 100 | 1640 | 310 | 250 |
| seawalls | 1310 | 1130 to 1310 | 1310 | 2 | 1110 | 200 | 0 | 0 | 0 | 0 |
| smart | 4928 | 4530 to 5385 | 5385 | 7 | 3420 | 250 | 0 | 1410 | 155 | 150 |
| guided | 5240 | 5000 to 5560 | 5560 | 7 | 3000 | 150 | 300 | 1670 | 240 | 200 |
| best | 5193 | 5045 to 5380 | 5380 | 7 | 3450 | 350 | 0 | 1230 | 150 | 200 |
| bestPlan | 6015 | 6015 to 6015 | 6015 | 9 | 3570 | 250 | 100 | 1620 | 225 | 250 |

### Mixed against seawalls only, seed by seed (the game's values)

| Seed | Smart (mixed) | Seawalls only | Mixed over seawalls | Random | Best |
|---|---|---|---|---|---|
| bot-seed-1 | 4930 | 1220 | 304% | 2300 | 5045 |
| bot-seed-2 | 4890 | 1310 | 273% | 1530 | 5200 |
| bot-seed-3 | 4755 | 1310 | 263% | 1920 | 5230 |
| bot-seed-4 | 4730 | 1310 | 261% | 1980 | 5085 |
| bot-seed-5 | 5205 | 1310 | 297% | 1650 | 5380 |
| bot-seed-6 | 5280 | 1130 | 367% | 2310 | 5080 |
| bot-seed-7 | 5010 | 1130 | 343% | 1770 | 5100 |
| bot-seed-8 | 5385 | 1220 | 341% | 2650 | 5175 |
| bot-seed-9 | 4755 | 1310 | 263% | 1810 | 5190 |
| bot-seed-10 | 4695 | 1310 | 258% | 1760 | 5195 |
| bot-seed-11 | 4925 | 1310 | 276% | 1760 | 5235 |
| bot-seed-12 | 4530 | 1310 | 246% | 2120 | 5220 |
| bot-seed-13 | 4925 | 1310 | 276% | 2180 | 5260 |
| bot-seed-14 | 5215 | 1310 | 298% | 1960 | 5065 |
| bot-seed-15 | 4990 | 1310 | 281% | 1160 | 5200 |
| bot-seed-16 | 5150 | 1310 | 293% | 1420 | 5080 |
| bot-seed-17 | 5290 | 1310 | 304% | 1890 | 5170 |
| bot-seed-18 | 5200 | 1220 | 326% | 2220 | 5205 |
| bot-seed-19 | 4725 | 1310 | 261% | 1170 | 5045 |
| bot-seed-20 | 4900 | 1220 | 302% | 2120 | 5330 |
