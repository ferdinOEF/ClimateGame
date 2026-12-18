# Riptide Rising — working rules

A climate hex-tile city-builder (Three.js + TypeScript + Vite) set in Panjim
(Panaji), Goa. Production: https://climate-game-psi.vercel.app (Vercel).

`master` is canonical. The current `master` is the owner-accepted baseline: do
not change accepted behaviour unless the task says so.

Read `docs/ARCHITECTURE.md`, `docs/PROGRESS.md` and `docs/NEXT_STEPS.md` before
changing anything. `docs/QA_REPORT.md` holds the latest QA evidence.

## Commands

- `npx tsc --noEmit` — typecheck (strict tsc is the lint; there is no lint script)
- `npm run test` — vitest (pure logic, Node, no browser)
- `npm run build` — production build
- `npm run walkthrough` — headless browser run through menu, tutorial and every level
- `npm run test:labels`, `npm run test:layout`, `npm run test:maya` — label overlap,
  Maya layout, Maya stability
- `npm run bots` — bot playthroughs (balance); `npm run verify:maya` — Maya and street-map checks
- `npm run mapgen:panaji` — rebuild the Panaji board from the checked-in OSM basemap

## Shipping, section by section

1. Tag `pre-section-N` on `master` first (the safety copy).
2. Work on a branch `section-N-<name>`.
3. Pass the QA gate below, then merge to `master` with a merge commit
   (`git merge --no-ff`) and push, so Vercel deploys. Vercel's production
   deployment of `master` is the build that matters; never rely on previews.
4. Undo a section with `git revert -m 1 <merge commit>`.

## Fixed rules

- **The menu shows only Play Panjim** (Section 39, owner decision). The Tutorial
  level stays in the code and by its route; its button is hidden by
  SHOW_TUTORIAL_BUTTON. Play Panjim goes to the name card, then How to play,
  then the game; the level select is reachable only by its route (`#/levels`),
  never from a button (`tests/menu.test.ts`).
  No email field (the account/email code stays behind `VITE_REQUIRE_EMAIL`, off
  by default; see `src/services/features.ts`). Run length is not hard-coded.
- **Two sets of colours** (Section 40, owner decision). The static screens (the main screen, Facts & sources, the
  name card, How to play, the result cards with the last card and the nudge, Leave Panjim?, the replay card, the idle
  warning) take their colours from Section 40's block in `src/ui/theme.css`, which sits on those screens' root
  elements; the game takes its from `:root` and `:root.storm`, which do not change (`tests/theme.test.ts`). A static
  screen's own colour rules go in `src/ui/fiveColours.css`, every one under a root. How to play is one screen
  (Section 48.6, owner decision of 17 December 2026; was three): "Three storms are coming", the three storm cards and
  "Let's play"; the old screens' help lives in ? (`howToHelpHtml`). A QA tool starts Play Panjim with `tools/letsPlay.ts`.
- **Scientific honesty.** Only verified, cited real-world facts. Game mechanics
  are labelled as game rules ("In this game, …"), never as science. No invented
  people, no unsourced statistics. `tests/facts.test.ts` and
  `tests/noInventedPeople.test.ts` enforce this.
- **Maya is visible** (Section 29, owner decision; Section 17c had hidden her): she and her speech bubbles appear
  in the Panjim game, the start popup, the Tutorial and the result cards; ☰ has her item and M mutes her. The switch
  stays: `VITE_SHOW_MAYA=false` hides her everywhere (`SHOW_MAYA`, `src/services/features.ts`). Her skin is 50%
  fairer (Section 29, a `MAYA_PALETTE` change). The old rule holds: do not redraw her; edit only
  `src/ui/panjim/mayaArt.ts`, `maya.ts` and `panjim.css`; she is locked in place in the bottom left corner
  (Section 34c.2, owner decision; Section 33b had the bottom right; `tests/mayaLocked.test.ts`); her
  colours come from `MAYA_PALETTE`; whenever a HUD element moves, update `HUD_OBSTACLES` (in `maya.ts`) and her
  layout rules.
- **Shore defenses** (Section 41, owner decisions of 10 November 2026; game rules). Seawalls and breakwaters stand at
  the shore, never out at sea. "The first sea tile" is a sea tile with a beach or land neighbour (a river tile never;
  a sea tile that touches only wetland never). A breakwater fits only there; a seawall fits its shore tiles and
  there. One rule, `GameState.isFirstSea` (Panjim has 83 such tiles; `tests/section41.test.ts`). In the 2050 storm
  (cyclone and flood together) a seawall also holds back the river, with the metres it has against the cyclone; in a
  flood on its own it does nothing (`answersHazard`, `src/core/hazardModel.ts`, the one place).
- **Panjim's storms and its start** (Section 41). The 2030 cyclone is 1.15, the 2040 flood 2.35, the 2050 storm 3.0
  with a wind share of 0.9 (`src/data/levels.json`). Two khazans at Merces (26,6 and 16,15) and a mangrove at
  Taleigao (7,21) stand from the first turn (`standingDefences`): they protect as built ones do and are in the
  starting biodiversity, earn no living coast or veteran points, and may be removed at the cost of a year. A storm's
  path is counted with them in place (Section 41.6, owner decision of 11 November 2026): the homes they alone keep
  are not at risk, not saved and earn nothing; words that credit "your" defenses count only the player's own; they
  have their own row, "Standing nature", last on "What protected your homes". Campal's
  four water edge tiles (6,9), (8,7), (4,11), (3,12) hold no home (`houses.openLand`). The committed best plan
  (`docs/qa/section49/bestplan/best_plan.json`, Section 49.4; its seed `tools/bestPlan/seed49.json`) dredges the creek
  in 2026, loses no home in any storm and `tests/bestPlan.test.ts` pins it, with every plan the search keeps dredging
  and none without a dredge reaching 9 stars: after any change to a rule or the map, search it again
  (`npm run bestplan`; `nodredge=1` searches without the dredge).
