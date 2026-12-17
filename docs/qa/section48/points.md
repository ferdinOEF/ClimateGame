# Section 35.6: the points, tuned on the bots

`npx tsx tools/panjimBots/points35.ts jobs=4`, 20 seeds (`bot-seed-1` to `bot-seed-20`), 241 s. Each
bot's run was replayed with points on; the stars matched the bots' own runs on every seed (the tool stops if not).
The best plan is tools/bestPlan's for this board (`docs/qa/section41-6/best_plan.json`, goal 1). "Smart" is the
mixed run (the defences it builds, a mean per run: mangrove 7.1, khazan 5.3, sandy_vegetation 3.3, seawall 3.1, small_dam 2.5, breakwater 1.7, dune 1.1, dredge 1.0); "seawalls" is Smart limited to seawalls and
breakwaters (seawall 20.1, breakwater 3.9, dredge 1.0).

## The starting values

{"home":10,"place":250,"objective":300,"coastStanding":20,"coastProtecting":30,"biodiversity":5,"veteran":50}

largest single source in a best play run 44% (Places; target at most 40%); mixed over seawalls at least 147% on every seed (target 15%); the worst best run is 2.15 times the best random run (target above 1): **not every target met**.

| Player | Median | Spread (min to max) | Best | Median stars of 9 | Best run: Homes | Places | Objective | Living coast | Biodiversity | Veterans |
|---|---|---|---|---|---|---|---|---|---|---|
| random | 1335 | 680 to 1860 | 1860 | 2 | 300 | 1250 | 0 | 310 | 0 | 0 |
| far | 0 | 0 to 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nature | 3713 | 3165 to 4080 | 4080 | 8 | 830 | 750 | 300 | 1640 | 310 | 250 |
| seawalls | 1220 | 1160 to 1220 | 1220 | 2 | 220 | 1000 | 0 | 0 | 0 | 0 |
| smart | 3823 | 3010 to 4390 | 4390 | 7 | 870 | 1750 | 300 | 1190 | 130 | 150 |
| guided | 4065 | 3705 to 4600 | 4600 | 7 | 840 | 750 | 900 | 1670 | 240 | 200 |
| best | 4145 | 3995 to 4330 | 4330 | 7 | 1000 | 1750 | 0 | 1230 | 150 | 200 |
| bestPlan | 4085 | 4085 to 4085 | 4085 | 8 | 1020 | 750 | 300 | 1550 | 215 | 250 |

## The final values

{"home":10,"place":200,"objective":300,"coastStanding":20,"coastProtecting":30,"biodiversity":5,"veteran":50}

largest single source in a best play run 39% (Living coast; target at most 40%); mixed over seawalls at least 180% on every seed (target 15%); the worst best run is 2.21 times the best random run (target above 1): **every target met**. Chosen as the values
nearest the starting ones (by ratio) that meet every target, keeping their order of importance
(objective ≥ place ≥ veteran ≥ coastProtecting ≥ coastStanding ≥ home ≥ biodiversity), from 1068 candidates.

| Player | Median | Spread (min to max) | Best | Median stars of 9 | Best run: Homes | Places | Objective | Living coast | Biodiversity | Veterans |
|---|---|---|---|---|---|---|---|---|---|---|
| random | 1270 | 680 to 1650 | 1650 | 2 | 400 | 200 | 0 | 900 | 0 | 150 |
| far | 0 | 0 to 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nature | 3583 | 3130 to 3930 | 3930 | 8 | 830 | 600 | 300 | 1640 | 310 | 250 |
| seawalls | 1020 | 960 to 1020 | 1020 | 2 | 220 | 800 | 0 | 0 | 0 | 0 |
| smart | 3548 | 2860 to 4040 | 4040 | 7 | 870 | 1400 | 300 | 1190 | 130 | 150 |
| guided | 3988 | 3655 to 4450 | 4450 | 7 | 840 | 600 | 900 | 1670 | 240 | 200 |
| best | 3795 | 3645 to 3980 | 3980 | 7 | 1000 | 1400 | 0 | 1230 | 150 | 200 |
| bestPlan | 3935 | 3935 to 3935 | 3935 | 8 | 1020 | 600 | 300 | 1550 | 215 | 250 |

### Mixed against seawalls only, seed by seed (final values)

