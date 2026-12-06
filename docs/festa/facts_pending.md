# Festa do Povo: fact lines waiting for a source (Section 44)

The owner will send sources for the real-world facts behind the wall effects. Until a line has a source, the game
puts no real-world claim about walls on screen. Every effect it shows is worded as a game rule ("In this game …"),
in `src/festa/copy.ts` and `src/core/festa/advice.ts`.

When a source arrives: add the fact, with its citation, to the Festa's fact list in the same form as
`src/data/facts.json` (so `tests/facts.test.ts` can check it), and only then put its words on screen.

| # | Where it would go | The owner's proposed words (the idea) | Shown now, as a game rule | Source |
| --- | --- | --- | --- | --- |
| 1 | The wall rule (build card, "What you can do") | A wall does not soak water up, as a khazan does: the water it stops goes somewhere, across to the opposite bank and up or down the creek beyond its ends. | "In this game a wall holds the water back, but the water has to go somewhere: across the creek and along the bank. A khazan soaks the water up instead." | waiting |
| 2 | The wall's catch (build card, "What you can do") | Walls, compared with mangroves, mean fewer crabs, mudskippers and birds on the bank. | "Pushes water across and along the creek, and leaves less life on the bank." (a game rule: `NATURE_LIFE`, the result card's nature row) | waiting |
| 3 | Nature on the creek | A mangrove bank holds the most life, bare mud some (crabs and mudskippers), a walled bank little. | "In this game mangrove banks hold the most life, bare mud some, and a walled bank little." | waiting |
| 4 | The wall's strength | A wall is the strongest defence right behind it. | "The strongest, right behind it." (a game rule: the wall's cap and reach in `EFFECTS.wall`) | waiting |

The lines already on screen with a source are unchanged (the mangrove line, the khazan and the creek lines, and the
past floods told without dates); `tests/facts.test.ts` and `tests/noInventedPeople.test.ts` still pass.

## Section 45.11: the creek's bridges

Five crossings are drawn, read off the OSM crop (`tools/festa/pipeline/inputs/osm_patto_crop.png`, N 15.503, S 15.487,
W 73.825, E 73.842) by `tools/festa/pipeline/03_scene_data.py` (scene.json `bridges`). The board's creek lies up to
about 50 m off the OSM drawing in places, so each deck is moved along its OSM line onto the board's own channel. Only
two carry a name on screen; no date, length or other claim about any bridge is shown.

| OSM pixel | Drawn as | Label | Sources | Status |
| --- | --- | --- | --- | --- |
| (602, 286)–(662, 318), the creek mouth | two lane road bridge | "New Patto Bridge" | The OSM map itself labels the crossing at the mouth "New Patto Bridge". goa.gov.in, "CM To Inaugurate New Patto Bridge On Dec 13" (https://www.goa.gov.in/wp-content/uploads/2017/12/CM-To-Inaugurate-New-Patto-Bridge-On-Dec-13.pdf). | Name shown. **Check:** Herald Goa ("Mala-Patto bridge set to open today", 13 Dec 2017; "Parrikar inaugurates new Mala bridge", 14 Dec 2017) and L&T (https://newsnviews.larsentoubro.com/Lists/Posts/Post.aspx?ID=238) describe the bridge opened on 13 Dec 2017 as the two lane, 103 m bridge across the Rua de Ourem creek from Mala to the Patto complex, and say it eases traffic at "the existing Patto bridge". That suggests the 2017 opening may belong to the southern road bridge below, not the one at the mouth. No date is on screen, so nothing shown depends on it, but the owner should confirm which crossing the goa.gov.in release means. |
| (502, 412)–(542, 427), near Fontainhas | narrow street bridge | none | OSM drawing only | unlabelled |
| (515, 517)–(546, 517) | footbridge over the creek's east channel | none | OSM drawing only | unlabelled. OSM also shows a second footbridge of the same kind at about (530, 567); it was not in the owner's list of five and is not drawn. |
| (497, 638)–(533, 638) | cable stayed footbridge on one pylon, colourful deck | "Gyan Setu" | GSIDC project "Pedestrian Bridge Linking Central Library & Creek – Dynan Setu" (https://www.gsidcltd.com/project/pedestrian-bridge-linking-central-library-creek-dynan-setu/). Macalloy, "A colourful project completed in Goa, India" (https://macalloy.com/project/panaji-town-bridge-goa-india-460-stainless-steel-bar/): the Gyan Setu pedestrian bridge linking Mala to the Central Library, completed by GSIDC in September 2022, cable stayed, 99 m long, 3 m wide, a 50 m span over the Rua de Ourem creek. | Name shown. How this crossing was picked: of the owner's two narrow crossings it is the only one that spans the whole creek from Rua de Ourem (the Mala side): about 35 px, 54 m on the map, against the 50 m span cited, with a long walkway on the east side (99 m in all). The other narrow crossings span only the east side channel. These pages could not be opened from the build machine (their hosts are not reachable); the details above come from the search engine's extracts of them. The deck's colours are not described in those extracts, only "colourful": the drawn colours are not a claim. |
| (495, 760)–(565, 760), the south end | two lane road bridge | none | OSM drawing; it is the Mala to Patto road bridge in the Herald and L&T reports above | unlabelled |
