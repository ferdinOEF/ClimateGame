# Section 50.4: the gate (branch `section-50-launch`)

Machine: a cloud container, no GPU, headless Chromium with SwiftShader.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Clean. |
| `npm run test` | 127 files, 1101 passed, 6 skipped (the skips are older). |
| `npm run build` | Clean (only the old chunk size warning). |
| `npm run build:api` | Clean; `api/_lib/server.mjs` is current (`tests/apiBundle.test.ts`). |
| Best plan | `tests/bestPlan.test.ts` passes; the plan uses no removed tile, so there was no new search. |
| Preview equals resolution | `tests/section49Creek.test.ts`, `section49Storm1`, `section49Storm`, `liveRisk`, `actionRun`, `server` pass. |
| Bots, 20 seeds | `bots50.md` (the same tool as Section 49's `bots49.md`). See below. |
| Vercel preview, 1366x768 and 1920x1080 | `preview/gate_1366.json`, `preview/gate_1920.json`: every check passes, 0 console errors. |
| Reviewer subagents | Two rounds. Neither found a BLOCKER or a MAJOR. The first round's MINORs on the creek are fixed in `082d4469` (see below). |

## The preview run (`tools/section50/previewGate.ts`)

The run used deployment `082d4469`, at
`climate-game-git-section-50-launch-ferdin-5189s-projects.vercel.app`. Its served bundle has the fix.

Everything was done by real clicks, starting from the main screen:

1. Play Panjim, then the name card's Play, then "Let's play".
2. The guided start, by its own clicks: a dune, then a pandanus.
3. Two builds, each a click on the tile and a click on its card: a mangrove at 16,17 and a khazan at 8,18.
4. In 2030, the pointer over the creek brightens its outline. A click on the channel opens "Dredge and clean the
   creek", and "Dredge and clean" dredges it.
5. The 2030 cyclone plays, and its two result cards are pressed through. The outline is gone after the dredge.
6. Three times: ☰, Leave Panjim, Leave, to the main screen (which shows only Play Panjim), then back in to a fresh
   board in 2026.

There were 0 console errors at both sizes.

Screenshots: `preview/<width>_*.png`.

The guided builds' tiles print as "undefined" in the JSON. That is a slip in the tool's label only.

## Bots against Section 49 (medians of homes lost: 2030, 2040, 2050)

The Far rows (never dredging and dredging) have not changed.

Changes of more than one home in a median, all of them fewer homes lost:

| Strategy | 2040 | 2050 |
| --- | --- | --- |
| Greedy, dredging | 29 → 21 | 16.5 → 11.5 |
| Greedy, never dredging | 30.5 → 25 | 16 → 12.5 |
| Random, dredging | 27 → 24 | 17 → 17 |
| Random, never dredging | 27.5 → 23 | 17.5 → 17 |

Why: in Section 49 these bots spent builds on the south coast, which no storm reaches. After 50.2 those builds go
where a storm does reach. Every other median moved by one home or less.

Stars changed too:
- Casual dredging: 6 → 5.
- Greedy dredging: 4 → 5.5.
- Smart dredging: 6.5 → 6.
- Random dredging: 2 → 3.

## Review fixes (`082d4469`), from the first reviewer's MINORs

- The creek's outline and click area end at the mouth tile's edge, with a straight bar there. Before, a round cap and
  the click area hung over the Mandovi off Campal.
- The water steps down at that edge, so there is no notch.
- The hover glow clears when the pointer leaves the board, when a card opens and when the keyboard takes over.
- The cone, the storm marks and the dredge card now sit at the creek's drawn level.

## MINORs left (second reviewer)

- The mouth bar sits 0.08 to 0.2 inside the tile's edge, because of path sampling.
- These still use the river height on bed tiles: the hazard preview, the forecast and heat outlines, the storm trail,
  the area outline and the keyboard cursor.
- `overlayOpen()` now runs every frame.
- The mouth tile 7,9 has no river neighbour in the map, so "the way out" carries the line on from 7,10. This is older
  than 50.4.

## Drawing changes forced by 50.1

The storm's swell in the channel is now 0.1 (choked) and 0.04 (clean) times the swell, down from 0.3 and 0.12. The
water rests at the banks' level now, and the old heights lifted it far above the land. The brown overflow over the
banks has not changed.