- **One board, tagless** (Section 41.6, owner decision: the festival is over). No season or festival label anywhere a
  player sees (the name card's Top 10, the last card's board box, their offline and empty states); no reply from
  `/api/board` carries the stored label. One board: old and new rows together, no reset. Test tags
  (`?tag=FestTesters`) are a different thing and stay.
- **Desktop browsers first** (Chrome, Edge, Firefox, Safari; mouse, wheel,
  keyboard; 1080p to 4K; test at 1920x1080 at least). Never make desktop worse
  to help phones.
- **Fixed, do not change:** map geography, CRZ, OSM data and elevation, except St Inez creek's bed (Section 48.4,
  owner decision of 17 December 2026), changed in the generator only. The OSM street map is off on the board by
  default (Section 48, owner decision of 17 December 2026; was 21%); place names stay as labels and the ☰ toggle stays.
- **St Inez creek** (Section 48.4; its water rule Section 49.2, owner decision of 18 December 2026; game rules). Its 12
  bed tiles (from 7,9 to -1,19) hold no build; its one action is Dredge and clean, once a game, a year's action. Its
  creek side homes (`creekSideHomes`: within 2 tiles of the bed, ground at most 4 m, no beach or sea next to them; 8 on
  Panjim, none of them a Miramar or Caranzalem beach front home) take no wind and no beach surge in any storm: their
  water comes only up the creek from its mouth at Campal, at the Mandovi's level there (the cyclone's surge, the
  flood's water). Choked, the creek overflows `CREEK_CHOKED_M` (3.5 m) over that level into them; clean, it carries
  the water away and they stay dry, in every storm after the dredge (`src/data/hazardModel.json`, `src/core/creek.ts`,
  the one place `creekWater` in `hazardModel.ts`). Its preview is `ActionRun.dredgeChange`, from the exposure the next
  storm resolves with. While it is choked, a phase's objective carries a "Dredge and clean St Inez creek" row when the
  dredge keeps a home dry in its storm (Section 49.3; the first objective has it, as its second row), and Maya warns
  before every storm, naming the storm that is coming (`creekNudge`). The storm shows the water up the creek from
  Campal: brown over the banks with plastic when choked, in its channel when clean (Section 49.5, `creekFrame`).
- **The way in and quality** (Section 49.1). Every shader is compiled before the board's first frame (`prepare`,
  `src/render/scene.ts`), with "Getting Panjim ready" over the board meanwhile; never compile a new program inside a
  frame. Quality starts on Auto, which drops to Low after a slow first look (and says so on the main screen); a
  player's choice in ☰ (Quality) is kept. `?fps=1` shows a frame time readout (Section 49.6).
- **The still camera** (Section 48.6). The camera never moves on its own except in three cases: framing a storm as it
  plays, the forecast after a result (it frames the next storm's homes at risk) and dredging the creek. Everything
  else (Maya's Last call, a place the player is told about) shows an edge arrow with "Go there" instead
  (`src/ui/panjim/edgeArrow.ts`).
- **Points** (Section 48.5, game rules, `POINT_VALUES`): a home kept safe 30, a place 50, an objective done 100, living
  coast standing 20 and protecting 30, biodiversity 5 a point, veteran 50. Homes are the biggest share for every bot.
- **Maya's torso and fading lines** (Section 48.6): she is drawn as a torso crop of her art (`TORSO_VIEWBOX`,
  `torsoUrl`, in `mayaArt.ts`; never redrawn), in a white framed card. Every line that is not sticky fades on its own
  after `fadeMs(text)` (6 to 15 s, with a timer bar), paused on hover, focus or tuck; there is no Got it button.

## QA gate (before every merge)

Record the evidence in `docs/QA_REPORT.md` and update `docs/PROGRESS.md`.

**The default gate, every section** (Section 23.3, owner decision):

- `tsc --noEmit`, `npm run test` and `npm run build` clean.
- The preview-equals-resolution test passes.
- Bots over 20 seeds if mechanics or balance are touched.
- A few targeted screenshots of what changed, at 1366x768 and 1920x1080. Look at
  them and fix what is wrong.
- Zero console errors in those runs.
- An independent reviewer subagent checks the diff; fix every BLOCKER and MAJOR.
- Say plainly what could not be run.
- After the merge: confirm Vercel deployed the merge commit, and load production if
  the network allows it (say so if not).

**The full browser check** runs ONLY when the owner explicitly asks for it ("full QA"
or "full browser check"): `npm run walkthrough`, `test:labels`, `test:layout`,
`test:maya`, screenshots at all four sizes (1280x600, 1366x768, 1920x1080,
2560x1440), the full playthroughs, axe (no new serious or critical issues) and the
grayscale and deuteranopia copies of the key shot.

## Conventions

- `src/core/` never imports a renderer, the DOM or the network.
- Maps under `src/data/maps/` are generated; change the generator, not the JSON.
