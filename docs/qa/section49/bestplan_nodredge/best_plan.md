# The best plan found for Play Panjim

Found by `npm run bestplan` (tools/bestPlan): a beam search over the game's own run code and hazard model, 20 plans kept a year, every build and repair the game allows weighed by running the game's own resolver for every storm to come; 530 s with 4 child processes. In this game the storms are fixed, so the run is deterministic. A beam search is not proof of the optimum: the plan below is the best it found.

## Goal 1: 9 of 9 stars — not reached (best 7 of 9)

| # | Year | Defence | Tile (q,r) | Place | Changes stars, homes or end biodiversity |
|---|---|---|---|---|---|
| 1 | 2026 | Khazan | 10,20 | near St Cruz | yes |
| 2 | 2027 | Mangrove | 16,17 | near Merces | yes |
| 3 | 2028 | Khazan | 8,18 | near Altinho | yes |
| 4 | 2029 | Mangrove | 12,16 | near Patto | yes |
| 5 | 2030 | Pandanus | -5,21 | near Miramar | yes |
| 6 | 2031 | Mangrove | 20,12 | near Merces | yes |
| 7 | 2032 | Khazan | 22,8 | near Merces | yes |
| 8 | 2033 | Mangrove | 21,9 | near Merces | yes |
| 9 | 2034 | Mangrove | 7,24 | near St Cruz | yes |
| 10 | 2035 | Mangrove | 11,13 | near Patto | yes |
| 11 | 2036 | Mangrove | 23,7 | near Atal Setu | yes |
| 12 | 2037 | Mangrove | 18,11 | near Patto | yes |
| 13 | 2038 | Mangrove | 14,14 | near Patto | yes |
| 14 | 2039 | Khazan | 14,11 | near Patto | yes |
| 15 | 2040 | Mangrove | 15,8 | near São Tomé | yes |
| 16 | 2041 | Seawall | 2,12 | near Campal | yes |
| 17 | 2042 | Pandanus | 1,13 | near Miramar | yes |
| 18 | 2043 | Breakwater | 3,11 | near Campal | yes |
| 19 | 2044 | Mangrove | 14,7 | near São Tomé | yes |
| 20 | 2045 | Pandanus | 2,13 | near Santa Inez | yes |
| 21 | 2046 | Mangrove | 24,6 | near Atal Setu | yes |
| 22 | 2047 | Breakwater | 6,0 | near Campal | yes |
| 23 | 2048 | Small Dam | 23,0 | near Atal Setu | yes |
| 24 | 2049 | Mangrove | 25,6 | near Atal Setu | yes |
| 25 | 2050 | Breakwater | 0,1 | near Campal | yes |

| Storm | Year | Stars | Homes saved (of homes standing in its path) | Homes lost | Biodiversity since the start |
|---|---|---|---|---|---|
| Cyclone | 2030 | 1 | 3 of 7 | 4 | +13 |
| Monsoon flood | 2040 | 3 | 42 of 46 | 4 | +41 |
| Cyclone and flood | 2050 | 3 | 54 of 54 | 0 | +44 |
| **Whole run** | | **7 of 9** | | **8** | |

What blocks 9 of 9:

- Cyclone 2030: 1 stars; homes 43% (three stars need 85%); biodiversity enough.
- c1-cyclone: 4 lost: 1,19 (near Taleigao), 0,19 (near Miramar), 2,18 (near Santa Inez), 3,17 (near Santa Inez). Even 3 more builds before that storm (the best the game allows, each tried) save 0 of them.
- c2-flood: 4 lost: 2,16 (near Santa Inez), 0,20 (near Taleigao), 2,19 (near Taleigao), -1,21 (near Taleigao). Even 3 more builds before that storm (the best the game allows, each tried) save 0 of them.

## Goal 2: the most homes saved — 8 homes lost over the run, so saving every home is not reached

The same plan as goal 1.

| Storm | Year | Stars | Homes saved (of homes standing in its path) | Homes lost | Biodiversity since the start |
|---|---|---|---|---|---|
| Cyclone | 2030 | 1 | 3 of 7 | 4 | +13 |
| Monsoon flood | 2040 | 3 | 42 of 46 | 4 | +41 |
| Cyclone and flood | 2050 | 3 | 54 of 54 | 0 | +44 |
| **Whole run** | | **7 of 9** | | **8** | |

What blocks saving every home:

- c1-cyclone: 4 lost: 1,19 (near Taleigao), 0,19 (near Miramar), 2,18 (near Santa Inez), 3,17 (near Santa Inez). Even 3 more builds before that storm (the best the game allows, each tried) save 0 of them.
- c2-flood: 4 lost: 2,16 (near Santa Inez), 0,20 (near Taleigao), 2,19 (near Taleigao), -1,21 (near Taleigao). Even 3 more builds before that storm (the best the game allows, each tried) save 0 of them.

