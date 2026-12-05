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