| Seed | Smart (mixed) | Seawalls only | Mixed over seawalls | Random | Best |
|---|---|---|---|---|---|
| bot-seed-1 | 3565 | 990 | 260% | 1650 | 3680 |
| bot-seed-2 | 3400 | 1020 | 233% | 820 | 3795 |
| bot-seed-3 | 3615 | 1020 | 254% | 1050 | 3825 |
| bot-seed-4 | 3250 | 1020 | 219% | 1240 | 3685 |
| bot-seed-5 | 3745 | 1020 | 267% | 1280 | 3980 |
| bot-seed-6 | 3850 | 960 | 301% | 1480 | 3685 |
| bot-seed-7 | 4040 | 960 | 321% | 1240 | 3660 |
| bot-seed-8 | 3695 | 990 | 273% | 1520 | 3700 |
| bot-seed-9 | 3385 | 1020 | 232% | 1580 | 3795 |
| bot-seed-10 | 3450 | 1020 | 238% | 1610 | 3820 |
| bot-seed-11 | 3550 | 1020 | 248% | 1510 | 3835 |
| bot-seed-12 | 2860 | 1020 | 180% | 1260 | 3820 |
| bot-seed-13 | 3495 | 1020 | 243% | 1550 | 3900 |
| bot-seed-14 | 3545 | 1020 | 248% | 1100 | 3725 |
| bot-seed-15 | 3380 | 1020 | 231% | 680 | 3800 |
| bot-seed-16 | 3690 | 1020 | 262% | 1190 | 3685 |
| bot-seed-17 | 3600 | 1020 | 253% | 1530 | 3775 |
| bot-seed-18 | 3740 | 990 | 278% | 1120 | 3805 |
| bot-seed-19 | 3465 | 1020 | 240% | 940 | 3645 |
| bot-seed-20 | 3470 | 990 | 251% | 1430 | 3975 |

## The game's values, as played (`POINT_VALUES`, src/core/resiliencePoints.ts)

{"home":30,"place":50,"objective":100,"coastStanding":20,"coastProtecting":30,"biodiversity":5,"veteran":50}

largest single source in a best play run 65% (Homes; target at most 40%); mixed over seawalls at least 371% on every seed (target 15%); the worst best run is 1.96 times the best random run (target above 1): **not every target met**. These are the values the game
counts with (Section 35.6); the search above is this tool's own and changes nothing.

| Player | Median | Spread (min to max) | Best | Median stars of 9 | Best run: Homes | Places | Objective | Living coast | Biodiversity | Veterans |
|---|---|---|---|---|---|---|---|---|---|---|
| random | 1760 | 1120 to 2350 | 2350 | 2 | 1470 | 50 | 0 | 780 | 0 | 50 |
| far | 0 | 0 to 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nature | 4743 | 4580 to 4940 | 4940 | 8 | 2490 | 150 | 100 | 1640 | 310 | 250 |
| seawalls | 860 | 680 to 860 | 860 | 2 | 660 | 200 | 0 | 0 | 0 | 0 |
| smart | 4490 | 4050 to 4905 | 4905 | 7 | 2940 | 250 | 0 | 1410 | 155 | 150 |
| guided | 4760 | 4520 to 5080 | 5080 | 7 | 2520 | 150 | 300 | 1670 | 240 | 200 |
| best | 4745 | 4595 to 4930 | 4930 | 7 | 3000 | 350 | 0 | 1230 | 150 | 200 |
| bestPlan | 5325 | 5325 to 5325 | 5325 | 8 | 3060 | 150 | 100 | 1550 | 215 | 250 |

### Mixed against seawalls only, seed by seed (the game's values)

| Seed | Smart (mixed) | Seawalls only | Mixed over seawalls | Random | Best |
|---|---|---|---|---|---|
| bot-seed-1 | 4315 | 770 | 460% | 2300 | 4630 |
| bot-seed-2 | 4410 | 860 | 413% | 1200 | 4745 |
| bot-seed-3 | 4345 | 860 | 405% | 1590 | 4775 |
| bot-seed-4 | 4280 | 860 | 398% | 1980 | 4635 |
| bot-seed-5 | 4725 | 860 | 449% | 1650 | 4930 |
| bot-seed-6 | 4810 | 680 | 607% | 2010 | 4635 |
| bot-seed-7 | 4530 | 680 | 566% | 1770 | 4610 |
| bot-seed-8 | 4905 | 770 | 537% | 2350 | 4650 |
| bot-seed-9 | 4325 | 860 | 403% | 1750 | 4745 |
| bot-seed-10 | 4470 | 860 | 420% | 1460 | 4770 |
| bot-seed-11 | 4510 | 860 | 424% | 1700 | 4785 |
| bot-seed-12 | 4050 | 860 | 371% | 2060 | 4770 |
| bot-seed-13 | 4555 | 860 | 430% | 2180 | 4850 |
| bot-seed-14 | 4735 | 860 | 451% | 1660 | 4675 |
| bot-seed-15 | 4430 | 860 | 415% | 1160 | 4750 |
| bot-seed-16 | 4670 | 860 | 443% | 1120 | 4635 |
| bot-seed-17 | 4810 | 860 | 459% | 1830 | 4725 |
| bot-seed-18 | 4720 | 770 | 513% | 1920 | 4755 |
| bot-seed-19 | 4265 | 860 | 396% | 1170 | 4595 |
| bot-seed-20 | 4400 | 770 | 471% | 2060 | 4925 |
