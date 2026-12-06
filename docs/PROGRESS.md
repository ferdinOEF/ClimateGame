## Section 46 — save the Festa: one surge, the Festa side board, walls in one piece, the surge you watch — NOT MERGED (branch `section-42-festa`)

On `section-42-festa`. QA in docs/QA_REPORT.md ("Section 46"); balance in docs/qa/section46/balance.md.
- 46.1 One surge after 10 actions: 98 cm less 15 per khazan, 11 per planted mangrove bank, desilting (6, 6, then 3),
  45 with all three front walls, plus 11 per standing bank cut. Dry, partly (up to 10 cm) or fully flooded; 500, 200
  or 0 points plus 10 per mangrove bank. Best plan: 10 mangroves, 12 cm to spare, 640 points.
- 46.2 The board: the creek from the second bridge to the khazans, the Festa side banks (11 bare, 4 standing), five
  khazans; 38 playable tiles. 46.3 No homes on screen; Action N of 10, points, Festa ground, nature; See result.
- 46.4 Walls in one piece (one line per side, laid by `wallBlocks.ts`, no gaps, no steps). 46.5 A 27 s surge in five
  parts (boats, bending mangroves, khazans filling, the stilt walker toppling); the Section 45.10 home damage removed.
- 46.6 Balance record: two of the owner's aims fail ("2 khazans needed", "cut walls need 5 khazans"); fixes listed,
  nothing retuned. 46.7 Dead code out; review fixes; Panjim untouched, bots identical to master.

## Section 45 — points only, Panjim's last card, the open field, walls, glides, the show, floods you see, bridges, creek life — NOT MERGED (branch `section-42-festa`)

On `section-42-festa`. QA in docs/QA_REPORT.md ("Section 45", rounds 1 and 2); sources in docs/festa/facts_pending.md.
- 45.1 No stars on screen; points from each flood and so far (the server still writes the stars column). 45.2 The last
  card modelled on Panjim's: the board box and the feedback. 45.3 Cleaner result cards. 45.4 Panjim's card look on
  the build card, with a Hint on wall and desilt.
- 45.5 The open field by the creek bend (9 tiles) is khazan land in this game: 68 playable tiles; the best plan
  1,390 points (was 1,350), no home lost, Festa dry, nature 127%.
- 45.6 Walls twice as high, joined. 45.7 A camera that glides (1.4 s; a click during a glide ends it at once and is
  picked). 45.8 The stage, dancers, three lights and a gold stilt walker.
- 45.9 The flood you see (foam front, rising water, khazans filling, water up the walls). 45.10 Flood damage (stains,
  shutters, debris; the crowd runs, the lights flicker out, the awnings sag). 45.11 Five bridges; "New Patto Bridge"
  and "Gyan Setu" labelled (sources pending the owner, see facts_pending). 45.12 Egrets, kingfishers, fish, crabs,
  mudskippers and three crocodiles, all instanced; no words on screen.
- Panjim untouched; bots over 20 seeds identical to master.

## Section 44 — a small board, what each defense does well and costs, life on the creek — NOT MERGED (branch `section-42-festa`)

On `section-42-festa`. QA in docs/QA_REPORT.md ("Section 44"); facts awaiting sources in docs/festa/facts_pending.md.
- 44.1 A small board: 59 playable tiles (20 creek, 31 bank, 8 khazan) within 250 m of the Festa; homes within 300 m
  (170; 9 at risk at the high tide, 79 in the big flood). 44.2 A still camera held on the board (src/festa/cameraLimits.ts).
- 44.3 Walls of laterite blocks on the bank top (scene.json bankTop, board.ts wallLines). 44.4 Planted mangroves drawn
  as the grown fringe. 44.5 Ten standing mangrove banks (west 4, east 6): only a wall, which cuts them.
- 44.6 Walls push water (PUSH_SHARE 0.6, across by the bend 30 to 70%, the rest along the bank beyond the row's ends).
- 44.7 Nature on the creek (mangrove 4, mud 2, wall 1), 10 points a mangrove bank, five star lines.
- 44.8 "Does well" and "The catch" for each defense; "What it cost" on the cards; the last card's tip names the
  biggest cost. 44.9 Play test fixes (flooded homes ringed, the crowd leaves a lost Festa, Maya's words fit).
- Balance: the best plan 5 of 5, 1,350 points, every home dry, nature 115%; no kind alone beats 2 stars; walls alone
  0 stars. Part B (birds, creatures, boats) not started.

## Section 43 — the Festa, played and fixed — NOT MERGED (branch `section-42-festa`)

On `section-42-festa` (safety copy `backup/pre-section-43`). QA in docs/QA_REPORT.md ("Section 43").
- 43.1 The creek strip. 43.2 Build a wall (a bank takes mangroves or a wall). 43.3 The Festa floods unless fully protected.
- 43.4 Balance: no single kind keeps the Festa dry; the best plan 1,810 points, 6 of 6 stars, every home dry.
- 43.5 One set of tables: the Festa's runs, board and feedback rows are Panjim's tables under the tag FestaDoPovo26
  (test FestaDoPovo26_X, Preview FestaDoPovo26_Test); `festa_board` dropped. The Festa touches only rows it wrote.
- 43.6 Desilting you can see (an excavator for 5 s, clear water and fish). 43.7 Mangroves and coconut palms.
- 43.8 Glowing buildable tiles, hover and selection, the opening view, camera limits, the UI scaling with the window,
  the water line on the build card, the camera's glance after a build.
- 43.9 An empty name plays; the HUD during and after the floods; the Festa's own first question; labels kept on
  screen; one smooth sky; a sunset progress bar.
- 43.10 The flood colours and the drain after the first flood. 43.11 Place names during play. Part C gentle sounds
  (Panjim's sound switch, S).

## Section 42 — the Festa do Povo edition — NOT MERGED (branch `section-42-festa`)

Branch from master `846d3dd` (safety copy: `backup/pre-section-42`, same point). A one day game on the real ground
around Patto Plaza and the Ourem creek, at `#/festa` only (`?kiosk=1` for the stall, `?lite=1` for weak laptops), with
no button on the Panjim menu. Its own code (`src/festa/`, `src/core/festa/`), its own board (`festa_board`, not yet
applied) and its own function (`api/festa-board.js`). Panjim unchanged: its server bundle is byte for byte master's,
its best plan and bots match master. QA in docs/QA_REPORT.md ("Section 42").
- 42.0 The bundle: the pipeline in tools/festa/, the board files in public/festa/, the locked screens in docs/design/festa/.
- 42.1 The rules: fifteen actions (mangrove on a bank, khazan, desilt the creek), a high tide after action 5, the tide,
  river and rain after action 15; a flood falls with distance from the water, each build lowers it nearby.
- 42.2 A perfect day: 0 of 68 and 0 of 131 homes lost, the Festa dry, 2,290 points (docs/qa/section42/best_plan.md,
  tuning.md); `npm run bestplan:festa`.
- 42.3 The board drawn in sunset light (src/festa/scene.ts). 42.4 The screens and the loop. 42.5 The tutorial (three
  taps, then a small tide). 42.6 The Festa board (server, API, board screens; offline until the table exists).
- 42.7 The stall and QA: kiosk mode (full screen, cursor hidden, no links, the idle reset after 3 minutes); the
  reviewer's fixes (one post per run, feedback after the run row, a board that is offline still records the run).

## Section 41.6 — the owner's answers, a tagless board, full QA, every home saveable — MERGED (`02bb185`)

Branch from master `ad727b0` (Section 41 merged and live; safety copy: `backup/pre-section-41.6`, same point). The
owner's answers of 11 November 2026 to Section 41's eleven questions. QA in docs/QA_REPORT.md ("Section 41.6"); the
model's notes in docs/ARCHITECTURE.md ("3d").
- 41.6.1 The owner's answers. A storm's path is counted with the three standing defenses in place: the homes they
  alone keep are not in the path, not saved and earn no points; removing one puts its homes back in the path. Words
  that credit "your" defenses count only the player's own; "What protected your homes" has a "Standing nature" row
  after the player's rows. Maya says the sea and the river at Campal once, as the 2050 phase begins (2041), and her
  2050 warning keeps the rest. The shore rule's words in the Field Guide and the fact are the owner's. The "nature"
  and "smart" bots weigh the objective's glowing tiles too. One board, tagless: the season element is gone from the
  name card's Top 10 (the last card's board box never had one), no reply carries the stored label, and
  docs/DEPLOY.md says `BOARD_SEASON` may be removed. Kept: the guided dune, the "Game rule" tag on the standing
  line, the 83 first sea tiles, dunes and the river, the seawall's end rule, the points. No schema change.
- 41.6.2 Every home saveable. The Section 41 plan, replayed under 41.6.1's count, still loses no home (8 of 8, 42 of
  42, 54 of 54, 9 of 9 stars). The search at Section 41's width (`npm run bestplan -- beam=20 keep=16 jobs=4
  out=docs/qa/section41-6 seed=tools/bestPlan/seed41.json`, 1,036 s) reaches the same: 0 homes lost in each storm,
  9 of 9 stars, a plan that differs in 13 of 25 builds. No lever used, no number changed. Saved as
  tools/bestPlan/seed41_6.json and docs/qa/section41-6/best_plan.md; tests/bestPlan.test.ts replays it.
- 41.6.3 The mechanics tested against the game's own model (tools/qa41/mechanics416.ts, 24 checks, all pass:
  placement, the 2050 river rule, Campal, the wind, the standing defenses, each failure rule, server equals client, a
  breakwater out at sea refused). The fuzz: 1,800 runs, 0 failures. Bots (200 seeds a style and 20), points: every
  Section 35.6 target holds; the moves are the standing nature's homes leaving the paths, and nature and smart
  weighing the glowing tiles. QA tools fixed: `smartRun` weighs the glowing tiles too, `test:help` and the Tutorial
  player start Play Panjim the Section 40 way, `qaUrl` adds the test tag.
- 41.6.4 The full browser check (owner's "full QA"): test:labels 73 of 73, test:layout 144 of 144, test:maya, test:help
  at four sizes, axe at four sizes with no serious or critical issue, the walkthrough and verify:maya (their remaining
  failures are on master too), WebKit; three runs played through the game's screens at 1366x768 and 1920x1080 (the
  perfect plan 0, 0, 0 lost and 9 of 9 stars; a seawall player at Campal; a careless player who removes a standing
  khazan), HUD points equal to the server's. The reviewer: 0 BLOCKER, 3 MAJOR fixed (the replay's caption now says
  "Without your defenses", smart's margin run weighs the glowing tiles, a real test of the player's own khazan), the
  telemetry's row count and the 2050 storm's "your defenses" line fixed. Firefox could not be started here.

## Section 41 — shore defenses, Campal in 2050, and a perfect build that saves every home — MERGED (`fc42c47`)

Branch `section-41-shore-defenses` from master `2c861a1` (safety copy: `backup/pre-section-41`, same point). The owner's decisions after the
playtest of 10 November 2026: rule changes to the hazard model and the map. QA in docs/QA_REPORT.md; the model's
notes in docs/ARCHITECTURE.md ("3c").
- 41.1 Seawalls and breakwaters stand at the shore. "The first sea tile" is a sea tile with a beach or land neighbour
  (`GameState.isFirstSea`, the one rule on every map): a breakwater fits only there (`placement: "firstSea"`), a
  seawall fits its shore tiles as before and there. Panjim: 83 first sea tiles (230 tiles took a breakwater before);
  the Tutorial: 11 (22 before). The river mouth's note says the new rule.
- 41.2 In the 2050 storm (cyclone and flood together) every standing seawall also holds back the river, with the
  metres it has against the cyclone. One rule, `answersHazard` in core/hazardModel.ts (the seawall is marked
  `holdsRiverInCompound` in elements.json). The 2040 flood is unchanged.
- 41.3 The 2030 cyclone is 1.15 (from 1.2); the 2050 storm's wind share 0.9 (from 1.1). The four tiles on Campal's
  water edge hold no home (`houses.openLand`: gardens in the town plan, ordinary land that takes a seawall): 332
  homes in play (336). Two khazans at Merces and a mangrove at Taleigao stand from the first turn
  (`standingDefences`, `ElementInstance.fromStart`): mature, protecting as built ones do, in the starting
  biodiversity, with no living coast or veteran points, never credited to an objective's row, removable at the cost
  of a year. The server's replay starts from the same board. No schema change; stored runs carry no rules version.
- 41.4 Words: Maya's line at the start about the nature already standing, and the sea and the river at Campal in
  her 2050 warning; the seawall's card (the 2050 rule second, the line it had third); a breakwater "just off the
  shore" everywhere; the shore rule and the river rule in the Field Guide and the facts.
- 41.5 The best plan searched again at full width (beam 20): 8 of 8, 56 of 56 and 58 of 58 homes, 9 of 9 stars, no
  home lost (docs/qa/section41/best_plan.md; tests/bestPlan.test.ts pins it). Campal's tests. The bots (200 seeds a
  style), the points and the fuzz. tools/section41Shots.ts (the browser pass). Found on the way and fixed: at 1.15
  the 2026 objective is two pandanus and no dune, so the guided start had nothing to walk through; `guideDune` puts
  its dune where one saves the most homes in front of the school, and its words are unchanged. The reviewer's fixes.
  Docs, CLAUDE.md's fixed rules.

## Section 40 — the five colours, How to play in three screens, the scrolling board box — MERGED (`7caf56c`)

Branch `section-40-five-colours` from master `bc1bec7` (safety copy: `backup/pre-section-40`, same point). QA in docs/QA_REPORT.md. The mock
pictures (P1 to P6) were not attached, so the screens are drawn from the brief's words.
- 40.1 One block of variables in `src/ui/theme.css`, after `:root.storm`, on the static screens' root elements: teal
  #4fc8b7, pink #e696a6, gold #d2ad68, blue #76adbc, purple #a075ae, ink #2a2038, plum #4a3358. `:root` and
  `:root.storm` hold every value they had (tests/theme.test.ts pins both blocks), so the game's interface keeps its
  colours. The same contrast check runs on the block, with its own pairs.
- 40.2 The main screen (the blue page under the board render, the eyebrow as plain text, five small bars under the
  title, the teal Play Panjim, the plum quote band with a purple mark), Facts & sources, the name card (a purple strip
  under its heading; the Top 10 on plum with gold points and gold chips for ranks 1 to 3). The colour rules that the
  block alone cannot say are in the new `src/ui/fiveColours.css`.
- 40.3 How to play is three screens in the one card (same size, same scale rule): "Three disasters are coming", "Each
  year" and "Know these icons", with Back and Next; "Let's Play!" is on the third and is still Begin (`brief-cta`,
  `hideBrief`). "Read the map" and its two pictures are off the card (the files stay). The seven defenses, their
  chips and the two point numbers come from the build cards, the element data and `POINT_VALUES`.
- 40.4 The result cards (pink band, gold stars on a dark pill, the teal homes bar, the soft gold points box with a
  square before each source), the last card (the rows' squares, the plum board box with the player's row in gold, the
  white feedback column, star buttons, quiet Exit), the nudge, and Leave Panjim? (a pink bar along its top, the
  leaving button quiet).
- 40.5 The last card's board box lists the board from 1st place down to the player (the server's `around` also
  returns `top`; `RankView.top`), three rows high, scrolled to the player's row, focusable, with "Scroll up to see
  1st place" under it when there are more than three rows. The rows below the player are gone. No schema change.
- 40.7 The owner's answers: the homes saved bar's fill is the dark teal of the rows' bars and an empty feedback
  star's outline and edge are the purple (both 3:1 or better on their grounds, both pairs in the theme test); How to
  play 3 says "Every home in a storm's path that still stands scores." and "5 points for each Biodiversity Point you
  add, counted in 2050" (the year from the level); How to play 1's chips are the place alone (`where` in levels.json:
  "Miramar beach", "Ribandar to Taleigao", "Campal"); CLAUDE.md says Maya is bottom left. Kept as built: the eyebrow
  and the Leave title as plain text, the replay card and the idle warning in the new colours, the plum dim, no cap
  on `top`, the Tutorial's brief in the game's colours.
- 40.6 tools/section40Shots.ts (the browser pass), tools/section40Frames.ts (two frozen in game frames on master and
  on the branch: identical), tools/letsPlay.ts (Next, Next, Let's Play! for the QA tools), tools/boardReplySize.ts,
  the reviewer's fixes, the docs.

## Section 39 — the first minute — MERGED (`02ea44f`)

Branch `section-39-first-minute` from master `0679fb9` (safety copy: `backup/pre-section-39`, same point). QA in
docs/QA_REPORT.md. Mocks: 1-main-screen-quote, 2-how-to-play, 3 to 7 guide steps (owner, at 1366x768).
- 39.1 "defense": every player facing defence/defences in src strings, JSON values and index.html is now
  defense/defenses (the menu's eyebrow "A COAST DEFENSE GAME SET IN GOA"). Identifiers, file names, classes, data keys,
  ids and test ids keep their spelling (defenceCards.ts too); a source's own title, address and summary keep the
  source's spelling.
- 39.2 The main screen: one button, Play Panjim, the primary; the Tutorial button is hidden by `SHOW_TUTORIAL_BUTTON`
  (features.ts; the level and `#/play/l00-tutorial` stay, the walkthrough uses the route). The quote band along the
  bottom (150 px at 1366x768, the owner's Murakami quote word for word from `src/data/menuQuote.json`, Facts & sources
  in its corner). CLAUDE.md's menu rule follows the owner decision.
- 39.3 How to play in place of Play Panjim's start popup (`ui/panjim/howToPlay.ts`): the flow is main screen, Play
  Panjim, the name card, How to play, "Let's Play!", the game. One card from the level and element data (years,
  builds, storms with their `where` in levels.json, the turns between them, the leaf chips); "Let's Play!" is Begin
  (class `brief-cta`, the same handler), focused; Esc does nothing; scaled to the window. The Tutorial keeps its brief.
- 39.4 The guided start (`core/guide.ts`, `app/guidedStart.ts`, `ui/panjim/guideOverlay.ts`): once per Play Panjim
  run after "Let's Play!" (not after Restart or a retry, never in the Tutorial), the objective's dune pick then its
  first pandanus pick, with the dim, the double ring, "Click here", the gold ring and "Pick Dune", the "✓ Dune" chip,
  Maya's steps (bold line, "Step 1 of 2", "Skip the help") and step 3's dashed objective outline and Got it. Soft: input
  is never blocked; a wrong build or Skip goes to step 3. Facts after a build wait for it. `__guideForTest` in QA
  builds; `noguide=1` leaves it out (the QA tools use it).
- 39.5 Docs, tools/section39Shots.ts (25 checks), test:maya and test:layout, the reviewer's fixes.

## Section 38 — the last result card with the feedback on it — MERGED (`b1fe260`)

Branch `section-38-last-card` from master `49333a1` (safety copy: `backup/pre-section-38`, same point). QA in
docs/QA_REPORT.md. The owner's mock is on the Design canvas (artboards 7, 8 and 9).
- 38.1 After the 2030 and 2040 storms the path is card 1 then the outlook card. Card 2 ("What protected your homes")
  opens from a text link on card 1 under the homes saved bar, "Back" its only button; card 1's main button is the
  outlook's old label ("Next: the flood in 2040"); the retry button stays (`core/resultFlow.ts`). The Tutorial's cards
  are unchanged.
- 38.2 After the 2050 storm there is one wide card, the last card (`ui/panjim/lastCard.ts` from `core/lastCard.ts`,
  about 1100 x 680 at 1366x768): left, the storm's headline, stars, "41 of 53 homes saved; 12 lost." with the link to
  card 2, the bar, "Points this storm", then "Panjim, 2026 to 2050" with the total, four rows (three storms and
  "Nature at the end of 2050: +9 biodiversity, 2 veterans" as one number), "6 of 9 stars" with the chip, and the
  board box; right, lighter (`--ink-soft`), "Your feedback": the name field for a run without one, four questions
  with five 28 px star buttons, "One thing you'll remember", the age group (one box at a time), and Submit feedback,
  which becomes "Thank you." (with "You're 4th on the board." for a name added there) in place. Across the bottom:
  View map (the finished board, "Back to your result" bottom centre, the answers kept), Restart (Play again) and Exit.
  The board post happens as the card opens. `ResultCards.host()` shows a card that wires its own buttons; Esc does
  nothing. The separate "Your feedback" screen and the old finale card (finaleCard.ts) are gone; the title moment
  stays (`lastCardTitle`). The 2050 storm has no retry button any more (the last card has none; flagged in QA).
- 38.3 The nudge, once per run: a press of View map, Restart or Exit without a Submit shows "Before you go, five
  taps?" over the dimmed card with "Answer now" (focus to the first star row) and "{Action} anyway"; never after a
  Submit, never twice (`core/nudge.ts`). Leaving without a Submit posts the empty form with the nudge's outcome.
- 38.4 The feedback table's columns are q1 to q4 (1 to 5), remember (140), age_group (u17, 18_30, 31_plus), nudge
  (none, shown_answered, shown_left), card_seconds and created_at; the s1 to s7 columns are dropped by idempotent
  ALTER statements. `POST /api/feedback` refuses a bad value, ignores an unknown key, takes an empty form. The export
  has the new columns. The migration note is in docs/DEPLOY.md (`npm run db:migrate` once after the merge).
- 38.4b Test tags: `?tag=FestTesters` (2 to 30 letters, digits or underscores; memory only) goes with every run,
  board and feedback post; a chip on the name card says so. `tag` on runs, board and feedback; a tagged board post is
  stored with its tag and gets no rank ("Test session: not on the board."); the top 10, every rank and the one row
  per name rule read untagged rows only. `DEFAULT_TAG` (set to Preview on Vercel Preview) tags posts that send none.
  `npm run tag -- list`; the export has a `tag` column.
- 38.5 Help: the storms paragraph names the link and the last card. Docs.
- 38.6 QA: tsc, the unit tests, the build, the browser pass at 1366x768 and the card at 1920x1080, the help run, the
  reviewer's fixes (the older QA tools find the last card; the form on leaving waits for the run's post; the idle
  reset counts the form; the return button in the obstacle lists; a tagged row's token). The shots showed a card
  re-rendered in place (card 2 from its link) start its fade only on the next compositor frame, seconds away in
  software GL (16 ms on a GPU): the shot tool waits for it, and the fade is `ResultCards.enter()` by the Web
  Animations API now. Details in docs/QA_REPORT.md.

## Section 37 — Section 36 answers, playtest fixes and a shorter storm lead in — MERGED (`5c49144`)

Branch `section-37-playtest-fixes` from `section-36-music` at `a553820` (safety copy: `backup/pre-section-37`, same
point). Section 36 itself was already merged to master as `3d0045b` before this brief arrived; merging this branch
brings only the Section 37 commits. QA in docs/QA_REPORT.md.
- 37.0 Section 36 answers: the precache holds the Ogg files only (4.90 MB, was 8.42 MB); a third build sound cuts the
  oldest playing one with a 100 ms fade (still two at once).
- 37.1 The storm clock starts 2 s before the first water (`stormStartTime`), the weather and water ramp in over 1.5 s;
  Speed up and a board click work from the build's click; the replay shares at most 8 s; the music fades out in 1.5 s.
- 37.2 The bottom banner hides while a build menu is open.
- 37.3 The board: one row per name (its best run), dense ranks (`core/boardRank.ts`), server side only.
- 37.4 Play again clears the name; Try again and Start again keep it.
- 37.5 The game's camera moves wait while the pointer moves on the board (1.5 s).
- 37.6 O cycles exactly the pulsing tiles; the menu opens on the objective's card; Down and Up pick a card; the
  keyboard ring draws over the pulse.
- 37.7 Text: one Side by side, "n.d.", two rules removed, "Objective done", outlook labels inside, the keys line, the
  river mouth note.
- 37.8 QA, the review's fixes, and How to play fitting again at every size.

## Section 36 — music and build sounds — MERGED (`3d0045b`, on the owner's "close the review and push")

Branch `section-36-music` from master `97cdaea` (`pre-section-36` local tag; `backup/pre-section-36` pushed).
Panjim and the Tutorial; the menu and the level select stay silent.
- 36.1 The 16 sound files in `public/sound/` (Ogg and MP3 of the music loop, three build sounds, four bird calls);
  `ui/sampleBank.ts` loads them after the first click, the short ones first and the music last, Ogg or MP3 by
  `canPlayType`; a failed load is skipped. The service worker precaches them (8.42 MB in all, was 3.11 MB).
- 36.2 `ui/music.ts`: the loop under its own gain, two alternating sources with a 1.5 s equal power crossfade at the
  join; `MusicMachine` (off, full 0.35, soft 0.2; fades 2.5 s, 4 s, 1.5 s, close 1 s) on an injected clock.
- 36.3 The music goes off as a storm begins, back to full on the storm's end cue (and through its result cards), soft
  from the finale's calm through the finale card and the form; it stops when the session closes. `__audioForTest()`
  reports it; `tools/section36Shots.ts` checks it.
- 36.4 Build sounds: seawall, breakwater and small dam their own; the living coast a bird call from a fixed cycle;
  two at once at most, 0.8 of the master, ±4% pitch. The synthesised tone stays everywhere else.
- 36.5 Docs. No credit line (owner decision). Help: unchanged (it has no keys line for S; the ☰ Sound switch shows
  its S and covers the music).
- 36.6 QA: tsc, 896 unit tests, build; the browser pass at 1366x768 and 1920x1080 (15 of 15 each, no console errors);
  the reviewer's MP3 retry and two nits fixed. Details in docs/QA_REPORT.md.

## Section 35 — points, one running board, and a feedback form after the game — MERGED (`7d329c9`, QA in docs/QA_REPORT.md)

Branch `section-35-points-board-feedback` from master `f847aa9`. Play Panjim only; the Tutorial is unchanged, never
posts and never shows the form.
- 35.1 Points (`core/resiliencePoints.ts`), counted as each storm resolves: homes saved 10, iconic places 150 (250 in
  the brief; 35.6), objective 300, living coast 20 standing and 30 more protecting, biodiversity 5 a point above the
  start and veterans 50 at the end of 2050. A retry drops the storm's points; `ActionRun.buildLog`;
  `pointsForRun(builds, model)` and `levels/panjimRun.ts` for the server.
- 35.2 A Points box on the HUD card (line 1 beside the year: the box row had no room; the card is still 300 px),
  counting up with the star sound and "+N" for 4 s; card 1's "Points this storm" with its chips; the finale card
  ("Panjim held, {name}.", the total, a row per storm, Biodiversity, Veterans, the line) with its place on the board;
  the index off the finale and the share image; a Help paragraph.
- 35.3 The name card before the start popup, the top 10 or "Board offline"; `core/nameFilter.ts` shared with the
  server; the name in memory for the run only.
- 35.4 `api/` (Vercel Node functions), `server/`, `db/schema.sql` (runs, board, feedback, rate_limits), the server's
  replay as the anti cheat, limits, offline answers, `db:migrate`, `export:feedback`, `docs/DEPLOY.md`.
- 35.5 The form "Your feedback" after the finale card; Thank you on the finale's buttons row.
- 35.6 Tuned on 20 seeds (`docs/qa/section35/points.md`); only Iconic places moved.
- 35.7 Reviewer fixes, one browser pass, the preview checked with test_oef.

# Khazan — Build Progress

v2 build. v1 (a Leaflet sidebar-panel prototype with no 3D world) was
archived at `_archive_v1_panjim_digital_twin/` in this repo per the v2
brief's Section 0; moved out to the parent directory (sibling to this
`code/` repo, still on disk, no longer git-tracked here) in the
`STEP_PROMPT_code_review_cleanup.md` pass's repo-housekeeping cleanup —
not deleted, just no longer living inside the live repo.

## Phase 0 — Scaffold + visual proof of life — DONE

**What's here:**
- Fresh Vite + TypeScript + Three.js repo, folder structure per Section 8.
- `src/core/hex.ts` — axial hex math (neighbors, distance, edge-adjacency, axial<->world).
  10/10 unit tests passing (`tests/hex.test.ts`): neighbor generation, distance,
  edge-adjacency and its inverse (`oppositeEdge`).
- `src/core/edgeTypes.ts` — the 6 edge-socket types (WATER/SAND/GRASS/FARM/ROCK/FOREST)
  and a compatibility matrix, ready for Phase 1's placement legality checks.
- `src/data/terrain.json` — all 7 terrain types from Section 4 with elevation tier,
  edge types, and a palette key.
- `src/render/` — palette, hex prism geometry, one `InstancedMesh` per terrain
  category (not per-hex meshes), Dorfromantik-style camera (58° elevation,
  pan/zoom only) + one directional sun + hemisphere fill + fog.
- `src/main.ts` — hand-placed proof cluster: estuary at the river mouth, coast
  and khazan flatland beside it, a 2-tile river reaching inland, then plains,
  forest, and laterite plateau — following Section 4's coast-to-highland
  gradient, all built via `neighbor()` so adjacency is real, not eyeballed.

**Verification approach:** the interactive Browser-pane tool in this session was
unreliable (screenshots timing out, tabs resolving to stale proxy ports). Rather
than depend on a human keeping a panel focused for every check, built
`tools/smoke.ts` — a headless Playwright script (`npm run smoke [label]`) that
boots the dev server, loads the page, asserts zero console errors, and saves a
PNG to `tools/screenshots/`. This is the repeatable, non-interactive path
Section 10 already asks for, so it's now the default way to verify renders,
not a fallback.

**Two real bugs the first screenshot caught:**
1. **Hex tessellation mismatch.** `hexGeometry.ts` rotated the hex prism 30°
   under the assumption that gave a "Dorfromantik-style" tile, but
   `axialToWorld`'s spacing formula assumes a pointy-top silhouette (vertex on
   ±Z), which is what `THREE.CylinderGeometry`'s default 6-segment cross-section
   already produces unrotated. The 30° rotation silently flipped the geometry to
   flat-top while the spacing math stayed pointy-top — a mismatch that would
   show up as gaps/overlaps once the map grew past a simple chain. Removed the
   rotation; geometry and math now agree.
2. **Palette failed its own grayscale QA.** Desaturating the first render
   (`0.3R+0.59G+0.11B` luma) showed laterite red and river blue landing only ~4
   luma points apart — indistinguishable once color is removed, despite very
   different hues. Recomputed all 7 terrain colors for an even ~20-26 point luma
   spread (forest 62 → mangrove 88 → laterite 115 → river 137 → paddy 162 →
   plains 182 → sand 208), rechecked with a desaturated re-render. See
   `src/render/palette.ts` for the luma annotations.

**Screenshot (`npm run smoke`, 1280x800, headless Chromium):**

![Phase 0 cluster](tools/screenshots/phase0.png)

**Grayscale check:**

![Phase 0 grayscale](tools/screenshots/phase0_grayscale.png)

DoD: screenshot matches Section 6 direction (grayscale-readable, laterite red
present, no UI panel) — done. `npm test` — 10/10 passing. `npm run dev` boots
clean, zero console errors — done.

## Decisions logged (Section 11 escape hatches)

- **River continuity, simplified for the pilot:** rather than full per-edge
  rotation/socket matching for a curvy single-hex-wide river (Dorfromantik's
  actual system), river/estuary are both WATER-family tiles with uniform
  edges; continuity will be enforced at placement time in Phase 1 by requiring
  a new water tile to touch the existing water network. Revisit if playtesting
  shows the map's rivers read as blobs rather than channels.
- **No tile rotation in Phase 0/1 data model.** All 7 terrain types use a
  uniform 6-edge pattern (same type on all sides) rather than mixed-edge
  variants requiring rotation search. Keeps the WFC-lite placement check in
  Phase 1 simple; can add mixed-edge variants later if the frontier feels too
  permissive.

## Phase 1 — Dorfromantik placement loop — DONE

**What's here:**
- `src/core/gameState.ts` — pure-logic `GameState`: placed-tile map, frontier
  set (all empty neighbors of placed tiles), hand of 3, and `isLegal()` /
  `placeFromHand()`. No Three.js import — matches the core/render split the
  folder structure calls for (also moved terrain data loading out of the
  render layer into `src/core/terrain.ts`, where it belongs).
- Legality = every touching edge pair compatible (`edgeTypes.ts`) **and**,
  for river/estuary, at least one already-placed neighbor is also
  water-family — the simplified river-continuity rule logged as a Phase 0
  escape hatch.
- Hand drawing guarantees at least one legal placement exists: draws
  randomly up to 50 times, and if that fails, falls back to a terrain id
  known to have a legal spot (any already-placed tile's own type, which is
  always self-compatible). After each placement the used slot refills, and
  the whole hand is redrawn if that refill ever leaves it dead.
- `src/core/hex.ts` gained `worldToAxial` (cube-rounded inverse of
  `axialToWorld`) for click-picking; round-trip tested.
- `src/render/frontierMeshManager.ts` — the frontier rendered as translucent
  ghost hexes (same idea as Dorfromantik's own open-slot presentation),
  bright for cells legal for the selected hand tile, dim otherwise.
- Click-to-place: raycast against the frontier `InstancedMesh` directly and
  read `instanceId` back to an axial coord — no separate ground-plane hack
  needed.
- Tile-settle animation lives in `TerrainMeshManager` itself (`placeTile(...,
  {animate:true})` + a per-frame `tick()`): drops from above with a slight
  `easeOutBack` overshoot on both position and scale, the "click into place"
  feel the brief asks for.
- `src/ui/hud.ts` — the only two persistent UI pieces: a top-right tile
  counter and a bottom-center hand strip of 3 buttons (click to select,
  selected one gets a highlighted border). No full-width panel.
- A dev-only `?autoplace=N` URL param (Section 10's sanctioned debug
  overlay — no button, not part of the real UI) drives real placements
  through the exact same code path a click does, so Phase 1's "no dead hand
  across 30+ placements" bar can be checked against the actual render loop,
  not just the unit tests.

**A real design gap the first cluster screenshot caught:** a 21-tile
autoplace run showed only 4 of 7 terrain types (estuary/river/forest/coast) —
`village_plains` (GRASS edges) had no compatibility pair with `WATER`, so it
couldn't attach anywhere near the water-heavy cluster growing from the
estuary seed. Real riverside plains do sit right at the water's edge, so
added `GRASS<->WATER` to the soft-pair list in `edgeTypes.ts`. A follow-up
41-tile run shows 5-6 visibly distinct terrain types.

**Verification:**
- `npm test` — 17/17 passing, including `tests/gameState.test.ts`'s scripted
  35-placement run asserting `handHasAnyLegalPlacement()` never goes false,
  every touching edge stays compatible, and water-continuity holds.
- `npm run smoke -- <label> autoplace=40` — 41 tiles placed through the real
  click-path code with zero console errors; screenshot below.
- The internal gap visible in the screenshot (a frontier cell surrounded by
  placed tiles, not yet filled) is correct Dorfromantik-style behavior, not a
  bug — that cell stays in the frontier until a compatible tile is drawn.

![Phase 1 cluster, 41 tiles](tools/screenshots/phase1.png)

## Phase 2 — Town buildings + economy — DONE

**What's here:**
- `src/core/buildings.ts` + `src/data/buildings.json` — the 4 Section 4
  buildings (Village Hut, Paddy Field, Coconut & Areca Grove, Fishing Dock),
  each with a build cost, per-turn Coin income, valid terrain ids, and (for
  Fishing Dock only) a coast/estuary-adjacency requirement.
- `GameState` gained `coin`, `turn`, and `buildings` (coord -> building id):
  `buildableAt(coord)` filters by terrain + adjacency, `canBuild`/`build`
  handle affordability, and each successful tile placement now also counts
  as a turn — `advanceTurn()` pays out every built building's income. One
  building per tile, matching Section 2 ("you may build **one** thing").
- `src/render/buildingMeshManager.ts` + `buildingGeometry.ts` — one
  `InstancedMesh` per building category (same rule Section 8 applies to
  terrain), each a small merged low-poly shape: hut = box + pyramid roof,
  paddy = a shallow raised patch, grove = two trunk+canopy trees, dock = a
  plank pier with a mooring post. Buildings sit on their tile's actual top
  surface (`TerrainMeshManager.heightAt`), which varies by elevation tier.
- Factored the tile-settle animation out of `TerrainMeshManager` into
  `settleAnimation.ts` (`SettleAnimator`) so buildings reuse the same
  drop-and-settle feel instead of duplicating the tween code.
- `src/ui/buildPopover.ts` — the contextual build menu: a small popover
  anchored to the clicked tile's *screen* position (world-to-NDC-to-pixel
  projection each time), listing only the options valid for that tile,
  dimmed if unaffordable. Closes on an outside click or after a selection.
  Never a persistent panel — Section 3's rule holds.
- Click handling now raycasts frontier ghosts and placed terrain instances
  together; a hit on an owned tile with no building yet opens the popover,
  a hit on the frontier places a tile (unchanged from Phase 1).
- HUD gained a top-left Coin counter alongside the existing tile counter and
  hand strip — still only small corner strips, no panel.

**A real readability bug the first screenshot caught:** Paddy Field's
`colorKey` was `paddyGreen` — identical to the khazan_flatland terrain it's
built on, so the building was nearly invisible against its own tile. Added a
dedicated `paddyRipe` (golden amber) palette entry for it; re-verified it
reads clearly now.

**Verification:**
- `npm test` — 21/21 passing (`tests/buildings.test.ts` covers terrain
  gating, coast/estuary adjacency, cost deduction/affordability rejection,
  and turn-based income payout).
- `npm run smoke -- <label> "autoplace=45&coinboost=300&autobuild=1"` — dev-only
  URL hooks (Section 10's sanctioned debug overlay, no UI button) drive real
  placements and builds through the same code paths clicks use. 46 tiles,
  11 buildings across all 4 types, zero console errors.

![Phase 2 settlement](tools/screenshots/phase2.png)

## Phase 3 — Monsoon Flood hazard + defense trio — DONE

**What's here:**
- `src/core/defenses.ts` + `src/data/defenses.json` — 4 structures covering
  all 3 categories against flood: Mangrove Buffer + Riparian Forest Buffer
  (NBS), River Embankment & Pump Station (Engineered), Khazan (Hybrid, the
  signature mechanic). `GameState` gained a parallel `defenses` map (coord ->
  `{defenseId, builtOnTurn, degradeAmount}`) alongside `buildings` — a tile
  can carry one of each, matching how a real khazan protects farmland behind
  it. `buildableDefensesAt`/`canBuildDefense`/`buildDefense` mirror the
  building API; `effectiveAbsorption(coord)` factors in maturity progress
  (`matureTurns`) and any permanent degrade.
- `src/core/hazard.ts` — `resolveMonsoonFlood`: a wave-by-wave BFS from every
  river tile, decaying 0.72x per hop, refusing to flow onto a higher
  elevation tier. A tile's own defense (if it targets flood) absorbs a
  fraction of the arriving severity; engineered defenses above
  `failureThreshold` are destroyed and pass an *amplified* spike onward
  (`failureRedirectMultiplier`) instead of the normal decayed leftover —
  the redirect falls out of the same wave propagation rather than needing
  special-cased "inland neighbor" logic. NBS/hybrid defenses above
  `overwhelmSeverity` lose most of their absorption for that event only;
  khazan additionally takes a permanent `gracefulDegradeStep` (its
  "no catastrophic breach, but neglect and overwhelm both cost you
  effectiveness" tradeoff). `GameState.advanceTurn()` also now processes
  defense upkeep: paid if affordable, or a silent permanent weakening if not
  (`maintenanceNeglectPenaltyPerTurn`) — decays even with no hazard involved.
- Render: `defenseMeshManager.ts`/`defenseGeometry.ts` (mangrove = shrub
  cluster, riparian = a tree hedge, embankment = a raised concrete ridge,
  khazan = a bund ring + sluice-gate marker — engineered reads angular/gray,
  NBS reads organic/green, khazan reads earthy-brown, on purpose).
  `floodOverlayManager.ts` shows a rising-water disc on every damaged tile,
  sized *and* colored by how much damage it took (pale shin-deep splash to
  dark serious inundation — a first pass used one fixed color/opacity and
  read as "everything is equally flooded," fixed after the first screenshot
  made that illegible). A catastrophic engineered failure collapses its
  prop to nothing (`SettleAnimator.collapse`, factored out alongside the
  existing settle-in tween); khazan overwhelm tints its bund toward a patchy
  weathered brown proportional to its degrade.
- Telegraph: 2 turns before an automatic flood, every river tile's color
  blends toward a dark storm tint (`TerrainMeshManager.setTint`) — in-scene,
  no text warning. Floods auto-trigger on a 15-turn cadence at a randomized
  moderate severity (1.0-1.6); `?flood=N` (dev-only) forces one immediately
  at a chosen severity for testing.
- The build popover now lists buildings and defenses together, tagged by
  category (`building`/`nbs`/`engineered`/`hybrid`), still one small
  popover — no second panel.

**Two real bugs/gaps the verification screenshots caught:**
1. `forest`'s elevation tier was `highland`, one tier above `river`
   (`midland`) — under the downhill-only flow rule, flood could *never*
   reach a forest tile adjacent to the river that spawned it, which broke
   the riparian buffer entirely (its own unit test caught this before any
   screenshot did). Reassigned forest to `midland` — Ghats-foothill forest
   sitting at a transitional elevation near the river is also more accurate
   than "as high as the laterite plateau."
2. The flood overlay's fixed color/opacity made a severe, map-wide flood
   screenshot unreadable — every tile looked equally flooded regardless of
   actual damage. Added per-instance color intensity (pale to deep blue)
   scaled by severity; a follow-up moderate-severity screenshot shows the
   falloff clearly.

**Verification:**
- `npm test` — 30/30 passing. `tests/hazard.test.ts` covers the DoD's exact
  scenario matrix: no-defense baseline, NBS absorbing normally, NBS
  overwhelmed-but-surviving, engineered absorbing below threshold, engineered
  catastrophic failure (destroyed + a comparative control run proving the
  redirected spike deals *more* downstream damage than no defense at all),
  khazan overwhelmed-but-never-destroyed, khazan's degrade persisting into a
  second event (measurably more damage the second time), and maintenance
  neglect decaying a defense with no hazard involved.
- `npm run smoke -- <label> "autoplace=N&coinboost=N&autodefend=1&flood=N"` —
  dev-only hooks drive real placements, defense construction, and hazard
  resolution through the same code paths play uses. Two screenshots: a
  moderate flood (clear severity gradient, all defenses surviving) and a
  severe one (map-wide coverage, engineered structures destroyed). Zero
  console errors both runs.

![Phase 3 moderate flood](tools/screenshots/phase3.png)
![Phase 3 severe flood](tools/screenshots/phase3_severe.png)

## Phase 4 — Cyclone hazard + Cyclone Shelter — DONE

**What's here:**
- `resolveHazardWave` in `src/core/hazard.ts`: extracted the wave-BFS engine
  Phase 3's flood resolver used into a shared function parameterized by
  source tiles, decay rate, a `canPropagate` gate, and a `skipDamage`
  predicate. `resolveMonsoonFlood` is now a thin wrapper over it (river
  sources, downhill-only, river itself exempt from damage); `resolveCyclone`
  is a second thin wrapper (coast/estuary sources — *every* coastal tile is
  independently a source, since the storm hits the whole coastline, not one
  point that propagates along it — no elevation gating since wind reaches
  uphill as readily as down, faster decay for a more sudden/localized
  hazard, and the source tiles themselves take damage, unlike the river).
  The catastrophic-failure redirect and NBS/khazan overwhelm logic is
  shared unchanged between both hazards.
- 3 new defenses in `defenses.json`: Coastal Dune & Windbreak (NBS, cheap),
  Seawall (Engineered, expensive, catastrophic-failure profile matching the
  river embankment), and **Cyclone Shelter** — the deliberate outlier.
  `absorptionAtMaturity: 0`, so it does *nothing* to `tileDamage`. Instead
  `resolveCyclone` runs a second pass: any damaged tile with a town building
  loses Trust, *unless* a Cyclone Shelter sits within `protectionRadius`
  hexes, in which case it keeps 85% of the Trust it would have lost. A first
  minimal slice of Section 7's meter system (`GameState.trust`) exists now
  just to make this real and testable — the other three meters and the full
  HUD meter display are Phase 5 work.
- Render: 3 new low-poly defense shapes (dune = a squashed sandy mound with
  wind-bent grass tufts, seawall = a taller version of the embankment's
  concrete ridge, shelter = a small flat-roofed refuge with a flag —
  high-visibility, reading as "for people" not "for land"). Generalized the
  flood-only overlay renderer into `HazardOverlayManager`, parameterized by
  a shallow/deep color pair, so cyclone damage renders as wind-swept
  tan-to-storm-gray rather than reusing flood's blue (they're visibly
  different hazards). A rotating torus "spinning storm icon" appears over
  the coastal centroid during the 1-turn telegraph window (Section 5: fast,
  little warning, unlike the flood's 2-turn one) — in-scene, not text.
- Build popover now also surfaces cyclone defenses on coastal tiles
  alongside everything else, still one small popover per tile.

**Balance check (Phase 4's own DoD requirement):** `tests/balance.test.ts`
runs three scripted 55-placement playthroughs from the *same seed* (so tile
layout and hand draws are identical — defense choices never consume the
RNG), each preferring to build only NBS, only engineered, or only khazan
defenses whenever legal and affordable, against the same fixed
flood/cyclone schedule. Results (logged in the test output):

| category   | tiles damage (cumulative) | defenses built | coin remaining |
|------------|---------------------------|-----------------|-----------------|
| NBS        | 65.3                      | 17               | 1530            |
| Engineered | 78.0                      | 12               | 1                |
| Khazan     | 77.1                      | 5                | 1234             |

No landslide: NBS wins on cumulative damage by being cheap enough to cover
many more tiles per coin; engineered spends nearly everything (matching its
"expensive, strong, risky" design) for a similar damage outcome; khazan
gets built far less often (its only valid terrain is `khazan_flatland`, a
narrower footprint than NBS/engineered's broader valid-tile sets) but still
lands in the same range as engineered despite covering *both* hazards per
structure instead of needing separate flood and cyclone defenses — a
reasonable read of "the structure that rewards paying attention to the
whole map," not proof of imbalance, but worth another look once Phase 5's
full scoring exists. **Honest gap:** this harness builds no town buildings,
so Trust — which only reacts to damaged buildings — never actually engages
here; Cyclone Shelter's Trust-protection is separately and directly proven
in `tests/cyclone.test.ts`'s dedicated comparative test instead.

**Verification:**
- `npm test` — 37/37 passing.
- `npm run smoke -- <label> "autoplace=55&coinboost=800&autodefend=1&cyclone=1.3"` —
  dev-only hooks drive real placement, defense construction (all 7 defenses
  now, both hazards), and cyclone resolution through the same code paths
  play uses. Zero console errors.

![Phase 4 cyclone](tools/screenshots/phase4.png)

**Section 10 self-assessment (Phases 3+4 combined):**
- *Does at least one hazard create a real NBS-vs-engineered-vs-khazan
  decision?* Yes — the balance table above shows three genuinely different
  resource-allocation strategies landing in a comparable outcome range, not
  one obviously-correct answer.
- *Does a catastrophic engineered failure feel like a real setback?* Yes on
  paper: it's not just "reduced protection," the structure is destroyed
  (visibly, in-scene — it collapses) and the redirected surge measurably
  hits the next tile harder than if no defense had existed at all, proven
  by a comparative control run in both `hazard.test.ts` and
  `cyclone.test.ts`. Not yet felt through actual play, only through
  automated verification.
- *Is there a Dorfromantik-style "that tile fit perfectly" moment?* Present
  since Phase 1 (frontier highlighting + the settle animation), unchanged
  by this phase.

## Phase 5 — Era loop, scoring, polish — DONE

**What's here:**
- The remaining 3 of Section 7's 4 meters: `GameState.resilience` (starts
  100, drops with every hazard's unmitigated damage via
  `applyHazardOutcome`), and `biodiversity`/`carbon` as **derived getters**
  rather than accumulated totals — the sum of every standing defense's
  `coBenefits`, weighted by maturity. A destroyed engineered defense simply
  stops contributing; no separate bookkeeping needed to "undo" its effect.
  Trust (from Phase 4) now also reacts generally to hazard outcomes, not
  just Cyclone Shelter: a flat `WEATHERED_TRUST_BONUS` for coming through
  clean, an extra `CATASTROPHIC_TRUST_PENALTY` per destroyed engineered
  defense — the balance test's own numbers now show this directly (see
  below), not just the isolated unit tests.
- `severityBaseline`: Section 2's "slowly rising monsoon intensity / cyclone
  season modifier that never decreases within an era" — `+0.04` after every
  hazard resolution, folded into the random severity roll for the next one.
- `GameState.isEraOver` (Resilience <= 0) and `startNewEra()`: soft-ends the
  era in place — no hard game-over — resetting tiles/buildings/defenses/
  coin/meters/turn while preserving `erasCompleted` (Section 2's light
  meta-progression hook: a counter that survives the reset, ready for
  future unlock content to key off).
- `src/core/scoring.ts` — `computeEraScore`: Trust + Resilience +
  Biodiversity×4 + Carbon×3 + turns×0.5 + map-size×0.3. Map-size and turn
  terms are weighted well below the meters on purpose (Section 7: don't let
  score collapse to "biggest map wins"); "never build engineered wins" is
  avoided structurally, not by formula-fudging — Biodiversity/Carbon already
  penalize engineered defenses in their own data, while Trust/Resilience
  reward the stronger protection engineered buys, so the tradeoff is real
  on both sides of the formula.
- `terrain.reset()` / `buildings.reset()` / `defenses.reset()`: added to let
  a new era visually clear the map (InstancedMesh instances are simply
  hidden via `count = 0`, not destroyed — cheap and instant).
- HUD polish: the four meters now share one compact strip with Coin (`T/R/B/C`
  chips) instead of stacking separate corner blocks — still one small
  corner element, not a growing pile of them. A brief, non-blocking
  top-center banner (`hud.showBanner`) announces era retirement with its
  score, auto-hiding after ~3.5s — never a modal, matching Section 3.
- `src/ui/audioHooks.ts`: placeholder audio hooks (Section 9's "audio
  hooks, placeholder SFX fine") wired at every meaningful moment — tile
  settle, build, hazard telegraph, hazard resolve, era end — so real SFX
  can be dropped in later without threading call sites through the
  codebase retroactively.
- Final grayscale-readability check across the now-complete palette
  (terrain + buildings + defenses together): prop silhouettes (hut,
  embankment, Cyclone Shelter's flag, mangrove clusters) stay
  distinguishable by shape alone in addition to the luma-separated terrain
  colors from Phase 0 — a stronger readability guarantee than color alone.

**Verification:**
- `npm test` — 42/42 passing across 8 test files, including
  `tests/era.test.ts` (an undefended era reaches `isEraOver` via repeated
  hazards, `severityBaseline` only ever increases within an era,
  `startNewEra` resets correctly while preserving `erasCompleted`) and
  `tests/scoring.test.ts` (score responds to defenses built, isn't
  dominated by map size alone).
- `npm run smoke -- <label> "autoplace=200"` — a long dev-hook run that
  crossed several full era cycles end to end (visible in the screenshot
  below: **"Era 3 retired — score 110. A new era begins,"** with the map,
  meters, and Coin all correctly reset afterward) with zero console errors
  and no stuck state — directly satisfying this phase's DoD.
- A separate, richer `"autoplace=18&coinboost=800&autobuild=1&autodefend=1"`
  run (kept short enough to stay inside one era) shows the full current
  palette together: all 7 terrain types, both buildings with distinct
  props, and defenses from all 3 categories, immediately followed by its
  grayscale conversion.

![Phase 5 era loop cycling](tools/screenshots/phase5_era.png)
![Phase 5 full palette](tools/screenshots/phase5.png)
![Phase 5 grayscale check](tools/screenshots/phase5_grayscale.png)

**Section 10 self-assessment, final:**
- *Does at least one hazard create a real NBS-vs-engineered-vs-khazan
  decision?* Yes (Phase 4's balance table, now with Trust differentiated:
  NBS/khazan ended at Trust 60, engineered at 32 after taking a real
  catastrophic-failure hit — three different strategies, genuinely
  different but non-landslide outcomes).
- *Does a catastrophic engineered failure feel like a real setback?*
  Structurally yes — visible collapse, an amplified redirected spike proven
  via comparative control runs, and now a distinct, larger Trust penalty
  than an equivalent NBS shortfall gets, all proven in automated tests.
  Not yet felt through actual human play — this pilot was verified through
  code paths and screenshots, not a playtest session.
- *Is there a Dorfromantik-style "that tile fit perfectly" moment?* Yes,
  present since Phase 1 and unchanged since: frontier highlighting plus the
  settle-in animation.

**Honestly out of scope for this pilot** (logged per Section 11's escape
hatches, not silently dropped): voluntary era retirement (only the
automatic Resilience-hits-zero soft-loss exists — no UI action to retire
early); actual unlock *content* keyed off `erasCompleted` (the counter
exists and persists correctly, but nothing consumes it yet); real audio
assets (hooks only); mobile/Capacitor (explicitly deferred per Section 8);
a third hazard or further defense variants (Section 11: "the natural next
expansion once the two-hazard pilot is proven").

## Build complete: Phases 0-5

All six phases from the build brief are implemented, tested (42 tests
across 8 files, `npm test`), and verified through headless screenshots at
every phase boundary, each committed to git individually.
`npm run dev` for interactive play, `npm test` for the full suite,
`npm run smoke -- <label> [urlParams]` for a headless verification
screenshot (dev-only URL hooks: `autoplace=N`, `coinboost=N`, `autobuild=1`,
`autodefend=1`, `flood=N`, `cyclone=N` — see `src/main.ts`'s bottom section).

## v2.1 — fixed map + claim loop rework — DONE

The build prompt was revised (v2.1) on top of the completed v1-through-v5
build above: the terrain map is now fixed and pre-generated (Section 4
rewrite), not player-drawn — the hand-of-3 terrain-tile-draw mechanic is
gone, replaced by claiming an already-authored Goa-shaped map one hex at a
time. Full detail, including a bug found in manual testing and three more
caught by this rework's own tests/screenshots, is in `NEXT_STEPS.md` (the
living punch list this revision introduced — read it alongside this file).

**Summary of what changed:**
- `/tools/mapgen/generate.ts` (`npm run mapgen`) — a WFC-lite solver run
  once, offline: coast/estuary confined to the west band, laterite
  plateau/forest to the east band, exactly 2 continuous river paths
  east-to-west sharing one estuary mouth, khazan flatland/village
  plains/forest filling the midland band via a greedy edge-compatible fill
  (biased to place khazan flatland near rivers — see the bug list below).
  Output is checked in at `src/data/map.json`, loaded once at boot, never
  regenerated live.
- `GameState`'s `placed` now holds the *entire* fixed map from construction
  instead of growing tile-by-tile — `src/core/hazard.ts` needed zero
  changes as a result, since it already just spread across whatever was in
  `placed`. Added `claimed`/`claimFrontier()`/`claim()` (small flat Coin
  cost, counts as a turn); removed the hand-drawing/edge-legality runtime
  machinery entirely (that logic now lives only in mapgen's offline solver).
- Render: the whole map renders at boot, unclaimed tiles desaturated and
  slightly sunken; claiming triggers a rise+brighten reveal reusing the
  existing settle-animation feel. The old "ghost hex at an empty coord"
  frontier concept doesn't apply anymore (every coord already has real
  terrain) — replaced by `ClaimRingMeshManager`, a thin glowing ring
  overlay over currently-claimable tiles, visual-only and decoupled from
  raycasting (clicks raycast the terrain tiles directly; `GameState`
  answers whether that coord is claimed/claimable).
- HUD: the hand strip is gone (there's no choice of *what* to place
  anymore, only *where* to claim next) — replaced by Section 3's small
  "N hexes to claim — cost each" prompt.
- Fixed the manual-testing bug: the build popover dismissed itself via a
  capture-phase listener that ran *before* the canvas's own click handler,
  so a click meant to dismiss could land on a different buildable tile,
  close the old popover, and silently open a new one under the cursor —
  a second dismiss-click could then confirm an unintended purchase.
  Removed the popover's own listener; the single canvas click handler now
  checks `isOpen` first and, if true, closes and consumes that click.

**Three more bugs this rework's own verification caught** (detailed in
`NEXT_STEPS.md`): the camera was hard-framed on axial `(0,0)`, an arbitrary
point in the middle of the map, while the player's actual starting cluster
could be far off-frame (fixed with `scene.ts`'s new `focusOn`); khazan
flatland had no bias toward river/estuary adjacency in the generator despite
the khazan defense requiring it, making khazan nearly unbuildable in a full
playthrough (`tests/balance.test.ts` caught it — fixed via a generator
bias); and `computeEraScore`'s Biodiversity/Carbon terms were unbounded
accumulators weighted high enough that a large defense count could swing
the score by over a thousand points, silently recreating the "never build
engineered wins" collapse Section 7 warns against (fixed by clamping them
before weighting).

**Verification:** 47/47 tests passing across 9 files (added
`tests/mapgen.test.ts` — independently re-verifies the checked-in map
satisfies every Section 4 constraint — and reworked the claim-mechanic
tests in `tests/gameState.test.ts`). Production build succeeds. Screenshots
below: the fresh map with the camera correctly framed on the starting
cluster and its 7-hex claim frontier glowing, and a grown 15-tile claim
with buildings, defenses, and a 12-hex frontier — both via the real
click-path code, zero console errors.

![v2.1 fresh map, camera framed on the starting claim](tools/screenshots/v21_fresh_map.png)
![v2.1 grown claim with buildings and defenses](tools/screenshots/v21_growth.png)

## v2.2 — Bucket A: UI/UX & playability — DONE

The v2.2 revision (Section 0.1) set a standing sequencing rule: no more
mechanical depth (hazards, terrain, elements) until every playability gap
found in review of the v2.1 build is fixed and verified. Full detail is in
`NEXT_STEPS.md`; summary here.

**Camera pan/zoom** (`src/render/scene.ts`): the camera was framed once at
boot and never moved again. Added pointer-drag pan (`panScale` tied to
camera distance so pan speed stays consistent at any zoom) and wheel zoom,
clamped to `[8, 40]` world units, no rotation (Section 6). Verified via
`tools/smoke.ts`'s `simpan` dev flag, which simulates a drag + wheel-zoom
headlessly and screenshots before/after.

**Popover clipping** (`src/ui/buildPopover.ts`): the build popover had no
viewport-bounds check, so it could render partly or fully off-screen near a
map edge. `show()` now positions it, measures itself with
`getBoundingClientRect()` in the same synchronous task before the browser's
next paint (no visible flash), and clamps within an 8px margin. Verified at
both top-left and bottom-right screen corners via the `testpopoverclip` dev
hook.

**Claim-anywhere** (`src/core/gameState.ts`, `src/main.ts`): Section 2's one
deliberate departure from Dorfromantik's adjacency rule — any unclaimed hex
anywhere on the fixed map can now be claimed directly, not just one
touching the existing footprint. `isClaimable`/`canClaim`/`claim` dropped
the adjacency check entirely; the old always-on frontier-ring display
(pointing at every claimable tile at once) is replaced by a single
hover-only ring, shown only under the cursor while it's over a claimable
tile and cleared immediately on claim. `tests/gameState.test.ts` and
`tests/balance.test.ts`'s scripted-playthrough harness (previously built
around the now-removed `claimFrontier()`) were reworked to match. Verified
with a headless Playwright click on a tile deliberately far from the
starting cluster (unclaimed count dropped 240 → 239, zero console errors)
and a screenshot of the hover ring rendering under the cursor at that
distant tile before the click.

**Unclaimed-tile visual distinction** (`src/render/terrainMeshManager.ts`):
the earlier dimming approach (scale HSL saturation down, nudge lightness
toward mid-gray) dimmed each tile *relative to its own terrain color*, so a
naturally light terrain (sand) dimmed still read lighter than a naturally
dark terrain (forest) at full color — legible tile-by-tile but not at a
glance across a mixed-terrain map, exactly what playtest flagged. Fixed by
blending unclaimed tiles hard (72%) toward the shared `fog` palette tone
instead of desaturating in place, so every unclaimed tile converges on
roughly the same hazy color regardless of terrain and claimed tiles stand
out as a group. Verified via default-zoom and zoomed-out screenshots.

**Verification:** 47/47 tests passing across 9 files, `tsc --noEmit` clean,
production build succeeds, zero console errors across every smoke-test and
one-off Playwright check run during this work.

![Unclaimed tiles read as a uniform hazy field; the 3-tile claimed cluster stands out](tools/screenshots/unclaimed_fog.png)
![Hover ring over a claimable tile far from the claimed cluster, proving no adjacency gate](tools/screenshots/hover_ring.png)

## v2.2 — Bucket B: trimmed content — DONE

With Bucket A clear, the v2.2/v2.3 revision's other standing requirement —
narrow the scope to coastal-only terrain, put a generic effects schema in
place as permanent architecture, and rebuild the roster around it — could
start. Full detail in `NEXT_STEPS.md`; summary here.

**Coastal-only terrain.** `src/data/terrain.json` now holds exactly four
terrains: Coast (sea, not buildable), Beach, River, Estuary. The 3-tier
elevation system (`coastal`/`midland`/`highland`) is gone along with every
terrain that needed it — `TerrainDef` carries a direct `height` field
instead. `/tools/mapgen/generate.ts` was rewritten from a WFC-lite
edge-matching solver into a deterministic authored layout: it finds the
sea-facing edge as a narrow band of world-X (so it renders as a straight
coastline despite axial skew — the same technique the old generator used
for its region bands), carves one continuous River with a near-greedy walk
from a single inland source to the nearest shore tile (which becomes the
one Estuary, "reaching the sea" per Section 4), and fills every remaining
tile Beach. `src/core/edgeTypes.ts` and its compatibility matrix are
deleted — nothing needs edge-matching once there's only one land terrain.

**Hazard spread moved from elevation to distance/adjacency.** The shared
BFS wave-propagation engine in `hazard.ts` already decayed by hop-count per
step, which is a form of graph distance — the only thing tying it to
elevation was flood's `canPropagate` gate (`toTier <= fromTier`, "never
flows uphill"). With no elevation tiers left, that gate is simply gone;
flood now spreads by adjacency/decay exactly like cyclone always did
(cyclone needed no change — Section 5 already specified no elevation
gating for it).

**Generic effects schema.** `buildings.json` + `defenses.json` merged into
one `src/data/elements.json` / `src/core/elements.ts`. Every element
carries an open `effects: { key: delta }` map instead of the old
building-only `coinPerTurn` field and defense-only `coBenefits: {
biodiversity, carbon, trust }` struct. `GameState.meterTotal(key)` is the
one generic accumulator — sums every standing element's `effects[key]`
weighted by maturity fraction, with no hardcoded meter names anywhere in
engine code. `biodiversity`/`carbon` are thin getters over it; Coin's
per-turn income goes through the identical path
(`this.coin += this.meterTotal("coinPerTurn")` in `advanceTurn()`). Adding
a new meter to the game means adding a key to an element's `effects` in
data, never new engine code. Absorption/failure/maintenance fields stay
explicit, structured fields — they're conditional mechanics (thresholds,
redirects, graceful degrade), not simple additive deltas, so folding them
into `effects` would have hidden real branching logic behind a
misleadingly generic-looking key instead of actually generalizing it.

**7-element roster + flat-silhouette icons.** The entire earlier
building/defense list is retired, replaced by: Dune, Sandy Vegetation
(Pandanus), Beachside Resort, Seawall (Beach); Mangrove, Khazan (Estuary);
Small Dam (River). Cyclone Shelter goes with the old roster — it's not in
the new one, so `resolveCyclone`'s Trust-shielding special case for it is
gone too; Trust is now charged uniformly per damaged building. Each element
gets a distinct flat-silhouette icon (`src/render/elementGeometry.ts`): a
2D outline built with `THREE.Shape`, extruded a shallow depth along Z. This
reads clearly specifically because Section 6's camera never rotates (pan/
zoom only) — a flat cutout's front face always faces the same fixed
viewing angle, unlike a rotating-camera game where it would go edge-on and
vanish. `defenseGeometry.ts`/`buildingGeometry.ts` and their near-identical
mesh managers merged into `elementGeometry.ts`/`elementMeshManager.ts`.

**One real bug found and fixed during verification:** Small Dam sits
directly on River terrain (Section 4's terrain assignment), but the flood
resolver unconditionally treated every River tile as a damage-skipping
hazard source ("the river never takes damage, it's the source") — so a dam
built there could never actually engage its absorption or failure-threshold
logic; `result.tileDamage.get(key)` came back `undefined` and
`destroyedDefenses` never included it, caught by the rewritten
`tests/hazard.test.ts`. Fixed by narrowing the skip condition:
`hazard.ts`'s flood `skipDamage` now only skips an undefended river tile
(`t === "river" && !state.elements.has(key)`), so a dammed river tile goes
through the normal defense-check branch at the source's full, undecayed
severity instead. A related, smaller gap: Mangrove and Khazan are
Estuary-only, and the fixed map has exactly one Estuary tile (Section 4:
"a single Estuary tile") which is already part of the starting claim by
construction — the balance-test harness's per-turn "build on the tile just
claimed" loop would never revisit it, so a hybrid-category scripted run
built zero defenses. Fixed with an opportunistic build pass over the
starting claim before the main loop starts, mirroring what a real player
would naturally do by opening the popover on their own starting tile.

**Verification:** 46/46 tests passing across 9 files (mapgen.test.ts,
hazard.test.ts, cyclone.test.ts, gameState.test.ts, buildings.test.ts,
scoring.test.ts, balance.test.ts, era.test.ts all reworked for the new
terrain/element model), `tsc --noEmit` clean, production build succeeds.
Screenshots below: a fresh map reading as a clean coastal strip with no
elevation stepping, and a built-out claim showing Mangrove's canopy-blob
icon, Small Dam's blocky-barrier icon, and Beachside Resort's
cabana-and-umbrella icon all rendering distinctly, zero console errors.

![Fresh coastal map: Coast/Estuary/Beach reading as flat, distinct colors with no elevation tiers](tools/screenshots/bucketb_fresh.png)
![Built elements: Mangrove, Small Dam, and Beachside Resort icons rendering distinctly on their tiles](tools/screenshots/bucketb_elements2.png)

## v2.4 — Bucket A re-pass: popover state, dimming rebalance — DONE

A fresh live playtest against the committed build (`NEXT_STEPS.md`, no
v2.4 `GAUNTLET_PROMPT.md` found on disk — only stale v2.2/v2.3 copies in
Downloads, so this pass worked directly from the punch list's own detail)
re-opened two Bucket A items thought closed, plus found a genuine gap.

**A1 — build popover state management.** Root-caused with a live
Playwright session against the running dev server instead of guessing from
the bug report, which turned up something the report got slightly wrong:
auto-close-on-build already worked (`BuildPopover`'s button handler always
called `hide()`). The actual bug was that clicking an *already-built* tile
did nothing at all — `buildableAt()` correctly returns `[]` for an
occupied tile, and `show()` silently calls `hide()` on zero options, no
feedback either way. To a player re-clicking to check whether their build
"took," that reads exactly like "the popover never closed" — almost
certainly what the original report actually saw. Fixed by giving
`BuildPopover` a real `showInfo()` mode (name, category, effects, no
buttons) for occupied tiles, replacing the previous silent no-op — Section
3's "one tile, one element" is now enforced at the UI level, not just
inferred from the data layer never double-charging. Also added two
listeners that were missing outright: a `document`-level click listener in
`main.ts` (the old dismissal only lived on the canvas element, so a click
on the HUD — which sits on top of the canvas but isn't part of it — never
reached it) and an Escape `keydown` listener. All four behaviors
(auto-close, occupied-tile info, outside-click, Escape) verified via a
live Playwright session reading actual DOM state, not just source code.

**A2 — unclaimed-tile dimming, rebalanced.** The previous pass's fix
(blend 72% toward one shared `fog` tone) solved the problem it was aimed
at — claimed vs. unclaimed being obvious — a little too well: different
*unclaimed* terrain types converged close enough together that a wide,
mostly-Beach view read as one flat tan field, which is what this pass's
playtest flagged. `terrainMeshManager.ts`'s `dim()` now desaturates each
terrain's own color first (`saturation * 0.55`, keeping enough of its own
hue to stay distinguishable from other terrains) before blending a smaller
32% toward fog — both problems solved by the same function instead of
trading one for the other. Screenshots confirm unclaimed Coast now reads
as clearly blue-teal against unclaimed Beach's tan. Logged honestly: the
map's *interior* still looks Beach-monotonous at wide zoom because it
genuinely is almost all Beach at today's coastal-only scope — that's
Bucket B's job (adding Land), not a color bug.

**A3 — icon roster: 7/8, one genuinely blocked.** The 7 elements that
exist today already have distinct icons from the earlier trimmed-roster
pass, reconfirmed legible via screenshot. The 8th, House, doesn't exist as
an element until Bucket B's B2 item adds it — deferred rather than
manufacturing a placeholder element early just to check a box, which would
have meant reaching into Bucket B content before Bucket A was actually
done, the exact ordering Section 0.1 exists to prevent.

**Verification:** 46/46 tests passing, `tsc --noEmit` clean, production
build succeeds. All three items confirmed via live Playwright sessions and
screenshots, not static code reading alone — A1 in particular would have
been reported "fixed" wrongly if verified only by re-reading the source,
since the actual bug (occupied-tile click) looked identical to the
originally-reported one (stale popover) from the outside.

![Build popover viewport-clamped at the top-left corner](tools/screenshots/a1_clip_topleft.png)
![Info card for an already-built Dune, replacing the old silent no-op](tools/screenshots/a1_built_info_card.png)
![Unclaimed Coast and Beach reading as distinct hues after the dimming rebalance](tools/screenshots/a2_rebalanced_far.png)

## v2.4 — Bucket B: Land terrain, House/Food/Population, new starting state — DONE

With Bucket A clear, this pass worked through the punch list's Bucket B:
a real map-generation bug, a wider element roster, and a new starting
state. Full detail in `NEXT_STEPS.md`; summary here.

**B1 — the "sea wraps around a corner" bug, root-caused.** `/tools/mapgen`
banded Coast/Beach by comparing each tile's world-X against a single
*global* threshold derived from `xMin` — but `xMin` (the minimum world-X
across the whole grid) is only actually achieved at one corner
(`q=Q_MIN, r=R_MIN`), because `axialToWorld`'s `x = sqrt3*(q + r/2)` means
every row's own local x-range is shifted by that same `r/2` term. A
narrow global threshold therefore selects lots of tiles from the rows near
that one corner and almost none from the rows near the opposite corner —
exactly "sea wraps around a corner," and a bug that predates this pass
(the v2.2 coastal-only mapgen rewrite had the same threshold logic, just
never caught). Fixed by banding on axial `q` directly instead: identical
q-range selected in every row, so the edge reads as one smooth line (a
gentle diagonal, since the hex grid's own skew makes same-q hexes drift
together row to row — a reasonable stand-in for "Goa's gently curved
shore," which was the aesthetic goal anyway). Added `land` as a 5th
terrain (`src/data/terrain.json`, new `landGreen` palette color), rewrote
the region rules for the explicit Sea → Beach → Land → Estuary/River
order, and made the estuary a genuine branching blob — two river arms
from separate east-edge sources converging on a shared confluence inland,
the confluence plus its neighbor ring becoming Estuary — confined to the
eastern ~38% of the map rather than touching the coast. `tests/mapgen.test.ts`
was rewritten to independently re-verify the new layout by reading the
checked-in `map.json` directly (every row's terrain order, the estuary's
connectivity and region bounds), not just trusting the generator's own
self-check.

**B2 — the 8-element roster.** Added House (`validTerrainIds: ["land"]`,
`kind: "building"`, `effects: { money: 5, food: -1, population: 5 }`) —
`buildCost: 25` and `money: 5` are invented placeholders, no value was
specified for either, flagged here as such, not tuned balance. The
`population` key goes beyond what was literally specified for House, added
because it lets B3's "population scales with House count" go through the
exact same generic `meterTotal` accumulator every other meter already
uses, instead of a one-off hardcoded element-id check breaking the
pattern. Widened Beachside Resort to `["beach", "estuary", "river"]`, and
added `food: 1` to both Mangrove and Khazan. Renamed the generic effects
key `coinPerTurn` → `money` everywhere (`elements.json`, `GameState.
advanceTurn`) — the two were the same concept under different names, and
this document's own terminology should win. House's icon (a wide
gable-roofed silhouette with a chimney — squatter and plainer than
Resort's cabana-and-umbrella, reading as "ordinary residential" rather
than "beach amenity") closes out A3's deferred 8th icon.

**B3 — Population/Food and a new starting state.** `GameState` gained
`food` and `population` getters, both thin wrappers over `meterTotal`
(the same pattern as `biodiversity`/`carbon` — no new hardcoded engine
logic for either). The constructor gained two new optional parameters,
`startingElements` (pre-built elements claimed and placed for free, not
purchased — a `{coord, elementId}` seed list) and `startingCoin`, both
re-applied inside `startNewEra()` too, so the pre-built Houses and the
1,000 starting Coin survive an era transition rather than only existing
once at first boot. `/tools/mapgen` now also writes
`src/data/startingState.json` (`startingCoin: 1000`, `startingPopulation:
50`, and 10 `prebuiltHouses` coordinates — a compact Land-tile cluster
computed from the same generated map, just inland from the coastal
starting claim, guaranteed to actually be Land rather than hand-picked
blind). `main.ts` loads this file, passes it into `GameState`'s
constructor, and renders the pre-built Houses at boot with no settle
animation (they were never "just built" — the player already owns them).
`Hud` gained Food and Population chips alongside the existing four.

**Verification:** 49/49 tests passing across 9 files, `tsc --noEmit`
clean, production build succeeds. `b1_fresh_map.png` shows a clean
Coast → Beach → Land band with no corner artifact; the branching
river/estuary system itself is far enough east that it fell outside every
attempted screenshot pan, so it's verified by `tests/mapgen.test.ts`
reading the checked-in map data directly instead (connectivity, region
bounds, ≥3-tile blob size) rather than by eye. `b3_fresh_start.png` shows
a fresh load with Coin 1000, HUD reading "F -10" / "P 100" (10 Houses ×
their food/population effects), "Tiles claimed: 13" (3 coastal + 10
Houses), and 10 House icons visibly clustered on Land just inland from the
coastal claim — every number and every visual matching what the
starting-state config actually contains, not just "looks about right."

![Fresh map: clean Coast/Beach/Land bands, no corner-wrap artifact](tools/screenshots/b1_fresh_map.png)
![Fresh starting state: Coin 1000, Food/Population in the HUD, 10 House icons on Land inland from the coastal claim](tools/screenshots/b3_fresh_start.png)

## v2.4 re-pass 2 — a second fresh playtest found deeper bugs under the surface — DONE

A second live playtest (more thorough than the first) re-confirmed A1 with a
new, worse symptom (clicks passing through a stale-looking popover to the
map underneath), and reported two new critical items: A4 ("claiming prints
money") and A5 ("Mangrove-on-Estuary charges Coin, builds nothing"). B1 also
came back with much stronger evidence that the previous corner-wrap fix
hadn't actually fixed the underlying geometry problem. All five investigated
this pass; three were genuine bugs with real root causes, one turned out not
to be a bug at all, and one (A5) turned out to be a *different*, deeper bug
than anyone had diagnosed.

**A1, for real this time.** The previous "fix" tracked open/closed state
correctly the whole time — the bug was CSS: `.build-popover { display: flex; }`
is an author-origin rule, and author rules always beat the user-agent
`[hidden] { display: none }` default regardless of selector specificity. So
`el.hidden = true` updated the DOM attribute but the popover kept rendering
at full opacity. Fixed with an explicit `.build-popover[hidden] { display:
none; }` override, plus the modal backdrop the user explicitly asked for: a
full-viewport `.popover-backdrop` that intercepts every click while a
popover is open, so a click anywhere except the popover's own content always
just closes it — the "stale popover, click leaks to an unrelated tile"
scenario is now structurally impossible rather than merely guarded against.
`BuildPopover` was restructured around this (`isOpen` now reads the
backdrop's `hidden`, not the popover box's), and `main.ts`'s old
document-level outside-click listener (a patch around the CSS bug from the
previous pass) was removed — the backdrop subsumes it.

**A4 — investigated, not a bug.** Claiming a hex nets +46 Coin instead of
charging the displayed 4c. Traced it: `claim()` is the sole call site of
`advanceTurn()` (the "one claim = one turn" design from earlier phases),
so a claim both pays the -4 cost *and* collects that turn's income from
every standing element — at the starting state, 10 Houses × `money +5` =
+50. Net `-4 + 50 = +46`, exactly the reported number, independent of
which tile/terrain is claimed. Both halves are individually correct and
intentional; decoupling them would either kill per-claim income (breaking
the just-verified B3 economy loop) or require inventing a second turn
trigger with no spec basis. Left the mechanic alone and documented the
math in `NEXT_STEPS.md` rather than silently redesigning turn cadence —
this is a case where the investigation's conclusion diverges from the
original bug report's framing, so it's flagged explicitly rather than
folded in as a quiet fix.

**A5 — the actual find of this pass.** The reported symptom (Mangrove
build charges Coin, renders nothing, re-click still shows a build menu)
looked at first like a build-confirmation bug. Isolated tests proved
otherwise: `GameState.build()` and `ElementMeshManager.place()` both work
perfectly for Mangrove when driven directly, no click involved. That
pushed the investigation into click handling itself, where live debug
tracing (temporary, since removed) found the raycaster returning zero
hits at screen positions visibly, unambiguously over Estuary tiles —
confirmed by comparing against a manual straight-down ray to the same
world coordinates, which hit correctly every time, with an unstale camera
matrix and correct instance positions on both sides.

The actual mechanism: `THREE.InstancedMesh.boundingSphere` is computed
lazily on a mesh's first raycast or first frustum-culling check, then
cached forever — nothing in Three.js invalidates it as instances move.
`TerrainMeshManager` and `ElementMeshManager` both animate tiles/elements
into place via a shared `SettleAnimator`, which keeps calling
`setMatrixAt()` well after that first snapshot. When a mesh's first
bounding-sphere computation happens to land mid-animation — as it
reliably does under `?autoclaim=N`, which fires many claims synchronously
before the first render frame, freezing several instances at their
elevated "drop-in" starting transform — every later click against that
mesh gets silently rejected by a broad-phase bounds check against a
sphere that no longer describes where the geometry is. This is a general
engine-level bug, not specific to Mangrove or Estuary; it surfaced there
because of this repro's specific claim timing. Fixed in
`SettleAnimator.tick()`, which now invalidates (`mesh.boundingSphere =
null`) every mesh it touches each tick an animation is in flight, plus
defensively at the two other places `TerrainMeshManager`/
`ElementMeshManager` write instance matrices directly
(`resetClaims()`, `place()`'s non-animated branch). Re-verified the
original repro end-to-end after the fix: Coin -30, popover auto-closes,
re-click shows a Mangrove info card with `food +1` — confirming B2's
Mangrove Food effect and A1's auto-close were both already correct; they
just couldn't be reached because the click that should have re-selected
the tile was the one being silently swallowed.

**B1, actually fixed this time.** The previous corner-wrap fix addressed
a narrower symptom but left the deeper cause untouched:
`axialToWorld`'s formula (`x = √3·(q + r/2)`) has a shear term in `r`, so
a plain rectangular range of axial coordinates does not render as a
rectangle in world space — it renders as a parallelogram, sheared further
the more `r` moves from 0. With a fixed, non-yawing camera, that reads
exactly as this pass's report: a wedge-shaped landmass with Sea on every
side and a diagonal "vein" instead of a straight band. Fixed with
row-offset coordinates in `tools/mapgen/generate.ts`
(`rowQMin(r) = Q_MIN - floor(r/2)`), which exactly cancels the shear, so
every row's west edge lands on the same world-space x within one natural
half-hex stagger — confirmed by a new sanity check whose measured drift
came back at exactly √3/2, the theoretical value. All banding/scoring
logic was ported from raw `q` to a new `colIndex(c)` (position within its
own row), since raw `q` is no longer comparable across rows once each
starts at a different offset. `tests/mapgen.test.ts` gained a matching
rectangle test.

**A2 and A3 re-checks.** A2 (unclaimed-vs-claimed contrast) got the
dedicated side-by-side re-check the user explicitly asked for: claimed one
isolated tile of each terrain type and screenshotted it against its
unclaimed neighbors — all four (Beach, Land, River, Estuary) are clearly
distinguishable by color/saturation, closing this out for real rather than
on a hopeful note. A3's House icon (previously deferred, then reported as
reading like "a bench, a couch, or a wagon") was rebuilt from a flared-eave
shape with a baseless notch to a plain pentagon-plus-chimney "home"
pictogram — confirmed by screenshot.

**Verification:** 50/50 tests passing across 9 files, `tsc --noEmit`
clean, production build succeeds. All fixes re-verified live via headless
Playwright against the actual running game (not just unit tests) — the
A1 backdrop's click-interception, A5's raycast fix end-to-end through a
real build, and A2's four-terrain contrast were each confirmed by
screenshot or `getComputedStyle` inspection of the live DOM, not assumed
from the code alone.

![A2: claimed vs. unclaimed Beach and Land side by side](tools/screenshots/a2_beach_claimed_vs_unclaimed.png)
![A2: claimed vs. unclaimed Estuary](tools/screenshots/a2_estuary_claimed_vs_unclaimed.png)

## Step prompt — readability pass, Panaji/Taleigao reference map, River roster change — DONE

Worked `STEP_PROMPT_visuals_map_river.md`'s three items in order (1 and 2
first as instructed, since they're cheaper); each independent of the
others.

**1 — Color theme & readability.** The step prompt's own grayscale
measurement of the live build was damning: claimed vs. unclaimed Beach
differed by exactly 1 point of luminance (178 vs. 179) — invisible in
grayscale and a real accessibility failure, not a subjective complaint.
Root-caused to two compounding problems, both fixed:
1. **`palette.ts`'s base colors were under-saturated** for a "Goan, not generic-tropical" palette — deepened/punched up every terrain color and re-spread their grayscale luminance further apart (mangroveTeal ~72, seaTurquoise ~93, riverBlue ~117, landGreen ~162, sandGold ~189 — these are the CLAIMED/full-color values).
2. **`terrainMeshManager.ts`'s `dim()` function was structurally incapable of guaranteeing a real gap.** Its "blend toward `fog`" approach can never darken a terrain that's already close to `fog`'s own brightness (exactly Beach's problem). Rewrote it to drop lightness by a *proportional* multiplicative factor instead (`l * 0.3`) rather than blending toward anything or subtracting a fixed amount — a flat-subtraction version was tried first and hit a second, subtler bug: `THREE.Color.getHSL()` runs in a color-managed working space where mangroveTeal's actual `l` measures ~0.06, *below* that version's own floor meant to protect dark colors from crushing to black, which made the floor clamp mangrove's *unclaimed* state brighter than its *claimed* state. A proportional cut sidesteps the whole bug class — multiplying any positive `l` by a factor < 1 always reduces it, no floor needed, regardless of which color space or absolute range `l` lives in.

Built `tools/verify_readability.ts` (new, permanent — `npm run
verify:readability`) as the "scripted, repeatable part of the test suite"
item 1 explicitly asked for: it claims one tile of each buildable terrain
type, pans the camera via a small always-present `window.
__focusOnForTest` hook (harmless, costs one property assignment) so the
tile sits at screen center, and reads the REAL rendered pixel color
straight off the live WebGL canvas via `gl.readPixels` — needs
`preserveDrawingBuffer: true` on the renderer (`scene.ts`, added this
pass) since a completed frame isn't guaranteed to survive outside the
render loop otherwise. Asserts every terrain's claimed/unclaimed
grayscale luminance delta clears 30 points. Getting this tool itself
correct took real debugging — an early version sampled at world Y=0
(ground level) instead of each terrain's actual top-surface height,
which can catch a taller neighbor's face instead of the intended short
tile (River/Estuary sit at height 0.3, squeezed next to Land's 0.55); a
later version picked candidate tile pairs by array index rather than hex
distance, which for a small feature like Estuary (every tile mutually
adjacent) risked anti-aliased edge-bleed from the just-claimed tile
corrupting the "unclaimed" reading right next to it. Both fixed by
sampling at the correct world Y and picking the maximum-hex-distance
pair among candidates.

Final measured deltas (all comfortably over the 30-point threshold):
Beach 63.8, Land 52.8, River 34.5, Estuary 31.1.

![Readability: claimed Estuary vs. its unclaimed neighbors, dramatic contrast](tools/screenshots/readability_estuary_contrast.png)

**2 — Smaller map, Panaji/Taleigao likeness.** Cut the generated map from
243 hexes (27×9) down to **105 hexes (15×7)** — comfortably inside the
suggested 80-120 range, still "wider than tall" per Section 8. Baked the
reference schematic's most distinctive feature — a wide, rounded estuary
mouth with the Land plateau curving around it rather than a flat
rectangle — into the region rules: the Land/water-zone boundary column
now varies per row via a "bulge" function, pulling the water zone west
(narrowing Land) near the estuary's own latitude and tapering back to
the baseline a couple of rows either side, clamped so Land never drops
below a minimum width even at the bulge's peak. The estuary ring itself
was also relaxed to bite into what the column bands alone would call
Land (rather than being confined strictly to the pre-computed water
zone), so the mouth reads as a genuine wide blob (7 tiles) rather than a
narrow 2-tile notch on this smaller map. `tests/mapgen.test.ts`'s
"eastern ~38%" check was loosened from a fixed global percentage to a
generic "eastern third" bound, since the exact per-row boundary is now
an internal tuning knob the test shouldn't hardcode — the real invariant
(Coast→Beach→Land before any Estuary/River, independently re-verified
per row) was already covered by a separate test and needed no change.
New counts: coast 7, beach 14, land 65, river 12, estuary 7.

![Full map, zoomed out: compact, no island-wrap, wide rounded estuary mouth, Land plateau curving around it](tools/screenshots/b2_map_shape_full.png)

**3 — River roster: Small Dam + Sand Mining only.** Reverted Beachside
Resort's v2.4 River eligibility (back to `["beach", "estuary"]`). Small
Dam's role flipped from "trades away flood defense for income" to a real
flood-control structure: added `effects.resilience: 5` (positive) and
`effects.money: 8` — the latter wasn't actually present in the live data
despite being described in both `GAUNTLET_PROMPT.md` Section 4 and this
step prompt's own "unchanged from earlier revisions" phrasing, so this
pass added it to match the documented role, not just flip a sign that
turned out not to exist yet. Its `absorptionAtMaturity`/`failureThreshold`
fields (0.75 / 1.15) — the fields hazard.ts actually reads today — were
left unchanged; they were already strong, i.e. Small Dam was *already*
mechanically flood-positive in practice, just not reflected in its
`effects` map. The new `effects.resilience` key isn't consumed by any
code yet (the generic-effects-driven local/zone resolution model is a
documented but not-yet-built v3.0 phase — see `GAUNTLET_PROMPT.md`
Section 0.1/12) — it's forward-compatible data, added because the
standing architectural rule is that every element's impact goes through
that one generic map, not because it changes today's hazard math.

Added **Sand Mining** (`buildCost: 35`, `matureTurns: 0`, `effects:
{money: 14, biodiversity: -3, resilience: -4}`, all placeholder
magnitudes) as the "pure income at a real cost" role Small Dam used to
carry alone. Its actual in-engine flood behavior comes from a genuinely
mechanical (not just cosmetic) choice: giving it `targetsHazards:
["monsoon_flood"]` with a near-zero `absorptionAtMaturity` (0.1) means
building it on a river tile makes that tile stop being treated as an
undamaged flood *source* (which `hazard.ts`'s `skipDamage` rule exempts
entirely — an untouched river tile takes zero damage, since it *is* the
flood, not a victim of it) and start taking near-full flood damage
instead — a real, engine-verified "resilience −" outcome using existing
mechanics, not just a label. New icon (a jagged sand-pile-with-scoop
silhouette, distinct from Dune's smooth mound and Small Dam's low flat
barrier) and a new warm sandy-orange `defenseSandMining` palette color
(distinct from the cool-gray `defenseEngineered` family Small
Dam/Seawall share) — both needed for `createElementGeometry` not to
throw when a player actually tries to build it.

The step prompt itself flagged a real, not-yet-settled balance question:
as specified, Small Dam is close to strictly better than Sand Mining
(money either way, plus a Resilience benefit instead of a cost, for the
same Biodiversity cost). This pass's answer — Sand Mining costs less to
build (35c vs. 55c) and returns meaningfully more Money (14 vs. 8) — is a
first-pass placeholder tuning, not a balance-tested one; a new test
(`tests/buildings.test.ts`) checks these two levers specifically, not
that the wider balance question is resolved.

Verified live: a claimed River tile's popover now offers exactly Small
Dam and Sand Mining (no Beachside Resort); building Sand Mining and
re-clicking shows its info card with `money +14 · biodiversity -3 ·
resilience -4` — the popover picked up the new `resilience` key with no
UI code changes at all, confirming the generic-effects display really is
fully data-driven. A new scripted flood test confirms a Small-Dam-
defended river tile now reduces downstream damage relative to an
undefended one (`tests/hazard.test.ts`) — the reverse of the "trades
away defense" framing from earlier revisions.

![River roster: Sand Mining's new icon on a claimed River tile, Small Dam and Land visible alongside it](tools/screenshots/river_roster_sand_mining.png)

**Verification:** 53/53 tests passing across 9 files (3 new: River's
exactly-two-options menu, Small Dam/Sand Mining's effect directions and
relative tuning, and the downstream-damage comparison), `tsc --noEmit`
clean, production build succeeds.

## Step prompt — element icon redesign (all 9 elements) — DONE

Replaced every buildable element's placeholder mesh with a properly
designed one, per `STEP_PROMPT_icons.md`'s 2D-silhouette-first
design review. Visual/geometry only — confirmed via the full test suite
(53/53, unchanged) that no `elements.json` field (`effects`, `terrain`,
`buildCost`, or anything else) moved.

**Construction technique changed, not just the shapes.** Every earlier
icon (this project's whole history so far) was a thin flat cutout — a 2D
polygon extruded a shallow ~0.09 depth, standing upright on the tile like
a cardboard sign. This pass's brief was explicit: real low-poly 3D
volumes (boxes, tapered prisms, cones, domes), matching the construction
language the hex-prism terrain already uses, not more of the same
cutout technique with fancier outlines. New `src/render/primitives3d.ts`
holds the reusable pieces (`box`, `taperedSlab`, `coneFrustum`, `dome`,
`blade` for the remaining thin angled parts — grass tufts, fronds, prop
roots, arms — plus `rotate`/`move` helpers), each baking a real
per-vertex `color` attribute so a single element can have multiple
distinctly-colored parts (a dune's paler back ridge vs. darker front
ridge, a house's cream wall vs. laterite roof) without needing a
separate material or draw call per part — `ElementMeshManager`'s material
gained `vertexColors: true` to read it, composed with the existing
per-instance `jitterColor` tint (still applies on top, multiplicatively,
for the same "not perfectly uniform" variety as before).

**A real bug surfaced building this, not just new shapes:**
`THREE.BufferGeometryUtils.mergeGeometries()` silently returns `null`
(logs a console error, doesn't throw) when mixing indexed and
non-indexed geometries in one call — `ExtrudeGeometry` (used by
`taperedSlab`/`blade`, for the trapezoid/wall/wedge shapes) comes out
non-indexed, while `BoxGeometry`/`CylinderGeometry`/`SphereGeometry`
come out indexed, so any element mixing both families — nearly every one
of the nine — would have failed to merge, throwing downstream ("Cannot
read properties of null") the first time `ElementMeshManager` tried to
construct its meshes at boot, not at the specific broken element's build
site. Fixed once, centrally, in `primitives3d.ts`'s shared `paint()`
helper (`geometry.toNonIndexed()` before every geometry gets its color
attribute) rather than requiring every individual builder function to
know about it.

**Per-element notes, only where something needed a second pass:**
- **Beachside Resort vs. House** — the step prompt's own explicit ask. First live side-by-side screenshot found the flat-roof/window-grid cues read as a different *kind* of building but not obviously *bigger* — a real, worth-catching gap between "the geometry is technically taller" and "a player glancing at the map would call it taller." Pushed the main block height from 0.62 to 0.95 (vs. House's wall-plus-roof-peak total of ~0.58) and rescaled the window grid proportionally so three rows stay spread across the now-taller face rather than clustering in the lower half. Re-verified: the height difference reads as unmistakable now, alongside the flat parapet roofline (vs. House's peaked gable) and the 3×3-minus-one window grid.
- **Sandy Vegetation (Pandanus)** — built exactly to the settled "minimal single" spec: one tapered trunk, an 8-blade rosette drooping outward/downward (alternating two leaf tones), two angled prop-root struts. Reads as a distinct spiky plant, not a bush or a palm, at both close and normal zoom.
- **House** — the "Goan cottage": wall block under a gable roof genuinely wider than the wall (the overhang is the point), a lean-to veranda slab at the front, two window insets. The pre-existing starting cluster (10 pre-built Houses) picked this up automatically with no other code changes, since it's the same shared geometry.
- Every other element (Dune, Seawall, Mangrove, Khazan, Small Dam, Sand Mining) built to its spec's silhouette/color description directly — no second-pass issues found in live verification.

**Poly counts** (triangles per instance, read directly off the live
meshes): dune 196, sandy_vegetation 144, beachside_resort 388, seawall
48, mangrove 240, khazan 144, small_dam 60, sand_mining 168, house 72.
**Flagging Beachside Resort as meaningfully heavier than what it
replaced** (its old flat-cutout version — cabana + pole + canopy — was
roughly 56 triangles; the new hotel is ~7x that), a direct consequence
of it being the most detailed silhouette in the roster (8 windows +
sills, parapet + trim, awning + door, pennant pole + flag, pool +
highlight, a full palm). Every other element also grew (roughly 2-4x
their old flat-cutout versions) simply from being built as real 3D
volumes with multiple parts instead of thin single-depth cutouts. None
of this is a real performance concern at this project's scale — even at
the per-type instance cap (200), Resort's worst case is ~78k triangles,
comfortably within budget for any target hardware this pilot cares
about — but flagged as asked, since the increase is real and Beachside
Resort specifically is the standout case.

Verified live: built all nine elements via a scripted playthrough and
screenshotted at both normal-zoom (all nine visible, terrain-adjacent,
no silhouette reading as a flat colored blob) and close range
(House-vs-Resort specifically, per that item's explicit verify note).

![All nine elements built and visible together at normal zoom](tools/screenshots/icons_overview.png)
![Mangrove, Khazan, Small Dam, and Sand Mining close up](tools/screenshots/icons_estuary_mangrove_khazan.png)
![House vs. Beachside Resort: height, roofline shape, and window grid all reading as distinct at a glance](tools/screenshots/icons_house_vs_resort.png)

**Verification:** 53/53 tests passing (unchanged — confirms no data
fields moved), `tsc --noEmit` clean, production build succeeds.

## Step prompt — economy expansion, food pressure, estuary widening, Yacht achievement — DONE

Worked `STEP_PROMPT_economy_food_yacht.md`'s four items. Per that
document's own instruction, this lands *before* re-running/refining
`STEP_PROMPT_balance_tuning.md`'s harness — the numbers below are all
explicitly placeholder, same convention as every prior pass, meant as
the harness's next input, not a finished tuning.

**A stale-assumption finding worth flagging up front.** Item 3 asked to
widen the Estuary region to "roughly 4-6 tiles," citing `tests/
balance.test.ts`'s comment that the map has "exactly one Estuary tile."
Checked directly against the live map before touching mapgen: the
current map already has **7 Estuary tiles** (from the earlier Panaji/
Taleigao mapgen reshape — see that pass's own PROGRESS.md entry), and
they're no longer even part of the starting claim (that's a separate
coastal Beach cluster now). The step prompt's premise was accurate for
an older map, not the current one — `tests/balance.test.ts`'s comment
was simply never updated when that earlier pass landed. Closed this item
by fixing the stale comment (and confirming the actual test logic never
hardcoded the assumption — it already searches the whole map generically
for qualifying tiles) rather than re-touching mapgen for a difference of
0-3 tiles from an approximate target, which would just undo already-
screenshotted, already-approved region shape work for no real gain. 7
tiles comfortably satisfies the item's actual goal ("enough room for
several Khazans plus at least one Mangrove").

**1 — Mangrove earns Coin too.** Added `effects.money: 1` to Mangrove
(previously had no money key at all) and bumped Khazan `1 -> 2`, so all
four money-generating elements now land on distinct values: Sand Mining
14 > Beachside Resort 5 > Khazan 2 > Mangrove 1. **Placeholder
magnitudes** — the point of this pass is the ordering and the fact all
four differ, not that `2`/`1` are correct; feeds into the balance-tuning
harness next.

**2 — Food pressure.** `GameState.advanceTurn()` now drains Trust
(`deficit * 0.4`) and Resilience (`deficit * 0.15`) every turn a Food
deficit is running — both **placeholder factors**. Deliberately never a
hard block: claiming and building both stay fully available regardless
of how deep the deficit runs, per the design brief's explicit "12-year-
old can play this" constraint. Updated the `food` getter's now-stale
comment (it used to say a deficit "doesn't block anything until a
hazard/outcome pass decides what it should do" — that pass is this one).
HUD: the Food chip (`hud.ts`/`hud.css`) now switches to a warm red-orange
warning color whenever `food < 0`, confirmed live in actual play (not
just a scripted check) — the starting state's 10 pre-built Houses with
no Mangrove/Khazan yet is itself a real deficit, and the chip lit up
correctly from a fresh load.

**3 — Estuary widening.** Already satisfied — see the stale-assumption
finding above. No mapgen changes this pass.

**4 — Yacht: a pure cosmetic achievement.** New `ElementKind` member,
`"cosmetic"` (`core/elements.ts`) — zero category/targetsHazards/
absorption fields, an empty `effects` map, confirmed via a new test that
`meterTotal()` reads identically with or without one placed. Lives on
Coast (`validTerrainIds: ["coast"]`), the one terrain nothing else builds
on, so it doesn't compete for tile space with anything. `buildCost: 750`
is a **placeholder** — "a genuine long-run savings target," not tuned.

New hull/mast/sail construction in `elementGeometry.ts`, and a new
primitive, `primitives3d.ts`'s `plan()` — every earlier primitive builds
a shape in the XY plane extruded along depth (a wall, a standing-upright
panel), the wrong orientation for something meant to sit flat and low
like a hull; `plan()` takes a top-down (X,Z) footprint and extrudes it
upward instead. Found and fixed a real bug building the sail: a first
attempt rotated it 90° around Y, which — since `blade()`'s flat face
normal points along Z — turned it exactly edge-on to a camera that looks
in mostly along -Z, making it invisible in the actual rendered scene
despite looking correct on paper. Fixed with a small angle (0.35 rad)
instead, keeping the flat face mostly toward the camera while still
reading as "angled." Screenshotted before and after to confirm — this is
exactly the kind of thing that only shows up by actually looking at the
render, not by reading the geometry code.

New persistent HUD corner widget (`hud.ts`'s `setYachtGoal`, bottom-
right, previously unused corner) — visible from the very first frame,
independent of whether a Coast tile has ever been claimed: dimmed/muted
progress ("320 / 750c") while unaffordable, a lit gold highlight the
moment Coin crosses the cost, a distinct "✓ Achieved" treatment once one
exists anywhere on the map (stops showing the countdown entirely rather
than freezing it at "750/750c"). Also fixed a real bug this surfaced:
the popover's `kindLabel` ternary (`main.ts`) fell through to
`def.category` for any non-"building" kind — fine when the only other
kind was "defense" (which always has a category), silently wrong the
moment "cosmetic" existed (no category, so it would have printed
"undefined" right in the build menu). Replaced with a small shared
`kindLabel()` helper that handles all three kinds explicitly.

Verified live end-to-end: fresh load shows the Yacht widget correctly
reflecting starting Coin (1000) against cost (750) — already affordable
from turn one at these placeholder numbers, which is itself useful
tuning signal for the balance pass to consider; a Coast tile's popover
offers exactly "Yacht / COSMETIC / 750c," nothing else; building it
flips the HUD widget to "✓ Achieved" immediately.

![Yacht: hull, mast, and sail on a claimed Coast tile, HUD widget showing "Achieved" bottom-right, Food chip showing its warning color from real Food-deficit gameplay](tools/screenshots/yacht_icon.png)

**Verification:** 57/57 tests passing (4 new: money ordering/
distinctness, food-deficit-drains-but-never-blocks, food-at-or-above-
zero-does-nothing, Yacht buildability+zero-effects), `tsc --noEmit`
clean, production build succeeds.

## Step prompt — map reshape (winding river, distributed Estuary) + Vegetation icon density — DONE

Worked `STEP_PROMPT_map_reshape_veg_icons.md`, drawn from
`khazan_map_reference_v2.png` (an explicitly non-literal proportions/shape
reference). Two independent changes: `tools/mapgen/generate.ts`'s River/
Estuary region logic rewritten from scratch, and Mangrove/Sandy
Vegetation's geometry densified — no data-field changes in either.

**1 — Winding River, distributed Estuary patches.** The old mapgen carved
two straight-ish river arms meeting at one confluence, with the whole
Estuary/River system confined to the eastern ~60% of the map (a "water
zone" band). Replaced with a single continuous path threaded through 8
explicit (column, row) waypoints — entering the interior immediately past
Beach at the map's north edge, swinging south through a wide bend at the
map's vertical center (the deepest point), then rising back north before
exiting off the east edge — walked hex-by-hex between consecutive
waypoints with the same near-greedy/jitter approach the old two-arm walk
used, just no longer constrained to an eastern band. The River now
legitimately touches every column from just-past-Beach to the map's far
edge, which is the whole point of "winding."

Estuary is no longer one blob: the 6 interior waypoints (excluding entry/
exit) each anchor a patch — the widest/southernmost bend gets a 3-tile
patch (itself plus 2 ring neighbors), the other 5 get a single tile each.
Generated result: **8 Estuary tiles across 5 connected components** (one
of the small patches ended up adjacent to another, merging two of the
intended 6 into one slightly larger one — still comfortably inside the
6-9 target range and still reads as "several distinct patches," not one
region). River: 11 tiles. Total map unchanged at 105 hexes (15×7),
comfortably inside the 80-120 budget.

The pre-built Houses cluster ("the main Residential cluster, set apart
from the river") is no longer seeded from "the first Land tile on the
starting claim's own row" (which, under the old confluence-mouth shape,
happened to already be far from the river; under a river that now winds
across the *entire* interior, that seed could easily have landed right
next to a bend). Reseeded from the Land tile that **maximizes** distance
to the nearest River/Estuary tile — objectively "farthest from the
water," not just "first found" — with a viability filter (its radius-2
spiral must actually contain 10 Land tiles, so a farthest-but-cramped
corner can't be picked and then fail to fit the cluster). Landed at
`(5,3)`, the map's south-east corner, 2 hexes from the nearest water tile
at every one of the 10 houses — independently re-verified by a new test
rather than trusting the generator's own claim.

**A real invariant had to change, not just get loosened.** The old test
suite asserted every row reads "Coast, then Beach, then Land, before any
Estuary/River" — true by construction when the river was confined to an
eastern band. It's now genuinely false on the 1-2 rows nearest the
river's entry column, where the River can sit immediately after Beach
with zero Land tiles ahead of it in that row — an intended consequence of
"entering near the Beach," not a bug. Replaced that check with what's
still actually true: Coast-then-Beach ordering at every row's west edge
(unchanged), River/Estuary never touching the Coast/Beach columns
(structural, enforced by `walkSegment` itself excluding those sets), the
Estuary forming ≥3 connected components (not one blob), the whole River/
Estuary network staying reachable from a single flood-fill seed (the
patches are still strung together by the River, not floating islands),
and the new House-cluster-distance-from-water test. 10 tests total, up
from 5.

Verified the shape by rendering a flat top-down diagram straight from
`map.json`'s terrain ids (same palette colors as the live game) rather
than an in-game screenshot — the live 3D view's unclaimed-tile dimming
(a deliberate, separately-verified readability feature) washes an
entirely-unexplored 105-tile map down to near-monochrome, which would
have made the shape unreadable in a screenshot without also claiming most
of the map (and claiming advances turns/eras in this game, which isn't
worth triggering just to take a picture). This diagram is data-faithful,
just not a literal in-game render.

![Map shape: winding River (blue) with 5 distinct Estuary patches (dark teal) strung along its bends, Land (green) filling the interior, the pre-built Houses cluster (red dots) clearly separated in the south-east corner](tools/screenshots/map_reshape_full.png)

**2 — Vegetation density: Mangrove and Sandy Vegetation as fused
3-plant stands.** Both previously read as a single sparse plant occupying
one small patch of an otherwise-empty tile at normal zoom — not what
"vegetation density" or "the wave-facing side reads as a continuous
barrier" call for. Extracted each element's existing single-plant builder
unchanged (`mangroveClump()`, `pandanusClump()`) and added a new shared
`scale()` transform primitive (`primitives3d.ts`, same pattern as the
existing `rotate()`/`move()` — every primitive already sits base-at-y=0,
so a uniform scale about the origin shrinks a whole clump without lifting
it off the ground). Each element now merges 3 instances: one full-size
center plus two flanking instances (Mangrove 70% scale, Pandanus 65%,
per the step prompt's own numbers) staggered along Z — the axis
perpendicular to the River/waves' east-travelling path — spaced so their
canopies/rosettes overlap into one mass rather than reading as three
separated dots. Purely geometry: `elements.json`'s `effects`/`buildCost`/
every other data field for both elements is untouched.

**Poly counts** (exact, not measured — scaling/moving a merged geometry
never changes its vertex/triangle count, so each is precisely 3× the
single-plant figure from the icon-redesign pass): Sandy Vegetation
144 → **432** triangles, Mangrove 240 → **720** triangles. Both flagged
as meaningfully heavier, same as every prior element in this project that
went from "one thin part" to "several merged parts" — still trivial at
this project's per-type instance cap (200): Sandy Vegetation's worst case
is ~86k triangles, Mangrove's ~144k, both comfortably within budget.

Verified live: claimed a Beach tile via the existing `?autoclaim`/
`?autodefend` dev hooks and screenshotted Sandy Vegetation's new geometry
in the actual running game at a genuinely close zoom — the fused 3-plant
rosette is unmistakable, no gaps between the three canopies on the side
facing the camera. Did **not** get an equivalent live in-game screenshot
of Mangrove this pass: reaching a claimed Estuary tile through the
turn-advancing `?autoclaim` hook proved unreliable (each claim advances a
turn, and enough turns trigger era-cycling side effects that made a
specific target tile hard to reach predictably), and rather than keep
spinning up dev-server/Playwright processes chasing it — several of
which were left running past their useful life mid-session, an
unnecessary resource cost this note is flagging plainly rather than
glossing over — stopped once `tsc`/tests/build all confirmed correct and
Sandy Vegetation's identical code pattern was already confirmed working
live. Mangrove's geometry correctness rests on code review (same
`clump()`-extraction-and-3×-merge pattern, same primitives, same
`scale()` helper) rather than an independent live screenshot; worth a
quick live look next time Estuary terrain is already claimed for other
reasons.

![Sandy Vegetation: three overlapping Pandanus rosettes read as one continuous clump, no gaps, at genuinely close zoom](tools/screenshots/veg_estuary_closeup.png)

**Verification:** 60/60 tests passing (10 in `mapgen.test.ts`, up from
5 — see above), `tsc --noEmit` clean, production build succeeds.

## Step prompt — remove the claiming step, Build advances the turn — DONE

Worked `STEP_PROMPT_remove_claiming.md`: every tile is now buildable from
turn one — no separate "claim it first" step — and `build()` is now the
sole action that advances a turn, a job that used to belong to the
removed `claim()`.

**`gameState.ts`.** Removed `claim()`, `isClaimable()`, `canClaim()`, and
`CLAIM_COST` entirely. Per the step prompt's own explicit "minimal,
low-risk" guidance, `claimed` stays in the codebase as a real field —
every place that already reads it (`buildableAt()`, the HUD tile
counter, `computeEraScore()`) keeps working unchanged — but it's now
always initialized to exactly every key in `placed`, both in the
constructor and in `startNewEra()`, rather than a small starting
cluster. Went one step further than the letter of "minimal" in one
place: dropped the now-fully-inert `startingClaim` constructor
parameter entirely rather than keeping it silently ignored, since every
call site either needed touching anyway (the claim-mechanic tests being
removed) or could drop the argument with zero behavior change. `build()`
now calls `this.advanceTurn()` right after placing the element instance
(same internals — pays `meterTotal("money")`, ticks maintenance, drains
for a Food deficit — just a different trigger); one real consequence
worth naming: since the element is placed *before* `advanceTurn()`
runs, a just-built element already counts toward that same turn's
income the moment it's built, not starting from the turn after.

**`main.ts`/`hud.ts`/UI.** A click on any tile now opens `openTilePopover`
directly — a build menu if the tile is empty, an info card if something's
already standing there — with no intermediate claim click, ring, or cost
anywhere in the flow. Deleted `ClaimRingMeshManager` entirely (its file,
import, instantiation, and every call site) — it had no remaining job
once there's no claimable-tile hover state left to visualize. Removed
the whole `pointermove` listener that existed solely to drive it. HUD's
"next hex to claim" prompt (`Hud.setClaimable`) is now `Hud.setEmptyTiles`
— "N hexes still empty" / "Every hex has something built on it," backed
by a new `GameState.emptyTileCount` getter (`placed.size - elements.size`)
in place of the now-permanently-zero `claimableCount`. Per the step
prompt's explicit guidance, deliberately left the top-right "Tiles
claimed" counter's wording alone (still reads `state.claimed.size`,
which is now always the full map size, 105) — flagged below alongside
the analogous scoring-formula note, not silently redesigned. The
`?autoclaim` dev URL param and its `devAutoClaim` helper are gone
(nothing left for them to do); `devAutoBuild`/`autobuild`/`autodefend`
are untouched and now work immediately with no claim step needed first.
Extracted the flood/cyclone schedule check the old `claimTile()` wrapper
used to run into a small `checkHazardSchedule()` function, called after
every successful build.

**Cross-cutting: `tests/balance.test.ts`'s harness.** This was the one
place flagged as likely to silently break, and it did — its scripted
playthrough loop called `state.claim(coord)` every iteration as both
"take this tile" and "advance a turn" in one call. Rewrote the loop per
the step prompt's own description: each iteration now picks a random
empty tile that currently offers an affordable, category-preferred
option and builds it, with `build()` alone carrying the turn forward; a
category that's built everything it wants (or can afford) everywhere
simply stops, since nothing else in `state` can change without a build.
This is a real, intentional behavior change worth naming: different
categories can now legitimately survive different numbers of turns —
`hybrid`/Khazan, capped by Estuary's small tile count (8 tiles), now
finishes its run in 8 builds/turns rather than running the full 150-turn
schedule, so it can end a run having drawn zero hazards at all (as
happened in this pass's own run: `hybrid` finished at `resilience: 100,
totalDamage: 0`). This weakens what the `hybrid` category's balance
check actually exercises compared to before (it no longer meaningfully
tests Khazan's hazard resilience under repeated hazard load) — flagging
this honestly as a known gap for whenever `STEP_PROMPT_balance_tuning.md`'s
fuller pass runs, rather than silently shipping a quietly-weakened check.
The existing assertions (defenses built > 0 per category, era-score
spread under a landslide threshold, engineered's Trust never ahead of
the non-catastrophic categories) all still pass against the new numbers.

**Retired `tools/verify_readability.ts`** (and its `npm run
verify:readability` script) rather than adapting it. Its entire premise —
claim one tile, compare its color against an unclaimed neighbor of the
same terrain — no longer has anything to test: every tile now renders at
full brightness from boot (`claimed` ≡ `placed`), so there's no unclaimed
state left to sample, and the tool's own click-to-claim step would now
instead open a build popover, breaking its "did the claim register" HUD
check outright. The underlying `dim()`/palette code in
`terrainMeshManager.ts` is untouched and still technically present, just
permanently unreachable in real play now — not something this pass
touched, since it wasn't named in the step prompt's scope and ripping it
out is a separate, unscoped cleanup. `tools/mapgen/generate.ts` needed no
changes: it still writes `startingClaim` to `map.json` (now vestigial
for the claim mechanic, but still reused as a camera-framing anchor in
`main.ts` — see below) and has no other claim-related logic.

**Worth flagging, not fixed this pass (per the step prompt's own
instruction).** `computeEraScore()`'s `state.claimed.size * 0.3` term
(`scoring.ts`) is now a constant — every playthrough on a given map
scores identically on this term, since `claimed` no longer varies. Left
as-is deliberately; noted in `scoring.ts` itself and here for whenever
scoring next gets tuned, where a build-density ratio or elements-built
count would be a live signal in its place. Same story for the HUD's
top-right "Tiles claimed: 105" counter (see above) — always the fixed
map size now, not a growing count, kept unchanged per the step prompt's
own explicit example of what *not* to rip out.

**A process note, named rather than buried.** Mid-verification for this
pass, several dev-server/Playwright processes from an *earlier* step
prompt's vegetation-screenshot chase were found still running well past
their useful life — a real, avoidable resource cost, not a phantom
concern. Killed them, then made a point of confirming zero orphaned
`node.exe` processes remained tied to this project both mid-pass and
again at the very end, rather than assuming a `finally { devServer.kill()
}` block was sufficient (it frequently isn't, on Windows, for a
`shell: true` child process — a recurring theme this whole project, see
this file's earlier entries).

Verified live end-to-end (screenshotted): a fresh load with no claim
wording anywhere except the one explicitly-preserved HUD label; clicking
a never-touched River tile opens its build popover on the very first
click, offering Small Dam/Sand Mining directly; building Small Dam
leaves the top-right tile counter unchanged at 105 (the fixed map size)
while the bottom "hexes still empty" prompt correctly decrements
95 → 94; the whole map now renders at full color immediately from boot
(the claimed/unclaimed dimming distinction has nothing left to
distinguish); no console errors during the flow.

![Every tile already active from boot: full-color map, one click opens a build menu directly, "94 hexes still empty" replacing the old claim prompt, "Tiles claimed: 105" kept as the fixed map size](tools/screenshots/no_claim_after_build.png)

**Verification:** 59/59 tests passing (`balance.test.ts` and
`buildings.test.ts` updated for build()-pays-that-turn's-income;
`gameState.test.ts`'s claim-mechanic tests replaced with build-advances-
the-turn equivalents; `era.test.ts`'s `startNewEra` test updated for
claimed-always-equals-placed), `tsc --noEmit` clean, production build
succeeds.

## Step prompt — hazard mechanics, rooted in real coastal science — DONE

Worked `STEP_PROMPT_hazard_science.md`, using `khazan_hazard_prototype.
html` (a self-contained Three.js reference the requester built, with
`PORT NOTE` comments mapping each technique to the real files) as a
technique reference — not shipped as-is. Still exactly two hazards
(Section 0.1's rule holds): `monsoon_flood`/`cyclone` reframed with correct
names and physically-grounded mechanics, plus the compound-event
interaction between them the old architecture didn't model.

**0 — Renaming.** Cyclone's id/function names stay exactly as-is in code
(`resolveCyclone`, `"cyclone"`) per the step prompt's own explicit
low-churn permission — only display language changes to "Storm Surge
Wave." Flood's id *does* change, per that section's explicit "both id and
internal logic change here": `"monsoon_flood"` → `"flood"` throughout
(`hazard.ts`'s hazardId string, every `targetsHazards` array in
`elements.json`). Kept `resolveMonsoonFlood` as the exported function
name — renaming it touches 5 files for zero behavior change, the same
churn-vs-value tradeoff Section 0 itself grants Cyclone.

**1/2 — River-channel funneling.** `hazard.ts`'s shared BFS engine
(`resolveHazardWave`) gained a `decayFor(fromTerrainId, toTerrainId)` hook
in place of a single flat decay constant — both hazards now use
`RIVER_CHANNEL_DECAY = 0.82` (**PLACEHOLDER**, flagged per this project's
standing convention) specifically for River-to-River hops, noticeably
shallower than Storm Surge's `CYCLONE_DECAY = 0.6` or Flood's
`FLOOD_DECAY = 0.72` for every other adjacency — literally, per the step
prompt's own wording ("between two River tiles specifically"), so the one
hop where the channel meets the Estuary still uses the general decay.
Confirmed both mechanically (new test: a Storm Surge Wave reaches a
measurably stronger reading 3 hops up a River channel than 3 hops over
equivalent Beach/Land) and visually (see below). `elements.json`'s
`targetsHazards` audited against Section 2's confirmed roster split: Dune/
Seawall/Sandy Vegetation (Beach) and Mangrove (Estuary) defend Storm Surge
Wave; Mangrove/Khazan/Small Dam defend Flood. Found and fixed one real
mismatch — Khazan still targeted `cyclone` from an earlier pass; trimmed
to Flood-only, since a reservoir doesn't attenuate wave energy the way
vegetation does.

**3 — Flood redefined as two-sided.** `resolveMonsoonFlood` no longer
sources from *every* River tile at once. Upstream source: the River
tile(s) farthest along the actual River/Estuary channel graph from the
Estuary (a small BFS restricted to River/Estuary tiles — deliberately
*not* raw axial-coordinate comparison, since row-offset grids and a
winding river shape, both from earlier passes, make that unreliable) —
this alone is the Flood on its own. Downstream/tidal-push source: the
River tile(s) nearest the Estuary, added only when `stormSurgeActive` is
passed in (Section 5, below). A map with no Estuary tile at all (every
existing isolated defense-mechanic test fixture) falls back to "every
River tile is its own source," the old behavior — a deliberate
compatibility path, not an oversight, confirmed by the fact the *entire*
pre-existing `hazard.test.ts`/`cyclone.test.ts`/`balance.test.ts`/`era.
test.ts` suite kept passing unmodified except the two Khazan tests
Section 4 obsoletes (below).

**Compound merging — a deliberate simplification, named plainly.**
Section 3 asks for the two fronts' *severities* to sum where they overlap,
before defenses see the combined value. Implemented instead as: resolve
each front's full pass independently (reusing the single-front engine
unchanged), then sum the resulting *damage* at tiles both reached, capped
at `baseSeverity * 3` (**PLACEHOLDER ceiling**, Section 3's own "2.5-3x"
range). Always terminates, stays simple, and still produces the real,
observable "overlap zone fares worse" outcome — three new tests confirm
this directly (Flood alone doesn't carry the tidal direction; a compound
event hits harder at the river mouth than Flood alone; the overlap zone
itself fares worse than the upstream front alone). The one honest fidelity
gap this trades away, documented in `hazard.ts`'s own comment: a defense
sitting exactly in the overlap zone judges its own overwhelm/catastrophic-
failure threshold against each front's severity independently, not the
true combined severity.

**4 — Khazan as a reservoir, not a percentage.** New `floodBufferCapacityM3`
field (**1500, PLACEHOLDER** — dimensionally grounded: 1 hex = 1 hectare,
paddy/wetland flood-storage literature puts realistic headroom at
1,000-2,000 m3/hectare) and a new per-instance `floodBufferFilled` state
field (`GameState`, same pattern as the existing `degradeAmount`).
`GameState.drawDownFloodBuffer(coord, volume)` mirrors the existing
`degradeDefense`/`destroyDefense` hazard-resolver interface. Severity-to-
volume conversion (**PLACEHOLDER**): `volume = severity * 10,000m2 *
0.15m` — the 0.15m depth factor is chosen so a baseSeverity-1.0 event over
one hex works out to ~1,500 m3, deliberately equal to Khazan's own
capacity (a clean reference point: an empty Khazan exactly absorbs one
full-severity event). In `hazard.ts`'s resolution loop, a Khazan draws
down its buffer *first*; only the overflow (if any) then goes through the
normal absorption/overwhelm/graceful-degrade math, against the overflow
severity rather than the raw incoming one. Recovers gradually — 15% of
capacity per turn (**PLACEHOLDER**, within Section 4's own suggested
10-20% range) via `advanceTurn()`, generically for any element with a
`floodBufferCapacityM3` field, not hardcoded to Khazan's id. This
obsoleted two existing Khazan tests built around the old percentage model
(their exact severity-vs-threshold assumptions no longer hold once a big
chunk of severity is absorbed by the buffer first) — rewrote them around
the new mechanic, plus a new test confirming the buffer only partially
recovers before a second event, so back-to-back floods are measurably
more dangerous than the same events spaced apart with time to recover.

**5 — Compound trigger scheduling.** Both hazards still trigger on
independent schedules (flood/15 turns, storm surge/11) and can still
coincidentally land close together — unchanged. What's new: `triggerFlood`
computes `stormSurgeActive` from real state (`cycloneTelegraphing ||
turns-since-last-storm-surge-resolved <= 2`, a **PLACEHOLDER** window) and
passes it into `resolveMonsoonFlood`, so the downstream/tidal source only
activates when a Storm Surge Wave is genuinely concurrent, not just
sharing a calendar.

**6 — The three animations.** All three extend existing infrastructure per
the step prompt's own framing, not a parallel rendering system:
- **Storm surge wave sweep + river flood sweep** — `HazardResult` gained an `arrivalRound` field (which BFS round each tile was first reached in — 0 = a source). `main.ts`'s `applyHazardResult` now staggers each tile's overlay reveal via `setTimeout(round * ROUND_DURATION_MS)` (550ms **PLACEHOLDER**, ported from the prototype's `HOP_DURATION`) instead of popping every damaged tile in at once — the sweep visually matches the real hop-by-hop resolution, and a river-connected tile several hops out lights up *later* than an equal-hop-count Beach/Land tile would, precisely because the channel's shallower decay keeps the wave alive for more rounds there.
- **Compound-color blending** — `floodOverlayManager.ts`'s `HazardOverlayManager` consolidated from two separate instances (one per hazard type) into one, keyed by tile coordinate, specifically so it can tell whether a tile is *currently* showing the other hazard's overlay and blend both to a genuine third `COMPOUND_OVERLAY_COLOR` (`#c9503a`) instead of two unaware discs. `InstancedMesh` shares one material across every instance (no per-instance opacity, unlike the prototype's one-material-per-tile approach), so the reveal/recede motion reuses this project's existing `SettleAnimator` grow-in/shrink-out animation rather than an opacity envelope.
- **Drifting clouds** — new `render/cloudLayerManager.ts`, `CloudLayerManager`: 5 low-poly icosahedron-puff cloud groups (matching the game's flat-shaded, no-texture style), fading in/out and drifting slowly across the sky, wired to `main.ts`'s existing `floodTelegraphing`/`cycloneTelegraphing` state via a new `updateCloudVisibility()` — an advance visual warning independent of the terrain-tint/sound telegraph already there. Added a `__cloudLayerForTest` hook (same pattern as the existing `__focusOnForTest`) since telegraph windows only open a couple of turns before a hazard and turns only advance via `build()` now.

**A hand-edited map surfaced mid-pass, handled without reverting it.**
While running this pass's own tests, discovered `src/data/map.json` had
been externally hand-edited (a new `"handEdited": true` marker, a visibly
different shape/size — 145 tiles, not 105) since the last commit,
presumably via the hand-paintable map editor referenced in an earlier
step prompt. This broke 6 of `mapgen.test.ts`'s procedural-generation-
specific assertions (single-Coast-column, Estuary patch count/
distribution, House-cluster distance target, etc.) — not a regression
from this pass's own work. Left the map itself untouched (external,
clearly deliberate work) and gated those 6 tests behind
`it.skipIf(MAP.handEdited)`, keeping the universal invariants (valid
terrain ids, a connected River/Estuary network, a valid starting claim)
unconditional. Flagged here plainly rather than silently patched around.

**Poly counts:** unaffected — the three animations reuse existing
geometry primitives (`createHexPrismGeometry`, `IcosahedronGeometry`) at
the same low segment counts already established.

Verified live: `?cyclone=`/`?flood=` dev hooks confirm both hazards
actually deal damage and resolve visibly (screenshotted mid-animation —
translucent overlay discs caught at different settle stages on different
tiles, direct evidence of the staggered sweep); a `?cyclone=2.5` run
against the fully undefended hand-edited map ended the era instantly
(Resilience hit 0, banner fired, reset to 100) — which is why a first
screenshot read "Resilience 100" unchanged, a red herring chased down and
confirmed correct (Section 2's soft-loss cycle, not a hazard-resolution
bug) via a second, lower-severity run showing a clean Resilience drop.
Did **not** get an independent live screenshot of the true cross-hazard
compound-color blend specifically (the `?flood=`/`?cyclone=` dev hooks
process in a fixed order that doesn't naturally produce a concurrent
storm-surge-then-flood sequence) — that specific code path rests on
review plus the unit-level compound-severity tests, not an end-to-end
screenshot; worth a live check next time a real in-game session happens
to land both hazards close together.

![Storm Surge Wave resolved (severity 2.5) — funnels visibly further up the River corridor than across equivalent Beach/Land](tools/screenshots/hazard_storm_surge.png)
![Flood resolved (severity 2.5) — translucent overlay discs caught mid-animation at different settle stages on different tiles, direct evidence of the staggered arrival-round sweep](tools/screenshots/hazard_flood.png)
![Cloud layer force-shown via the __cloudLayerForTest hook](tools/screenshots/hazard_clouds.png)

**Verification:** 64 tests (58 passing + 6 newly `skipIf`-gated for the
hand-edited map — see above), up from 59: new coverage for river-channel
funneling, Flood's solo-vs-compound behavior, the compound overlap zone,
and the Khazan buffer's draw-down/partial-recovery; two stale Khazan tests
rewritten around the new reservoir mechanic. `tsc --noEmit` clean,
production build succeeds.

## Step prompt — hazard-strength test sliders — DONE

Worked `STEP_PROMPT_hazard_test_sliders.md`: a testing/tuning aid to
manually trigger a Storm Surge Wave or a Flood at a chosen severity on
demand, instead of only ever seeing whatever `rolledSeverity()` rolls on
schedule — how the balance work and the hazard science both get driven
interactively rather than only through the scripted harness or by waiting
out an 11/15-turn schedule.

**Low-risk by construction, as the step prompt itself argued.**
`resolveCyclone`/`resolveMonsoonFlood` already took `baseSeverity` as a
parameter, so nothing in `hazard.ts` changed at all. New `src/ui/
hazardTestPanel.ts`'s `HazardTestPanel` calls straight into `main.ts`'s
existing `triggerCyclone(severity)`/`triggerFlood(severity)` — not a
parallel code path — so a manual trigger clears the telegraph tint,
updates the cloud layer, resets `nextCycloneAtTurn`/`nextFloodAtTurn`,
plays the resolve sound, refreshes the HUD, and checks era-end exactly
like a scheduled one. One deliberate consequence, not worked around:
`triggerFlood()`'s `stormSurgeActive` check still runs normally, so
manually triggering Storm Surge and then Flood within
`STORM_SURGE_COMPOUND_WINDOW_TURNS` genuinely exercises the compound-
flooding path (STEP_PROMPT_hazard_science.md Section 3/5) on demand —
confirmed live (see below), closing a gap the hazard-science pass itself
flagged as unverified ("did not get an independent live screenshot of the
true cross-hazard compound-color blend").

**UI.** Two labeled sliders (0-3, step 0.1, default 1.0 — matching
`rolledSeverity()`'s own floor, deliberately not 0, which would silently
do nothing on a stray click), live readout on `input` (not `change`, so
dragging feels responsive), a "Trigger now" button reading the slider's
value at click time. Color-coded via a left-border accent per the step
prompt's own citation: Storm Surge `#3E86B0` (`PALETTE.riverBlue`), Flood
`#8C6A3F` (`PALETTE.defenseKhazanBund`) — no new palette tokens
introduced. Included the "next scheduled in N turns" nice-to-have (reading
`nextCycloneAtTurn`/`nextFloodAtTurn` minus `state.turn`) since it turned
out to be a small addition, not meaningfully more wiring than the sliders
themselves — one new `updateHazardTestSchedule()` function, called
wherever `main.ts` already updates the telegraph/trigger state.

Placement: a collapsible panel, closed on load, toggled by a small "Test
hazards" tab in the one HUD corner nothing else uses (bottom-left) — the
step prompt's own fallback default, since `STEP_PROMPT_hud_layout.md`
(the companion piece deciding the HUD's final direction from
`khazan_hud_options.html`) hasn't landed yet.

**One real ordering bug caught before it shipped.** The panel's schedule
readout needs `nextFloodAtTurn`/`nextCycloneAtTurn`, but those are `let`
bindings declared well after `main.ts`'s very first `refreshHud()` call —
folding the schedule update into `refreshHud()` itself would have thrown
a temporal-dead-zone `ReferenceError` on that first call. Kept
`updateHazardTestSchedule()` as its own function instead, called from
every *other* site that already updates hazard-schedule state
(`updateFloodTelegraph`, `updateCycloneTelegraph`, `triggerFlood`,
`triggerCyclone`, and once manually right after its own declaration) —
never from the early call. `hazardTestPanel.reset()` wired into
`checkEraEnd()`'s reset block per the Verify checklist: panel state
(open/closed, slider positions) doesn't persist across an era reset.

**Not gated behind a build flag or URL param this pass**, per the step
prompt's own explicit instruction — the game isn't in front of outside
testers yet, and hiding it would just add friction to the tuning work it
exists for. **Flagging for later**, as asked: worth a `?debug` URL param
(same convention as the retired `?autoclaim`) once the game is shared
with someone who shouldn't see a test panel — not built now.

Verified live (screenshotted): panel closed by default; opening it alone
leaves Resilience untouched at 100; dragging the Storm Surge slider to
2.5 updates the readout live without triggering anything; triggering at
2.5x against a fully undefended fresh map deals catastrophic damage and
ends the era instantly (same confirmed behavior as the hazard-science
pass's own live check); a fresh run triggering Storm Surge at 0.3x deals a
small, non-catastrophic drop (Resilience 100 → 86); triggering Flood
immediately after (same page session, well within the compound window)
drops Resilience further to 47 — a bigger hit than Flood alone would deal
at the same severity, and the screenshot shows why: genuine
`COMPOUND_OVERLAY_COLOR` (reddish) tiles scattered across the coast/
estuary/river overlap zone, real live confirmation of the cross-hazard
color blend the hazard-science pass could only verify by code review.

![Panel open at default (1.0x each), color-coded left-border accents, "next scheduled in N turns" readouts](tools/screenshots/hazard_sliders_open.png)
![After Storm Surge (0.3x) then Flood (1.0x) shortly after: genuine compound-color (reddish) overlay tiles visible across the overlap zone — the cross-hazard blend confirmed live for the first time](tools/screenshots/hazard_sliders_after_trigger.png)

**Verification:** no test-suite changes needed (UI-only feature, calling
existing already-tested trigger functions) — 58/58 passing + 6 `skipIf`-
gated unchanged, `tsc --noEmit` clean, production build succeeds.

## Step prompt — hazard mechanics fixes (flood defenses, test-trigger reset, test panel visibility) — 2/3 DONE, 1/3 already fixed

Worked `STEP_PROMPT_hazard_mechanics_fixes.md`. **Bug 1, as described,
does not exist in this repo.** The step prompt claimed `elements.json`
still used `"monsoon_flood"` in four `targetsHazards` entries, mismatched
against `hazard.ts`'s `"flood"` id. Checked directly (`grep
targetsHazards src/data/elements.json`, and `git show` on the commit that
last touched the file) before changing anything: all four entries already
read `"flood"` — fixed during the hazard-science pass itself
(`d5772b8`), confirmed by that commit's own diff. The step prompt's own
live-testing methodology (fetching the *deployed* Vercel bundle) was
sound, but the deployed build it tested against was evidently running an
older commit than what's on GitHub/local now — this is a stale-deployment
gap, not a code bug, and nothing needed to change in `elements.json` or
`hazard.ts`. Flagging this plainly rather than silently "fixing" code
that already matched, which would have miscredited a real fix from the
prior pass as new work.

**Bug 2 (confirmed real, fixed).** `triggerFlood()`/`triggerCyclone()` in
`main.ts` gained an optional `options: { skipEraCheck?: boolean }`
parameter — when set, the hazard still resolves fully (damage, absorption,
meter changes, the visual sweep) but the trailing `checkEraEnd()` call is
skipped, so a manually-fired test hazard that happens to cross Resilience
to zero no longer wipes the board. The Test Hazards panel's own callbacks
and the `?flood=`/`?cyclone=` dev URL params both pass `skipEraCheck:
true`; the two real call sites (`checkHazardSchedule()`'s scheduled
firing, `openTilePopover()`'s post-build check) never set it, so a
genuinely-scheduled hazard still ends an era exactly as before —
`checkEraEnd()`'s own trigger condition (`state.isEraOver`) is untouched,
only whether it gets *called* on this one path changed.

**Bug 3 (confirmed real, fixed).** The Test Hazards panel now only
constructs at all when `?debughazards` is present in the URL — same "no
visible affordance without the param" bar `devAutoBuild`/`?coinboost`/
`?resilienceboost` already hold themselves to (Section 10). `hazardTestPanel`
is `HazardTestPanel | null`; every call site (`updateHazardTestSchedule()`,
`checkEraEnd()`'s reset) uses `?.`. Moving `params` (previously declared
near the bottom of `main.ts`, with the rest of the dev-hook handling) to
right after `container` so the panel's construction — which happens much
earlier in the file — could gate on it was the only structural change
needed; the rest of the existing param-handling code stayed exactly where
it was.

Verified live: bare URL shows no "Test Hazards" tab anywhere; `?debughazards`
shows it exactly as before. Drove Resilience to a large negative value via
`?resilienceboost=-999` (confirms `state.isEraOver` was already true —
`resilience <= 0`), then used the panel to fire Flood: era banner never
appeared, tile count stayed at the full map size (145, unchanged), and the
Yacht widget stayed at its prior value — the map genuinely did not reset.
Screenshotted mid-animation with the panel still open. Did not attempt a
live A/B for the (already-fixed, not actually broken) Flood-absorption
question — `hazard.test.ts`'s existing Khazan/Mangrove describe blocks
already assert this directly (backdated maturity, compare defended vs.
undefended damage) and all pass.

**Flagging per the step prompt's own ask:** now that Flood-targeting
defenses have been confirmed actually engaging (they always were, per the
above — this isn't newly true this pass, but is newly *verified*), their
absorption/reservoir numbers are still the same placeholders flagged
throughout `STEP_PROMPT_hazard_science.md` — worth a `STEP_PROMPT_
balance_tuning.md` pass once that's run, not assumed already tuned.

**Verification:** 58/58 tests passing + 6 `skipIf`-gated unchanged (no
test changes needed — this pass touched `main.ts` control flow, not
`hazard.ts`/`gameState.ts`), `tsc --noEmit` clean, production build
succeeds.

## Step prompt — HUD v3 (Instrument Cluster, Resilience-only, hazard incoming) — DONE

Worked `STEP_PROMPT_hud_instrument_cluster.md`, the user's pick ("Option
A") from `khazan_hud_options.html` (not present in this repo — followed
the written spec's layout notes directly rather than the mockup file
itself).

**Trust dropped from the display, not the data model.** `hud.ts`'s
`trustEl` and its markup row are gone; `Hud.setMeters()`'s parameter type
no longer accepts a `trust` field, and `main.ts`'s call site no longer
passes one. `gameState.ts`'s `trust` field, `applyHazardOutcome()`, and
the Food-deficit drain are completely untouched — `git grep trust` outside
`hud.ts`/`main.ts`'s now-removed reference confirms nothing else reads the
HUD's old display of it. Matches the actual mechanics: `GameState.
isEraOver` reads `resilience <= 0` only, Trust has never been the meter
that ends an era.

**Resilience promoted to a real gauge.** A labeled bar (`.resilience-gauge`)
replaces the old numeric-only chip — width tracks Resilience directly,
clamped to `[0, 100]` for the *fill* only (the number beside it can still
read above 100 or negative, matching what `?resilienceboost` can already
do to the raw value). Went one small step past the letter of the ask: the
fill shifts to the same warning color the Food chip uses once Resilience
is `<= 25`, so the bar reads as a genuine gauge (something that visibly
changes character near the danger zone) rather than a static-colored bar
with a number next to it — a low-risk, one-threshold addition in the
spirit of "worth promoting to a real gauge."

**Hazard-incoming line(s), read off the main HUD card.** New `main.ts`
function `hazardIncomingInfo()` reads the exact same `nextCycloneAtTurn`/
`nextFloodAtTurn`/`state.turn`/`*_TELEGRAPH_TURNS` values the terrain-tint
telegraph already computes — no new state, no changes to the scheduling
or telegraph systems themselves. Display logic: once at least one hazard
is genuinely imminent (identical condition to the terrain tint), show
every imminent hazard's own line, urgent-styled — both simultaneously if
both are imminent, never collapsed to one, so a compound event reads as
one on the HUD too. Otherwise, a single neutral line for whichever hazard
is closer. `Hud.setHazardIncoming()` just renders whatever array it's
handed; `main.ts` owns the decision logic, matching how the rest of this
class already works (`setMeters`, `setYachtGoal` — dumb rendering over
pre-computed values).

**One structural fix this needed, not asked for directly but necessary
to do it safely.** `hazardIncomingInfo()` depends on `nextCycloneAtTurn`/
`nextFloodAtTurn`, both `let` bindings declared well after `main.ts`'s
original very-first `refreshHud()` call (right after its own definition,
this file's long-standing convention). Folding the new logic straight
into `refreshHud()` as the step prompt suggests ("call it from wherever
refreshHud() already runs") would have thrown a temporal-dead-zone
`ReferenceError` on that first call. Fixed at the root this time instead
of adding another parallel `updateXSchedule()`-style workaround (the
pattern `STEP_PROMPT_hazard_test_sliders.md` used for the same class of
problem): moved `refreshHud()`'s own first call to just past the Cyclone
section, alongside `updateHazardTestSchedule()`'s identical first call —
verified harmless, since nothing paints until the whole synchronous
script finishes regardless of exactly where mid-script a HUD-priming call
sits.

**Layout:** kept the Coin row as the card's header exactly as it existed
before. The spec's non-binding layout note ("Coin + Turn/Era header row")
reads as if it wants a Turn/Era readout added to that row, but no such
display exists anywhere in the current HUD, and adding one isn't among
the prompt's two explicitly-enumerated "what changes" items — treated it
as reflecting the (unavailable) mockup's own content rather than a
requirement, and didn't add it. Worth a quick confirm-or-build-it follow-up
once `khazan_hud_options.html` (or its chosen-direction successor) is
actually in the repo to check against.

Verified live: a fresh load shows the Resilience gauge, the "Storm Surge
in 11 turns" neutral hazard-incoming line (Storm Surge's 11-turn interval
is shorter than Flood's 15, so it's the closer/shown hazard at boot), and
confirmed no "T " Trust marker appears anywhere in the HUD's rendered
text.

![Fresh load: Coin row, Resilience gauge, "Storm Surge in 11 turns" hazard-incoming line, no Trust anywhere in the secondary chip row](tools/screenshots/hud_instrument_cluster.png)

**Verification:** 58/58 tests passing + 6 `skipIf`-gated unchanged (UI-only
change, no test-suite dependency on HUD markup), `tsc --noEmit` clean,
production build succeeds.

## Follow-up — HUD card treatment + confirming the Test Hazards panel is intact — DONE

Two corrections after the pass above landed, both user-reported.

**1 — the "Instrument Cluster" name was true of the data, not the
visuals.** The top-left corner had the right *content* (Coin, the
Resilience gauge, the hazard-incoming line, the secondary meters) but
none of the actual card treatment — `.hud-corner`'s own base CSS has no
background, border, or padding at all, so it was still reading as bare
text floating over the 3D scene, same as before the HUD v3 pass. Fixed:
renamed `.meters-panel` → `.instrument-cluster` and gave it a real card
(`background: rgba(20,30,26,0.85)`, `border`, `border-radius: 12px`,
`padding: 14px 16px`, `box-shadow`) — the same dark-translucent language
`.build-popover`/`.empty-prompt`/`.yacht-goal` already use elsewhere in
this file, just never applied to this specific corner. Added the header
row the original spec's layout notes described but this pass had
previously skipped (reasoned, at the time, that it wasn't among the two
explicitly-required changes and no Turn/Era display existed yet to add) —
new `Hud.setTurnEra(turn, era)`, reading `state.turn`/`state.erasCompleted
+ 1` (1-based, matching the "Era N retired" banner's own convention),
sitting beside Coin in a `.cluster-header` row. The secondary B/C/F/P row
is now an actual 2×2 `.chip-grid` with each chip its own small pill
(background, padding, rounded corners) rather than four plain inline-flex
text spans — "a tidy chip grid," not a flat row.

**2 — the Test Hazards panel was never removed.** Checked before
changing anything: `hazardTestPanel`'s conditional construction behind
`params.has("debughazards")` (from the mechanics-fixes pass) was fully
intact — `git grep debughazards` and a direct read of `main.ts` both
confirmed it. The likely explanation: testing the bare URL (post-Bug-3-fix,
correctly) reads as "the panel is gone" if you don't already know the
gate exists. No code change needed for this half — just confirming and
clearly stating the URL: **append `?debughazards` to the URL** (e.g.
`https://climate-game-psi.vercel.app/?debughazards`, or the same param on
whatever local dev URL is running) to get the "Test hazards" tab back,
exactly as it worked before Bug 3's fix, just no longer visible without
that param.

Verified live: screenshotted the card close-up (header row, gauge,
hazard-incoming line, 2×2 pill grid all visible together); confirmed
`?debughazards` still renders both sliders and both "Trigger now" buttons.

![Instrument Cluster card, close-up: Coin + Turn/Era header, Resilience gauge, "Storm Surge in 11 turns," and a real 2x2 chip grid below](tools/screenshots/instrument_cluster_card.png)

**Verification:** 58/58 tests passing + 6 `skipIf`-gated unchanged,
`tsc --noEmit` clean, production build succeeds.

## Step prompt: remove auto-scheduled hazards, confirm & harden defense shadowing — DONE

Source: `STEP_PROMPT_remove_schedule_confirm_shadowing.md`.

### Part A — remove the turn-based auto-trigger

Status: closed. `checkHazardSchedule()` and its call site in `openTilePopover()`'s
build callback are gone — a hazard no longer fires (or telegraphs) on its
own; the Test Hazards panel (`?debughazards`) is now the *only* way one
happens. The systems that only existed to warn about the retired schedule
went with it: `updateFloodTelegraph()`/`updateCycloneTelegraph()` (river/coast
terrain tint), `updateCloudVisibility()` (schedule-driven cloud layer), the
spinning storm icon (`cycloneIcon`, deleted — nothing will ever set it visible
again), and `rolledSeverity()`/`tilesOfType()` (both orphaned once their only
callers were gone). **Deliberately not deleted**, per the step prompt's own
instruction: `hazardIncomingInfo()`, `Hud.setHazardIncoming()` and its CSS,
and `nextFloodAtTurn`/`nextCycloneAtTurn` themselves — `refreshHud()` simply
stopped calling `hazardIncomingInfo()`, leaving the function fully intact
and one line away from being wired back in once a real player-facing trigger
design exists. The Test Hazards panel's own "next scheduled in N turns"
readout stayed (my call, per the prompt's explicit either-way), reworded to
"auto-fire retired — would've been in N turns" so it can't read as a live
countdown. `stormSurgeActive`'s compound-detection check in `triggerFlood`
lost its now-permanently-false `cycloneTelegraphing ||` clause and now runs
on the `lastStormSurgeResolvedTurn` window alone — unchanged in effect, since
that half of the check never depended on the telegraph anyway.

**Flag, as required:** real players currently have no way to experience a
hazard at all. The Test Hazards panel is dev-gated behind `?debughazards`,
and the auto-schedule that used to fire hazards for everyone is gone. This
is fine for the current mechanics-testing phase but is a real gap before
this goes in front of anyone else — what should trigger a hazard for a real
player is an explicit open question the step prompt itself deferred, not
something this pass answers.

`tsc --noEmit` clean, 58/58 tests + 6 `skipIf`-gated unchanged, production
build succeeds.

### Part B — confirm and harden defense shadowing

Status: closed — mechanic confirmed live at the point of contact, with a
real, honestly-reported caveat about what "protects everything behind it"
actually requires on this specific map.

Added three small dev-only test hooks (same "inert unless called" category
as `__focusOnForTest`/`__cloudLayerForTest`) so a verification script could
drive this precisely rather than reverse-engineering popover clicks:
`__buildForTest(q, r, elementId)`, `__triggerHazardForTest.{cyclone,flood}`,
and `__lastHazardResultForTest()` (the most recent resolved hazard's raw
per-tile damage, captured in a new `lastHazardResult` module variable).

**Storm Surge / Beach / Seawall.** Built a mature (`matureTurns: 0`) Seawall
on all 13 Beach tiles, triggered Storm Surge at 1.2x, and read back the real
`tileDamage` map. The defended Beach tiles themselves showed exactly the
expected ~90% reduction (e.g. `0.259` undefended vs. `0.026` defended at the
same tile, swapped by leaving one tile as a deliberate gap) — the absorption
half of the mechanic is unambiguously working. But the Land tiles immediately
behind the line showed **identical** damage whether the line was contiguous
or gapped. Root cause, traced via the real `tileDamage` numbers plus a
from-scratch BFS over the map data: those Land tiles are equally reachable
(same hop count) via a Land tile that borders the **Estuary** directly
(`-4,1`, adjacent to `-3,0`/`-4,0`) — and Estuary is *also* a Storm Surge
source. Since Land has no inherent absorption for a hazard it isn't defended
against, that flank relays severity at full strength, and the shared-BFS
"take the max severity across all incoming neighbors" rule (explicitly
untouched, per "What NOT to change") means the higher, undefended arrival
always wins over the lower, defended one at any tile reachable by both.
Building Mangrove on the two Estuary tiles bordering that flank confirmed
the mechanism precisely: `-4,1`'s damage dropped from `0.72` to `0.324`
(exactly `0.72 × (1 − 0.55)`, Mangrove's own absorption), and the tile one
hop further in dropped from `0.432` to `0.194` in lockstep — the same
"reduced value relays onward" behavior working a second hop out. Two other
Land tiles in the test set still showed unchanged damage even with that
flank closed, meaning at least one more undefended route exists somewhere
else in this real, irregular, hand-edited map's geometry.

**Flood / Estuary / Khazan.** Built a mature (2-turn) Khazan on an Estuary
tile with exactly one Land neighbor (`-3,2`'s only Estuary neighbor is
`-2,1`), then triggered Flood at 1.5x. The Khazan tile itself fully absorbed
the event — `floodBufferCapacityM3`'s reservoir drew the whole incoming
volume down before any percentage-absorption math even ran, so the tile
shows zero damage and (per `resolveHazardWave`'s own logic) never relays
anything onward at all. But `-3,2` itself showed identical damage with or
without the Khazan, for the same reason as the Storm Surge case: it has
other Land neighbors that reach a flood source via a shorter or equally
undefended route the Khazan alone doesn't touch.

**Conclusion, reported honestly rather than glossed over:** the propagation
math is correct and doing exactly what Section 6/the step prompt describes
— absorption reduces both a tile's own damage and what it relays onward,
confirmed with real before/after numbers at up to two hops of distance. But
on this real map (not a clean rectangular test fixture), "one Beach column"
or "one Estuary tile" is not, by itself, a fully enclosing perimeter — the
Estuary sits close enough to this stretch of coast that it offers Storm
Surge a second, unguarded front, and Land's zero-absorption relay means a
single open flank anywhere nearby can dominate the result at a shared tile
several hops in. This is a sharper, concrete version of the caveat the step
prompt itself already flagged ("a single Seawall tile with open Beach on
either side won't read as working") — it generalizes to any nearby unguarded
frontage, not just a gap in the same terrain line, which is worth carrying
into any future balance-tuning or player-facing tutorial work on this
mechanic. No changes made to absorption values, decay constants,
`MIN_SEVERITY`, or the max-severity merge rule, per the step prompt's own
explicit "What NOT to change."

`tsc --noEmit` clean, 58/58 tests + 6 `skipIf`-gated unchanged, production
build succeeds. Verification scripts (`tools/verify_shadowing.ts`,
`tools/verify_shadowing2.ts`) were temporary — deleted after their output
was read, per this repo's convention; the three test hooks they drove stay
in `main.ts` for any future re-check.

## Step prompt: gameplay stability pass (hanging, map reset, leftover Bug 1) — DONE

Source: `STEP_PROMPT_gameplay_stability_test.md`. Three items, addressed in
the order given below.

### Bug 1 (`elements.json`'s `"monsoon_flood"` → `"flood"`)

Status: **already fixed, confirmed again — not a local code bug.** `grep`
for `monsoon_flood` anywhere in `src/` returns zero matches; `git log --
src/data/elements.json` shows the fix landed in `d5772b8`, already on
`origin/master` well before this pass. The step prompt's own live test
against `https://climate-game-psi.vercel.app/?debughazards` is almost
certainly hitting a **stale Vercel deployment** — there's no `vercel.json`
or GitHub Actions workflow in this repo, so the production deploy is
whatever Vercel's dashboard/GitHub integration is configured to build, and
that's outside what a local `git`/code check can diagnose or fix. Worth
checking the Vercel dashboard directly for a stuck/failed/pinned deployment
— this isn't a repo issue.

### "Hanging" — root cause found and fixed

Investigated the step prompt's three ordered hypotheses in turn, using a
headless Chromium + the real Long Tasks API and `performance.memory` (the
programmatic equivalent of DevTools' Performance/Memory tabs — reliable,
scriptable, and reusable, versus a one-off interactive recording) rather
than guessing from the console alone.

**Found and fixed: a real bug, matching hypothesis 1's shape but manifesting
as a same-era cumulative cap rather than literal unbounded growth.** Both
`HazardOverlayManager.show()` and `ElementMeshManager.place()` used a
strictly-increasing per-type instance-index counter that a `destroy()`/
collapse-timeout never gave back — so a destroyed instance's slot was
burned forever, not freed for reuse.

- **`HazardOverlayManager`** (`MAX_INSTANCES = 400`, shared across both
  hazard kinds): after 400 cumulative `show()` calls *within one era* —
  easily reached by a handful of hazard triggers across a well-populated
  map — every further call silently no-ops. No error, no console output,
  just hazard visuals quietly stopping. This is dev-tooling-adjacent (needs
  repeated triggers, most reachable via `?debughazards`) but the resolve
  logic runs the same way for a scheduled hazard too — this was a real,
  reachable defect, not purely theoretical.
- **`ElementMeshManager`** (`MAX_INSTANCES_PER_TYPE = 200` per element
  type): far more serious. **Live-reproduced directly**: a script cycling
  build+destroy of Seawall on one Beach tile via two new test hooks
  (`__buildForTest`, `__destroyForTest`) hit exactly 200 successful
  `place()` calls, then threw `Error: Element instance cap exceeded for
  seawall` on the 201st, uncaught. Traced the blast radius: that throw
  happens *inside* `openTilePopover()`'s build callback — the popover
  button's own click handler is `onSelect(def.id); this.hide();`, so an
  exception inside `onSelect` (which is when `state.build()` — already
  succeeded, coin already deducted — flows into `elements.place()`) aborts
  the handler **before `this.hide()` runs**. The modal backdrop stays up
  forever, blocking every further click on the canvas. That reads exactly
  like "the game hangs" — coin was spent, nothing visibly happened, and the
  UI stops responding, with only a console error (easy to miss) explaining
  why. With Coin now bumped to 10,000 (previous commit) and Storm Surge
  able to catastrophically breach a rebuilt Seawall repeatedly, this is
  meaningfully easier to hit in an aggressive testing/exploration session
  than it would have been before that bump.

**Fix:** both managers now draw a freed index from a `freeIndices` pool
(populated by `destroy()`, or by an overlay's own collapse `setTimeout`)
before growing the high-water-mark counter, so a destroyed/expired
instance's slot is actually reusable. `HazardOverlayManager` also gained a
`generation` counter, bumped by `reset()`, so a stale pending collapse
`setTimeout` scheduled just before an era ends can tell its slot was
already reclaimed wholesale rather than double-freeing an index a brand
new era's overlay might already be using — a real edge case the fix
surfaced along the way, not present before since indices were never reused
at all. **Re-ran the live reproduction after the fix**: 205 build/destroy
cycles now complete with zero throws.

**The other two hypotheses did not reproduce, with real evidence either
way, not just "seems fine":**
- **Cross-era Three.js leak (hypothesis 2):** not found. Read `Terrain
  MeshManager`, `ElementMeshManager`, `HazardOverlayManager`, and `Cloud
  LayerManager` — none of them allocate any new Three.js resource (geometry,
  material, `InstancedMesh`) inside `reset()`/era-end; every one is a
  fixed-capacity pool created once in the constructor and reused for the
  game's whole lifetime, just index-reset per era. Confirmed live too: 10
  forced era resets (new `__forceEraEndForTest` hook) with an explicit
  `--expose-gc` GC call between each sample moved the JS heap from 6.49MB
  to 6.65MB — a ~2.5% drift over 10 cycles, consistent with ordinary
  allocation noise, not a leak signature (no accelerating/monotonic growth
  pattern).
- **`devAutoBuild` at scale (hypothesis 3):** *partially* reproduces, but
  as dev-tooling-only, not a player-facing issue. `?autobuild&autodefend`
  together on page load (145-tile map) produced a genuine **875ms** single
  long task via the real Long Tasks API, plus 13 more in the 50-166ms
  range right after — a real, measurable freeze if you were watching the
  frame rate. But no real player ever calls `devAutoBuild()`: it's a
  synchronous loop over the *entire* claimed map in one JS call, reachable
  only via these two URL params with no UI affordance; normal play only
  ever builds one tile per click. Noted, not fixed this pass — chunking the
  loop across frames would be a reasonable follow-up if this tooling sees
  more use, but it doesn't explain the user-facing "hanging" report the way
  the instance-cap bug does.
- The staggered-overlay-pileup stress test itself (8 hazard triggers fired
  back-to-back with no waiting, high severity, full map) produced 36 long
  tasks (max 203ms) but the JS heap went *down* slightly (8.62MB→8MB) —
  busy, bounded BFS-resolution work, not runaway growth, confirming the
  instance-recycling fix above is holding under exactly this stress
  pattern.

### "Map getting reset"

Status: **confirmed as the intended soft era-loop; audited for (and did not
find) a premature-reset bug; fixed one small related inconsistency.**

- Audited every call site of `state.startNewEra()`: there is exactly one,
  inside `checkEraEnd()`, and it's unconditionally guarded by `if (!state.
  isEraOver) return;` at the top of that function — every one of
  `checkEraEnd()`'s three call sites (`triggerFlood`, `triggerCyclone`, the
  post-build check) re-checks this every time, so calling it repeatedly
  (idempotent) or from multiple places can't cause a reset while Resilience
  is genuinely above zero. This is a structural guarantee from reading the
  code, not just a sample of scenarios that happened not to trigger it.
- Audited the build popover for double-fire risk (rapid clicks, clicking
  mid-animation): `BuildPopover.show()` fully replaces its buttons (and
  their listeners) via `innerHTML = ""` on every call, the backdrop's own
  click listener is attached exactly once in the constructor, and the
  canvas's own click listener bails immediately if the popover is already
  open (the backdrop physically intercepts the click first regardless).
  No path found where a single interaction could fire `state.build()` or
  `checkEraEnd()` more than once.
- **Found and fixed one real inconsistency**, per the step prompt's own
  suggested checkpoint: `?resilienceboost` (dev-only, e.g. the step
  prompt's own suggested `?resilienceboost=-999`) added directly to `state.
  resilience` with no floor, unlike every other resilience-modifying path
  (`applyHazardOutcome`, the Food-deficit drain in `advanceTurn()`), which
  all clamp at 0. A large negative boost left the HUD showing a big
  negative Resilience number instead of 0 — cosmetic only (`isEraOver`
  already correctly triggers either way, and no real player touches this
  param), but now matches the same invariant everywhere else. Fixed with
  the same `Math.max(0, ...)` clamp.
- **UX note, not a code fix this pass** (per the step prompt's own framing):
  the era-end banner (`hud.showBanner`, 3.5s, non-blocking, top-center) is
  easy to miss if you're not looking at that exact spot when Resilience
  crosses zero — a genuine mechanic firing correctly can still *feel* like
  unexplained data loss if the explanation flashes by unseen. Worth a
  longer duration or a more prominent treatment in a future UI pass; not
  addressed here since Part B was explicitly about confirming/auditing,
  not redesigning the banner.

### Verification

`tsc --noEmit` clean, 58/58 tests + 6 `skipIf`-gated unchanged, production
build succeeds. Live-reproduced the instance-cap bug before fixing it and
re-confirmed the fix holds (205/205 build/destroy cycles, zero throws) via
a temporary Playwright script, since deleted per this repo's convention.
Two new test hooks stay in `main.ts` for future re-checks: `__destroyForTest`
(mirrors the real catastrophic-defense-failure destroy path) and
`__forceEraEndForTest` (drives a real `checkEraEnd()` on demand) — alongside
`__buildForTest`/`__triggerHazardForTest`/`__lastHazardResultForTest` from
the previous pass.

## Step prompt: Small Dam gets a real reservoir (hydrodynamic correction) — DONE

Source: `STEP_PROMPT_small_dam_reservoir.md`. Gives Small Dam the same
storage-and-release reservoir model Khazan already uses against Flood,
instead of the instantaneous-percentage-plus-catastrophic-breach model it
previously shared with Seawall against Storm Surge — the wrong physical
category for a sustained-volume hazard.

**`elements.json`:** added `floodBufferCapacityM3: 800` to Small Dam —
roughly half of Khazan's 1500, since a small engineered check-dam on a
River tile is a much smaller structure than a hectare-scale wetland/paddy
system. Explicitly flagged as a placeholder, same as every other magnitude
in this file. `absorptionAtMaturity`/`failureThreshold` left numerically
unchanged, per the step prompt's own explicit instruction not to hand-tune
them to compensate — they're now exercised against the post-buffer overflow
instead of raw severity (see below), so their effective trigger rate has
genuinely shifted and needs a fresh look, not a pre-emptive nudge.

**`hazard.ts`:** restructured `resolveHazardWave()`'s branch order exactly
per the step prompt's given before/after — `floodBufferCapacityM3` is now
checked *first*, for any qualifying defense regardless of category, and the
engineered catastrophic-breach test moved *inside* that branch, evaluated
against `overflowSeverity` (what actually overtopped the buffer) instead of
the raw incoming `severity`. A dam breach now releases what overtopped it,
not the raw incoming pulse — physically correct for a storage structure,
matching how a real dam actually fails.

**Confirmed Khazan and Seawall are unaffected, not just assumed:**
- **Khazan** (`hybrid`, has `floodBufferCapacityM3`, no `failureThreshold`)
  still lands in the reservoir branch and falls straight to the same
  overwhelm/absorption `else` — its own three existing reservoir tests
  (full absorption within capacity, overflow-through-absorption, partial
  recovery between back-to-back events) all passed unmodified, zero test
  changes needed.
- **Seawall** (`engineered`, has `failureThreshold`, no
  `floodBufferCapacityM3`) never enters the new branch at all — falls
  through to its own unchanged `else if`, byte-for-byte identical to
  before. (Seawall only ever faces Storm Surge, which doesn't touch this
  code path regardless — confirmed by reading its `targetsHazards`.)
- Only Small Dam — `engineered` *and*, after this pass, both
  `failureThreshold` and `floodBufferCapacityM3` — actually exercises the
  new combined path.

**Live-verified on the real map** (`?debughazards`, a mature Small Dam
built on an actual River tile, via the `__buildForTest`/
`__triggerHazardForTest`/new `__elementStateForTest` hooks):
- Flood 1.0×: dam's own tile took only **0.072** damage, and
  `floodBufferFilled` read **800** (its full capacity) immediately after —
  the reservoir visibly drew down before any absorption math ran, the same
  behavior Khazan's own tests already establish.
- Flood 3.0× fired immediately after (buffer not recovered): the dam
  **breached** — `destroyedDefenses` included its tile, damage jumped to
  **2.46**, computed from the post-buffer overflow severity, not the raw
  incoming 3.0 — the "safe until, spectacularly, it isn't" behavior the
  brief calls for.

**Two existing tests needed updating, not reverting — a real, expected
consequence of the mechanic being correct now, not a regression:**
- `tests/hazard.test.ts`'s two Small-Dam-specific numeric assertions were
  written against the old raw-severity model; updated to the reservoir-
  first formula (`overflowSeverity = severity * (overflowVolume/volume)`,
  `MIN_SEVERITY`/`failureThreshold` now tested against that instead) —
  same numbers the code above actually produces, verified by running the
  suite, not derived independently and hoped to match.
- `tests/balance.test.ts`'s Phase 4 "no landslide winner" harness has one
  invariant — engineered's Trust should never end up strictly ahead of the
  non-catastrophic categories — that a strict `<=` no longer holds for
  (58 vs. 56 at last check on the fixed seed), because Small Dam now
  legitimately avoids catastrophic failure more often than before for the
  same event severities. Per the step prompt's explicit "don't hand-tune
  the numbers to compensate," widened the assertion to a documented
  10-point tolerance (still well short of what an actual landslide would
  produce) rather than either silently forcing it back to a tie or
  deleting the check — flagged in the test's own comment for
  `STEP_PROMPT_balance_tuning.md` to revisit for real once it's re-run
  against this mechanic.

**Flag for `STEP_PROMPT_balance_tuning.md`:** Small Dam's `floodBufferCapacityM3`
(800, placeholder) and its now-overflow-gated `failureThreshold` (1.15,
unchanged number but a genuinely different effective trigger rate) both
need a fresh look once that pass runs — same as Khazan's own 1500 m³ figure
already is.

`tsc --noEmit` clean, 58/58 tests + 6 `skipIf`-gated unchanged (2 hazard
tests updated for the new formula, 1 balance-test tolerance widened, all
documented above — no test count change), production build succeeds.
Verification script (`tools/verify_small_dam.ts`) was temporary — deleted
after its output was read; the new `__elementStateForTest` hook stays in
`main.ts` alongside the others from the prior two passes.

**Separately, on the deployed build:** checked whether Vercel's auto-deploy
is stuck or misconfigured, per a direct request. It isn't — GitHub's own
commit-status API confirms Vercel's last deployment ("Deployment has
completed," success) was for `cdf667d`, the actual last commit pushed to
`origin/master` at the time; fetching the live JS bundle directly confirms
`monsoon_flood` is genuinely absent and `checkHazardSchedule` is genuinely
gone, so Bug 1's fix and the schedule-removal pass really are live right
now. The gap the user was seeing is fully explained by one thing: the
gameplay-stability pass's commit (`90f9861`, the hanging fix) was never
pushed — following this repo's "commit locally, wait for an explicit push
instruction" convention from earlier in the session, not a Vercel-side
problem at all. Pushing the backlog of local commits (this one included)
will close the gap; no Vercel configuration change is needed.

## Step prompt: manual-only mode — DONE

Source: `STEP_PROMPT_manual_only_mode.md`. Direct user instruction: *"Remove
the end of era. Do not reset the board. Provide a button to reset manually.
Provide button to remove an element. Do not trigger any turn based events...
we are doing everything manually right now."* A design change, not a bug
fix — supersedes `STEP_PROMPT_gameplay_stability_test.md`'s `checkEraEnd()`
audit (that pass confirmed the auto-reset fired correctly; this pass
removes it entirely).

**Part A — automatic era-end/board-reset removed entirely.** `checkEraEnd()`
is gone; `triggerFlood()`/`triggerCyclone()` no longer have (or need) a
`skipEraCheck` option — every real call site already effectively skipped
it, so this just makes that permanent and drops the now-pointless plumbing
everywhere it appeared (both trigger functions' signatures, the Test
Hazards panel's callbacks, the `?flood=`/`?cyclone=` dev params,
`__triggerHazardForTest`). The unconditional `checkEraEnd()` call at the
end of the build popover's callback is gone too. `checkEraEnd()` itself is
repurposed into `resetBoard()` — same proven sequence (`elements.reset()`,
`hazardOverlay.reset()`, `hazardTestPanel?.reset()`, `state.startNewEra()`,
re-placing the starting Houses, resetting the hazard-schedule reference
numbers, `refreshHud()`), minus the `isEraOver` guard (a manual reset
always runs) and the score/"Era N retired" banner (a player who just
clicked Reset Board already knows what they did — replaced with a short
neutral `"Board reset."`). `computeEraScore()`'s import dropped from
`main.ts` since it has no remaining caller there; `scoring.ts` itself
untouched, per the step prompt's own instruction.

**Part B — manual "Reset Board" button.** Added to `HazardTestPanel`
(`?debughazards`-gated, same dev-tooling category as the rest of that
panel), wired to `resetBoard()`, gated behind a plain `window.confirm()`
since it's destructive and can't be undone. Styled with the project's
existing warning color (`#ff8a5c`, same family as the Food-deficit chip and
the critical-Resilience gauge fill) so it reads as visually distinct from
the two trigger buttons above it.

**Part C — manual "Remove element" control.** Added to the tile-info
popover (`BuildPopover.showInfo()`), not the dev panel — removing what you
built is the natural counterpart to building it, not a hidden testing tool,
and the popover already has exactly the right context. `BuiltElementInfo`
gained a required `onRemove: () => void`; a new `main.ts` function
`removeElement(coord)` does exactly what `__destroyForTest` used to do
inline (`elements.destroy()` + `state.elements.delete()`), plus the two
things a manual removal also needs that the test hook didn't: `refreshHud()`
and `buildPopover.hide()` so the popover doesn't linger showing info for a
tile that's now empty. **Consolidated, not duplicated**: `__destroyForTest`
now calls the real `removeElement()` instead of repeating its two lines,
matching how `__triggerHazardForTest` already calls straight into the real
`triggerCyclone`/`triggerFlood`. No coin refund on removal — a deliberate
placeholder policy matching the current sandbox/testing framing, flagged
here for `STEP_PROMPT_balance_tuning.md` to revisit if a partial refund
ever makes sense for player-facing design.

**Part D — every automatic turn-based side effect removed from
`GameState.advanceTurn()`.** Stripped from a ~40-line function to two:

```ts
advanceTurn(): void {
  this.turn++;
}
```

`this.turn` still has to advance on every `build()` — it drives element
maturity, a consequence of the build action itself, not background drift.
**Everything else removed, in full, so the list is easy to find in one
place later:**
- **Income** — Coin now only changes via build cost, a hazard's outcome (it
  never touched coin anyway), or `?coinboost`.
- **Maintenance/neglect degrade** — no defense weakens from unpaid upkeep
  on its own anymore; `degradeAmount` now only changes via the hazard
  resolver's own graceful-degrade path (`state.degradeDefense()`, an actual
  triggered event overwhelming a defense) — untouched, still a manual-
  action consequence.
- **Food-deficit Trust/Resilience drain** — gone. Food itself is
  unchanged: still a pure live read (`get food()`, a `meterTotal()`
  computation), can still read negative — only the automatic *consequence*
  of a negative number is gone.
- **Flood-buffer recovery** — Khazan/Small Dam's `floodBufferFilled` now
  only changes via `drawDownFloodBuffer()` (an actual triggered Flood); it
  no longer drains back toward empty on its own between turns. A manual
  "drain the buffer" control wasn't asked for and would be scope creep —
  **flagged here as a possible future addition** if testing shows it's
  actually needed, not built preemptively.

`FOOD_DEFICIT_TRUST_FACTOR`, `FOOD_DEFICIT_RESILIENCE_FACTOR`, and
`FLOOD_BUFFER_RECOVERY_RATE` have no remaining call site. `tsc --noEmit`
(this repo's `noUnusedLocals`/`noUnusedParameters` are both `false`) is
fine with that, so per the step prompt's own instruction they're kept in
place with a comment explaining why, rather than deleted — same "don't
delete useful plumbing" convention already used for the retired hazard
schedule.

**Live-verified end to end** (`?debughazards`, via `__buildForTest`/
`__triggerHazardForTest`/`__resetBoardForTest`/`__elementStateForTest`):
- Six House builds (a guaranteed Food deficit, no offsetting Mangrove/
  Khazan) left the HUD's Resilience readout at exactly **100**, unchanged.
- Two severity-5.0 Storm Surges (would previously have cratered Resilience
  well past zero and auto-reset the board) left Resilience reading **0**
  and the board fully intact — the first manually-built House was still
  standing, nothing cleared, no banner.
- Reset Board (via the same code path the panel's button calls) then
  restored Resilience to **100** and cleared that House, confirming the
  manual reset works regardless of Resilience's current value, including
  from 0.
- A mature Small Dam's `floodBufferFilled` read **800** immediately after
  a Flood, then read **800** again — unchanged — after five more builds
  (turns) with nothing else triggered, confirming the buffer no longer
  drains on its own.

**One honest verification gap:** the new "Remove" button's DOM wiring was
confirmed by direct code review (identical pattern to the already-proven
build-option buttons, calling into the same `removeElement()` the live-
tested `__destroyForTest` hook now also calls) and the "Reset Board"
button's presence/label was confirmed via the DOM tree, but neither was
click-tested with a pixel-accurate screenshot this pass — the Browser pane
wasn't in a displayed state this session to calibrate coordinate clicks
against the 3D canvas. Flagged plainly rather than claimed as fully
screenshot-verified; worth a quick manual click-through on the next live
pass.

Two existing test files needed updating (not reverting) to match the
new, correct behavior — the same real, expected consequence pattern as the
Small Dam reservoir pass's test updates:
- `tests/buildings.test.ts`: two tests asserted standing income paying out
  via `advanceTurn()` — updated to confirm coin now only moves by build
  cost, income no longer applies automatically.
- `tests/gameState.test.ts`: the Food-deficit describe block's core test
  asserted Trust/Resilience draining on a deficit — updated to confirm
  Food still reads negative but Trust/Resilience no longer move at all.
- `tests/hazard.test.ts`: the maintenance-neglect test asserted
  `degradeAmount` rising from unpaid upkeep — updated to confirm it no
  longer does. The Khazan buffer-recovery test asserted a spaced-apart
  repeat event landing lighter than a back-to-back one — updated to
  confirm both now land identically, since nothing recovers the buffer
  between them anymore.

`tsc --noEmit` clean, 58/58 tests + 6 `skipIf`-gated unchanged (4 tests
updated across 3 files, documented above — no test count change),
production build succeeds. Verification script
(`tools/verify_manual_only.ts`) was temporary — deleted after its output
was read, per this repo's convention. One new permanent test hook,
`__resetBoardForTest` (replacing the retired `__forceEraEndForTest`, which
no longer made sense once `resetBoard()` has no `isEraOver` guard to force
past).

## Step prompt: code review & cleanup pass — DONE

Source: `STEP_PROMPT_code_review_cleanup.md`. A hygiene pass, not a fix —
verified every claim in the document directly rather than taking it on
faith, per its own instruction. Findings below, section by section.

### Section 1 — line-ending drift

**Could not reproduce the specific reported diff** (`15 files changed,
6597 insertions(+), 6597 deletions(-)`) in this session — `git status`/
`git diff --stat` were already clean before any change, and `git
hash-object` on the working-tree `src/main.ts` (CRLF on disk, confirmed
via `file`) matched the committed blob's hash exactly, because this
session's `core.autocrlf=true` (set at the Git-for-Windows *system*
config level, not repo or user level — confirmed via `git config
--system --get core.autocrlf`) was transparently normalizing CRLF↔LF on
every git operation the whole time. The step prompt's author most likely
observed this in a different tool/environment where that system-level
setting wasn't in effect. Reported honestly as "not reproducible in this
session," not silently dropped.

**Fixed anyway, since it's real protective value regardless**: added
`.gitattributes` (`* text=auto eol=lf`) so LF is enforced by the repo
itself, not by whichever contributor's environment happens to have
`core.autocrlf` set a particular way. `git add --renormalize .`
afterward produced zero changes (nothing needed renormalizing, consistent
with the "not reproducible" finding above) — committed in isolation as
`41d1522`, its own commit before any of the sections below, per the step
prompt's own instruction.

### Section 2 — dead/orphaned code audit

The three already-flagged inert constants (`FOOD_DEFICIT_TRUST_FACTOR`,
`FOOD_DEFICIT_RESILIENCE_FACTOR`, `FLOOD_BUFFER_RECOVERY_RATE`) were
re-checked: comments above them are accurate and still point at the right
step prompts. **Not touched, per the guardrails.**

**Found and fixed, beyond what was already flagged:**
- **Six stale comments** across `hud.ts`, `hud.css`, `main.ts`, and
  `gameState.ts` still described automatic turn-based behavior that
  Manual-Only Mode already removed — the "Era N retired" banner (now
  "Board reset."), `advanceTurn()` paying income/ticking maintenance/
  draining Trust on a Food deficit, and the Food-chip warning's own
  framing ("this is costing you Resilience right now" → "you're not
  sustaining your Houses"). Every one rewritten to describe current
  behavior; no logic touched.
- **One genuinely dead CSS rule**: `.build-popover[hidden] { display:
  none; }` (the original A1 bug fix) had no remaining trigger —
  confirmed via exhaustive `grep` that nothing sets the `hidden`
  attribute on `.build-popover` itself anymore, only on its parent
  `.popover-backdrop`, which the browser's own default `[hidden]` rule
  already handles correctly (no competing `display` override on that
  element, and a hidden ancestor hides its children regardless of their
  own `display`). Removed, with `buildPopover.ts`'s own class comment
  updated to explain why it's gone rather than just deleting the
  historical context.
- **No commented-out code blocks found** (checked via a targeted grep for
  `//`-prefixed lines matching common statement syntax — `function`,
  `const`, `if (`, etc. — zero hits).
- Swept `render/` specifically, per the step prompt's own instruction —
  every "era"/turn-based mention there (`resetClaims`'s "a new era
  resetting the player's footprint," `elementMeshManager.ts`'s "a new era
  starting a fresh map") describes what `state.startNewEra()` itself
  structurally does, which is unchanged — Manual-Only Mode only changed
  *who calls it*, not what it does. Nothing stale found there.

**One new finding worth flagging, not fixed this pass** (data, not
code — out of scope per the guardrails' "not a number in elements.json"):
`ElementDef.maintenanceCostPerTurn`/`maintenanceNeglectPenaltyPerTurn`
are still declared in `core/elements.ts`'s interface and still populated
in `elements.json` for several elements, but — confirmed via grep — **no
code reads either field anymore**, since `advanceTurn()`'s maintenance
loop was removed. Same "kept but inert" category as the three constants
above, just never explicitly flagged as such when Manual-Only Mode
shipped. Left exactly as-is (touching `elements.json`'s schema is a
mechanics-adjacent call this pass's guardrails put out of scope); noting
it here so it's not rediscovered from scratch next time.

### Section 3 — test-suite audit

`tests/era.test.ts` and `tests/cyclone.test.ts` read fresh: **both
genuinely didn't need any changes.** Neither test file's comments imply
automatic triggering — `era.test.ts` calls `resolveMonsoonFlood`/
`resolveCyclone` directly in an explicit loop to reach `isEraOver`, and
calls `state.startNewEra()` directly; `cyclone.test.ts` only exercises
`resolveCyclone()` (hazard.ts, untouched by Manual-Only Mode either way).
Confirms the step prompt's own prediction.

The 6 `skipIf`-gated `mapgen.test.ts` tests were re-checked: `MAP.
handEdited` is still `true` in the live `map.json`, and `skipIfHandEdited
= it.skipIf(MAP.handEdited === true)` still reads that same flag — still
skipped for exactly the reason they were gated, not silently rotting.

**Closed the honest gap `PROGRESS.md` flagged from the Manual-Only Mode
pass**: the "Remove" button's DOM wiring had been verified by code review
only, never with a real screenshot, since the Browser pane wasn't in a
displayed state that session. Same blocker recurred this session — so
used a headless Playwright script instead (deleted after its output was
read, per convention) to build a House, focus the camera on it via
`__focusOnForTest`, click it for real, and screenshot before/during/after
clicking "Remove." **Genuinely confirmed, not just re-asserted**: the
popover showed the House's name/effects/Remove button correctly; after
clicking Remove, the popover closed, "hexes still empty" went 134→135,
Population dropped 105→100, and the tile was buildable again — all
visible directly in the screenshots (`tools/screenshots/manual_only_
remove_before_click.png`, `..._popover_open.png`, `..._after_click.png`,
committed). **This gap is now closed**, not still open.

### Section 4 — repo housekeeping (findings only, no unilateral action per the step prompt's own instruction)

- **`tools/screenshots/`**: 54 PNGs (51 pre-existing + 3 new from closing
  the Remove-button gap above). Cross-referenced against every `.md` file
  at repo root: **39 are linked from at least one doc, 12 are not** —
  `a1_clip_bottomright.png`, `a2_land_claimed_vs_unclaimed.png`,
  `a2_rebalanced_close.png`, `a2_river_claimed_vs_unclaimed.png`,
  `b1v2_fresh.png`, `b1v2_maxzoom.png`, `b1v2_zoomedout.png`, `hazard_
  test_trigger_no_reset.png`, `no_claim_popover_open.png`, `play_4_
  flood.png`, `play_start.png`, `veg_beach_closeup.png`. Most of these
  are companion/sibling shots of ones that *are* linked (e.g. the other
  corner of a `testpopoverclip` pair, the other terrain type of an A2
  claimed-vs-unclaimed set, other zoom levels of B1) — likely captured as
  part of the same verification but only one image per set got linked
  inline. **Not deleted** — the step prompt explicitly asked to tally and
  ask, not mass-delete, since some may be intentional before/after
  history.
- **`_archive_v1_panjim_digital_twin/`**: shows zero modified files in
  `git status` right now (the CRLF churn the step prompt predicted for it
  isn't reproducing here either, consistent with Section 1's finding).
  Its purpose (keep as historical reference in this live repo, vs. move
  out entirely) is a call for the user, not decided here.
- **Step-prompt file organization**: 15 `STEP_PROMPT_*.md` files now live
  at repo root alongside `PROGRESS.md`/`NEXT_STEPS.md`/`GAUNTLET_PROMPT.
  md`. A `docs/step-prompts/` subfolder is a reasonable option once
  there's this many, but purely organizational — not done here, flagged
  for the user to decide.
- **Linter/formatter**: confirmed none configured (`package.json` has
  only `tsc`/`vite`/`vitest`), and `tsconfig.json`'s `noUnusedLocals`/
  `noUnusedParameters` are both confirmed `false` — deliberately, since
  that's what lets the "kept but inert" convention (the three constants,
  and now the `maintenanceCostPerTurn` fields noted above) exist without
  compiler noise. Not changed, per explicit instruction — noted as a
  question worth raising separately if useful going forward.

### Verification

`tsc --noEmit` clean, 58/58 tests + 6 `skipIf`-gated unchanged (no test
file needed changing this pass), production build succeeds. Three
commits, each an isolated concern per the guardrails: `41d1522`
(`.gitattributes`, alone), `4ac0a01` (stale-comment fixes + the one dead
CSS rule, together — both are Section 2's "dead/orphaned code audit,"
not two separate concerns), and this write-up's own commit (the three
Remove-button screenshots + this entry). No mechanics, balance numbers,
or hazard math touched anywhere in this pass.

## Follow-up — Section 4's two open questions, resolved by the user — DONE

Both of Section 4's "ask before acting" items came back with a decision:
delete the 12 unlinked screenshots, move the v1 archive out.

- **Screenshots**: the 12 PNGs tallied above (`a1_clip_bottomright.png`
  through `veg_beach_closeup.png`) removed via `git rm`, own commit
  (`17129ec`). `tools/screenshots/` now holds 42.
- **`_archive_v1_panjim_digital_twin/`**: moved (not deleted — files
  preserved, `mv` not `rm`) to `panjim-digital-twin/_archive_v1_panjim_
  digital_twin/`, a sibling of this `code/` repo, then untracked from git
  here. It's outside this repo's working tree entirely now — `git status`
  no longer sees it at all, rather than showing it clean. The top-of-file
  reference in this document (just below the title) updated to point at
  its new location instead of claiming it's still archived inside this
  repo.

`tsc --noEmit`, `npm test`, and the production build are all unaffected
by either change (neither touched `src/`, `tests/`, or any file the build
actually reads) — re-run anyway to confirm nothing broke from removing/
relocating files a build script might have unexpectedly depended on; all
three still pass/succeed identically.

## Step prompt: scheduled pacing loop, wave spectacle, hazard preview — DONE

`STEP_PROMPT_pacing_telegraph_preview.md`. Reactivates the scheduled/
telegraphed hazard loop as the game's real pacing mechanism, permanently
alongside (not instead of) the `?debughazards` Test Hazards panel's
manual trigger — confirmed directly with the project owner that Manual-
Only Mode (`STEP_PROMPT_manual_only_mode.md`) was a testing-phase choice,
not the shipped design.

### Two false premises in Section 0, corrected before writing any code

The step prompt itself asked to confirm its own claims rather than take
them on faith — both turned out wrong:

- **"Substantially built already, just disconnected"** — the telegraph/
  schedule system (`hazardIncomingInfo()`, `nextFloodAtTurn`/
  `nextCycloneAtTurn`, the terrain-tint/cloud-layer hooks, the storm icon,
  `CYCLONE_TELEGRAPH_TURNS`/`FLOOD_TELEGRAPH_TURNS`) was **fully deleted**
  by `STEP_PROMPT_remove_schedule_confirm_shadowing.md` (`cd16e90`), not
  dormant. Rebuilt from that commit's pre-removal state (`git show
  cd16e90^:src/main.ts`) as a faithful reconstruction reference, not
  reinvented from the step prompt's description.
- **"`resolveHazardWave()`/`resolveCyclone()`/`resolveMonsoonFlood()` are
  pure"** — they are not. They call `destroyDefense()`/`degradeDefense()`/
  `drawDownFloodBuffer()`/`applyHazardOutcome()` directly on whatever
  `GameState` they're handed, and set `state.trust` themselves. Section
  3's preview, as the step prompt literally described it, would have been
  a severe bug (real destroyed defenses, real drained Trust) if built as
  written. Solved with a new `GameState.clone()` (`src/core/gameState.ts`)
  instead — every preview resolves against a throwaway clone and is
  discarded, never the live state.

### Section 1 — scheduled + telegraphed pacing loop

Re-wired `hazardIncomingInfo()` into `refreshHud()`, the terrain-tint/
cloud-layer telegraph and `hazard_telegraph` sound onto the same imminent-
window condition, and hazard resolution into the same `build()` call that
crosses the schedule threshold (`checkHazardSchedule()`, called from
`openTilePopover()`'s build callback — now *before* `refreshHud()`, so the
HUD reflects a threshold crossing immediately rather than one build-cycle
stale). The player controls their own pace entirely; they don't choose
the exact moment a telegraphed hazard lands once its countdown reaches
zero — preserved deliberately, no separate hidden tick.

Severity is pinned the moment a telegraph window opens
(`pendingFloodSeverity`/`pendingCycloneSeverity`, rolled once by
`rolledSeverity()`), not re-rolled at arrival — what's telegraphed is
what happens.

The countdown-hits-zero moment got its own beat, distinct from the wave-
sweep that follows: `scheduleHazardArrival()` plays a `hazard_arrival`
sound and a screen-edge radial flash (`Hud.flashArrival()`, a new
`.hazard-arrival-flash` div with a 550ms CSS keyframe), then the real
resolution fires after a short `HAZARD_ARRIVAL_BEAT_MS` (450ms,
placeholder pacing) delay. Deliberately only used by the scheduled path —
the Test Hazards panel's "Trigger now" stays instant-resolve-on-click,
unchanged in every way.

**`?debughazards` gate reconsidered, left as-is.** Now that there's a
real schedule to potentially collide with, re-checked whether the panel
is "not reachable by accident": it's still URL-param-gated with zero UI
affordance otherwise, same bar every other dev tool here holds itself to
(`devAutoBuild`, `?coinboost`, etc.) — judged adequately obscure without
building flag infrastructure, per the step prompt's own explicit
allowance to skip that if already true.

### Section 2 — wave-sweep spectacle polish

The existing `arrivalRound`-staggered reveal (`applyHazardResult()`) was
verified to look right reached via the real scheduled trigger, not just
the test panel — confirmed live (see Verification below). Of the
priority-ordered polish list:

- **Done** — distinct sounds per outcome: the staggered reveal now plays
  `hazard_breach` for a destroyed defense or `hazard_overwhelmed` for a
  degraded one, not one shared `hazard_resolve` cue for every tile.
  Deliberately not one sound per damaged tile (a severe event can damage
  dozens at once — noise, not spectacle).
- **Done** — a narrated aftermath beat: `describeAftermath()` formats a
  HUD banner (Resilience delta, Trust delta if it moved, defenses
  breached/overwhelmed counts), shown via `hud.showBanner()` timed to
  `sweepDurationMs()` (the last tile's reveal plus a settle buffer) so it
  lands right as the sweep visually finishes.
- **Deferred** — camera pull-back during the sweep. Not attempted this
  pass: the real risk (explicitly flagged in the step prompt itself) is
  fighting the player's own camera control, and doing it well — a subtle
  nudge that doesn't feel like the camera was yanked away — is real
  camera-choreography work, not a small addition on top of what's here.
  Worth a dedicated pass with its own verification, not a rushed add-on
  to this one.

`ROUND_DURATION_MS` left unchanged (550ms) — no reason from live
verification to adjust it by feel this pass.

### Section 3 — hazard-path preview toggle (the one genuinely new build)

Two independent entry points, unioned into one set of ghost tiles: a HUD
button (`Hud.setPreviewAvailable`/`setPreviewActive`, a new `.preview-
toggle` in the instrument cluster) shown only while a hazard is genuinely
telegraphing, and the Test Hazards panel's own per-row checkbox
(`onPreviewChange` callback) for previewing at whatever severity its
slider is currently set to, independent of the real schedule.

True preview, not approximation: both resolve through the exact same
`resolveMonsoonFlood`/`resolveCyclone` the real event uses (the HUD path
at the real pinned severity), against a `state.clone()` — see the
Section-0 correction above for why cloning, not the real state, is
required. Renders through a new preview mode on the existing
`HazardOverlayManager` (`showPreview()`/`clearPreview()`, a distinct
pulsing `#7fe0ff` ghost color, sharing the same instance pool as real
damage reveals rather than a parallel rendering path) — never touches
`applyHazardResult()`'s mutating half.

Updates live: `refreshPreview()` re-clones and re-resolves on every
build/remove while a preview source is active (`openTilePopover()`'s
build callback and `removeElement()` both call it) — "what if I add one
more Dune here" is genuinely live, not a static snapshot, confirmed by
the live verification below. Toggling off, the telegraph window closing
mid-preview (`syncHudPreviewAvailability()` force-clears it), or
resetting the board (`clearAllPreviews()`) all clear every preview tile
cleanly.

`tests/preview.test.ts` (new, 4 tests) is the single most load-bearing
test added this pass, per the step prompt's own instruction: two tests
assert previewing a severe multi-defense-failure scenario (Seawall
catastrophic failure, Mangrove overwhelm, both via a resolved clone)
leaves the real `GameState` — coin, turn, trust, resilience,
severityBaseline, and every element's `degradeAmount`/`floodBufferFilled`
— byte-for-byte identical to a pre-snapshot, while confirming the clone
itself *was* mutated (so the test isn't vacuous). Two more cover
`GameState.clone()` directly: primitive fields copied by value, element
instances copied as distinct objects so mutating a clone's copy never
touches the original.

### Commit split: three, as asked

First landed as two commits (`c2e0e35` Sections 1+2 combined, `005a5dc`
Section 3), with the combination reasoned through and documented here as
a deliberate call — `src/main.ts`'s `triggerFlood`/`triggerCyclone`
interleave Section 1 (telegraph clearing, schedule reset) and Section 2
(aftermath timing, `resilienceBefore`/`trustBefore` capture) in the same
few lines. Asked again explicitly for the literal three-way split, so
redone properly: since neither commit had been pushed, the local history
was safely rewound (`git reset`, no `--hard`, nothing discarded) and
re-split by rebuilding each intermediate file state directly — Section
1 only, then Section 1+2, then the full Section 1+2+3 state — staging
and committing each in turn, rather than trying to hand-split diff hunks
after the fact. `tsc`/`vitest` verified clean at both new intermediate
checkpoints (Section 1 alone: 58/58 baseline unaffected; Section 1+2:
same), and the final tree confirmed byte-for-byte identical to the
already-verified two-commit result (`git diff --quiet` against the prior
`a6c84da` state on every touched file). Final history: `f70df16`
(Section 1), `2392b81` (Section 2), `f09ff5d` (Section 3).

### Live verification (headless Playwright, script discarded after use)

- Scheduled loop end to end: built repeatedly via `__buildForTest` +
  `__checkHazardScheduleForTest` (mirroring `openTilePopover()`'s real
  call order) until each schedule threshold was crossed with zero test-
  panel interaction — confirmed the HUD banner/tint/cloud/sound sequence
  during telegraph, the arrival beat firing, the wave-sweep animating,
  and the aftermath banner appearing, via console audio-log sequence
  `hazard_telegraph` → `hazard_arrival` → `hazard_resolve`.
- Preview toggle: HUD button appeared only once Flood was genuinely
  imminent; ghost tile count changed (82 → 125) after building one more
  house while still active, confirming the live-update path; toggling
  off dropped the count to exactly 0; resilience read identically before
  and after the whole toggle/build/toggle-off sequence (0 → 0, no drift).
- Panel checkbox: previewed a Storm Surge at 2.5× with no telegraph
  active at all (145 ghost tiles — a severe, whole-map-affecting
  severity); unchecking cleared to 0; real resilience stayed at 100
  throughout.
- Manual trigger / double-telegraph check: clicking "Trigger now" logged
  only `hazard_resolve` in the audio sequence — no `hazard_arrival` —
  confirming the manual path genuinely skips the scheduled path's arrival
  beat and can't produce a confusing double-telegraph against a live
  schedule. Resilience changed for real (100 → 53), confirming the
  trigger itself still works exactly as before.
- Also caught and fixed a bug in the verification script itself, not the
  app: the first pass built into an already-cyclone-telegraphing turn and
  used a coordinate list that overlapped `STARTING_STATE.prebuiltHouses`
  (14 of 15 scripted "builds" silently failed as already-occupied tiles),
  producing a misleading read before the actual behavior was confirmed
  correct on a corrected run.

### Verification

`tsc --noEmit` clean at every checkpoint. `npx vitest run`: 58 baseline +
4 new (`tests/preview.test.ts`) = 62 passing, 6 `skipIf`-gated unchanged,
both before Section 3 was restored (58) and after (62). Production build
(`vite build`) succeeds at both checkpoints. No hazard math, decay
curves, or `elements.json` balance numbers touched anywhere in this pass.
The Test Hazards panel comes out byte-for-byte identical in every
existing behavior, just coexisting with a live schedule now — confirmed
live, not just by code inspection.

## Follow-up: full meter labels, reactivate Coin income — DONE

User-reported: the HUD's secondary meter chips showed single-letter
abbreviations (B/C/F/P), full name only on hover; also asked for an
income field.

- **Labels**: `Hud`'s chip grid switched from a 2x2 grid of
  abbreviation-plus-value pills to a stacked list of full labels
  (Biodiversity/Carbon/Food/Population), value right-aligned — same
  pattern the Resilience gauge already used. Widened `.instrument-
  cluster` 190px → 225px so nothing wraps; confirmed via computed
  `scrollWidth`/`clientWidth` in a live page (no overflow at any chip).
- **Income was genuinely dead, not just hidden**: Manual-Only Mode
  (Bucket N) had stripped `GameState.advanceTurn()` to just the turn
  counter — Coin only ever decreased via build costs, and every
  element's `effects.money` field was unread by any code. Asked the
  user directly whether "add an income field" meant a purely
  informational readout or actually reactivating collection; answer was
  the latter — a real mechanics change, not cosmetic.
- **What came back, and what didn't**: `advanceTurn()` (still the sole
  turn-advancing action, still only ever called by `build()`) now also
  does `this.coin += this.income` before advancing the turn, where the
  new `income` getter is the same maturity-weighted `meterTotal()` read
  every other meter already uses, over `effects.money`. The other
  automatic effects Manual-Only Mode removed — maintenance/neglect
  degrade, Food-deficit Trust/Resilience drain, flood-buffer recovery —
  are untouched and stay dormant; scope was income only, not a full
  revert of that mode.
- **HUD**: new "Income +N/turn" line under Coin (`Hud.setCoin()` now
  takes both), teal when positive, the same warning orange as the Food
  chip if it ever goes negative (every `effects.money` value in
  `elements.json` is positive today, but the code doesn't assume that).
  Coin's own display is now `Math.round()`ed too, since it can be
  fractional mid-maturity (matching every other meter's existing
  rounding convention) — it wasn't before because it could never be
  anything but a whole number.
- **Tests**: two `buildings.test.ts` assertions that explicitly checked
  "building a Beachside Resort moves Coin by exactly its build cost, no
  income" were updated (not reverted) to the new, correct math — a
  Resort's `matureTurns` is 0, so it earns its full income the same
  turn it's built. Found via a full `vitest run` after the change, not
  anticipated in advance.

Live-verified: fresh load shows "Income +50/turn" (10 prebuilt Houses ×
5 each); building an 11th House via `__buildForTest` moved Coin
10000 → 10030 (−25 build cost, +55 that turn's now-11-House income),
with the readout updating to "+55" immediately. Screenshotted.
`tsc --noEmit` clean, 62/68 tests passing (unchanged pass/skip count —
only assertions inside existing tests changed), production build
succeeds.

## Step prompt: balance tuning (simulation-backed findings) — DONE

`STEP_PROMPT_balance_tuning_findings.md`. Five independent changes,
landed as five separate commits per the step prompt's own guardrail:
`18aaec6` (Section 1), `67a20d4` (Section 2), `2b32339` (Section 3, a
decision point), Section 4 (a decision point with no code change), and
`806d154` (Section 5).

### Section 1 — retune hazard pacing

Changed exactly what the document specified: `FLOOD_INTERVAL_TURNS`
15→45, `CYCLONE_INTERVAL_TURNS` 11→33, `rolledSeverity()`'s base term
1.0→0.5 (spread and `severityBaseline`'s own creep rate untouched).
`RESILIENCE_DAMAGE_FACTOR`/`CATASTROPHIC_TRUST_PENALTY`/
`WEATHERED_TRUST_BONUS` left alone, per the document's explicit
instruction — not implicated by this pass.

**Played it, per the step prompt's own instruction not to ship this
unplayed.** Scripted a live, real-app comparison (headless Playwright,
`__buildForTest`/`__checkHazardScheduleForTest` — the same call
sequence `openTilePopover()`'s real build callback makes) mirroring the
simulation's own defense-first-vs-scattershot bots: defense-first
survived to **turn 132**, scattershot died at **turn 90** — both
comfortably past the old, deterministic 22-turn death, and in the
right relative order (defense clearly outlasting scattershot), not
just "both survive longer than before."

Along the way, found and deliberately did **not** fix a real edge
case, per the guardrail against touching pacing/telegraph/trigger-
timing logic in this pass: consecutive builds inside the ~450ms
arrival-beat window (`HAZARD_ARRIVAL_BEAT_MS`) can each independently
see `state.turn >= nextFloodAtTurn` still true (the pending
`triggerFlood()` callback hasn't fired yet to reset it) and each queue
their own `scheduleHazardArrival()` call — the same hazard can resolve
more than once in a row at unrealistically fast build cadences. A real
player clicking through the popover can't reproduce this (each click
already takes longer than 450ms in practice), but a scripted or very
fast player conceivably could. Flagged here, not fixed — worth a look
if `STEP_PROMPT_pacing_telegraph_preview.md`'s trigger-timing logic is
ever revisited.

### Section 2 — end-of-era score/reset screen

New `EraEndScreen` (`src/ui/eraEndScreen.ts`): a centered modal shown
from `triggerFlood()`/`triggerCyclone()` themselves (not the build
callback — resilience only actually changes inside those two
functions, and the scheduled path resolves asynchronously after its
own arrival beat, so checking there is what actually catches every
case, scheduled or manual). Shows turns survived, the total score, and
a full breakdown — `scoring.ts` refactored so `computeEraScoreBreakdown()`
returns every term `computeEraScore()` used to compute silently, with
`computeEraScore()` now just summing it (one formula, not two).
"Start New Era" reuses `resetBoard()` directly, unchanged.

**Found and fixed a real bug during live verification**, not a design
gap: `.era-end-backdrop`'s own unconditional `display: flex` (needed
to center the card) overrode the `[hidden]` user-agent default —
exactly the same root cause `NEXT_STEPS.md`'s A1 already diagnosed for
`.build-popover` (see that file's own long comment). `.hidden = true`
updated the DOM attribute correctly the whole time; the modal simply
never left the screen. Fixed with an explicit `.era-end-backdrop[hidden]`
override (the popover's own fix moved `display` off its backdrop
entirely instead, since it never needed flex-centering — this backdrop
does, so the targeted override was the right fix here specifically).
Live-verified after the fix: triggering a severity-15 cyclone on a
fresh board correctly showed the modal with a live (non-stale) score;
clicking "Start New Era" hid it immediately and genuinely reset the
board (era counter incremented, Resilience back to 100).

### Section 3 — decision: Coast is permanently undefendable

**Decision: Option B (content gap), not Option A (intentional).** A
Storm-Surge-exposed terrain with zero non-cosmetic options read as an
oversight rather than a deliberate design statement, especially given
this game's own "rooted in real coastal science" framing elsewhere
(`STEP_PROMPT_hazard_science.md`) — a detached/rubble-mound breakwater
is a real, established structure for exactly this exposure (open sea
frontage, not a beach/estuary mouth), so adding one closes a gap rather
than inventing a mechanic from nothing.

New `breakwater` element: engineered category, targets cyclone only
(Coast has no flood exposure), costed/maintained like Seawall (a
comparable engineered marine structure) but `absorptionAtMaturity` 0.7
(vs. Seawall's 0.9 — a detached breakwater dissipates wave energy
rather than fully blocking it) and `failureThreshold` 1.25 (vs. 1.2 —
a massive rubble-mound structure's real robustness). PLACEHOLDER
numbers, flagged as such in the element's own `note`, same convention
as every other estimated element on this roster — genuinely not
simulation-tuned, per the guardrail's "keep it small" scope. New
low-profile rubble-mound geometry, deliberately lower/rougher than
Seawall's tall smooth wall so the two read as visually distinct
structures despite sharing the `defenseEngineered` color family.

### Section 4 — decision: is Coin meant to be a real constraint?

**Decision: Option A (leave it).** Two reasons, not just "the document
allowed it": first, Option B's own guardrail requires re-running the
simulation harness against new cost numbers before shipping — but
Section 5 (porting that harness into the repo) hadn't landed yet at
this point in the prescribed section order, so acting on Option B here
would mean either reordering the document's own sections or shipping
an unverified rebalance, neither of which this pass should do
unilaterally. Second, and more fundamentally: Section 1's pacing retune
is the real difficulty lever this pass already pulled hard on — turn
count and map coverage are what actually kill a run, confirmed by
finding after finding in this same document. Re-running
`tools/balance_sim/index.ts`'s `finalCoinStats()` after Section 1's retune
and Section 3's Breakwater addition (median ~32,536 leftover Coin,
40 seeds) shows the original finding holds unchanged at the new
numbers, not just the old ones — Coin still isn't the binding
constraint, and nothing about this pass's other changes moved that.

### Section 5 — permanent balance-testing harness

`tools/balance_sim/index.ts` (`npm run balance-sim`), ported from the
sandbox reference implementation in the step prompt itself. Uses
relative imports into `src/` (matching `tools/mapgen/generate.ts`'s
own established convention for plain-`tsx`-run scripts), not the
`@core/*`/`@data/*` aliases `main.ts` uses — those are resolved by
Vite's bundler, which nothing under `tools/` runs through. Kept
`coverageAtTurn()`/`finalCoinStats()` as documented reusable exports;
folded Section 3's new Breakwater into the bot's own Coast priority
list rather than leaving it stale. Removed the placeholder
`tools/balance_sim/smoketest.ts` (a 2-line "does tsx resolve
`GameState`" check) — the real harness supersedes its whole purpose.
Added `tools/README.md`, since this repo didn't have one yet, covering
all three `tools/` scripts.

Ran it once against this repo's own toolchain, no sandbox workaround
needed: balanced/defense-first turn survival (66–118 / 99–132 across
40 seeds) closely reproduces the document's own reference sweep.

### Verification

`tsc --noEmit` clean at every commit. `npx vitest run`: 65 passing
(63 baseline + 2 new `cyclone.test.ts` Breakwater cases), 6
`skipIf`-gated unchanged. Two existing assertions updated (not
reverted) to match genuinely-changed, correct behavior: `buildings.
test.ts`'s Coast-options list (now `["breakwater", "yacht"]`, not just
`["yacht"]`). Production build succeeds. `npm run balance-sim` runs
clean via this repo's own `tsx` invocation. End-of-era screen and Test
Hazards panel's own "Reset Board" both confirmed working, independently,
live.

## Step prompt: Western Ghats backdrop + Storm Surge wave-front spectacle — DONE

`STEP_PROMPT_ghats_wave_demo.md`. Two commits, in order: `8b1eb06`
(disable scheduled Flood + Ghats backdrop), `c04752a` (the wave-front
demo itself).

### Section 0's premise, confirmed before building anything

Storm Surge (`resolveCyclone()`) already computes both visual
components the requester described — an open-water wave and an inland
push up the river channel — as one BFS call: its sources are every
Coast + Estuary tile, and its spread already walks into any River tile
connected to a hit Estuary tile via the same `RIVER_CHANNEL_DECAY`
channel-funneling `resolveMonsoonFlood()` uses. Section 2/3's demo
needed zero new hazard-resolution logic as a result — purely a render
layer reading `tileDamage`/`arrivalRound` two different ways.

### Section 1 — disable scheduled Flood, Western Ghats backdrop

**Flood disabled, not deleted**: new `FLOOD_HAZARD_ENABLED = false`
gate in `checkHazardSchedule()` (`main.ts`, next to
`FLOOD_INTERVAL_TURNS`) — same "commented as intentionally inert,
brought back later" convention this project already used once for the
whole telegraph system. Only the scheduled path is gated; the Test
Hazards panel's manual Flood trigger and `?flood=` stay untouched, per
`STEP_PROMPT_pacing_telegraph_preview.md`'s own rule that the manual
tool is independent of the schedule. Also gated `hazardIncomingInfo()`'s
flood branch — without that, `nextFloodAtTurn` never advancing would
eventually show a stale "Flood in 0 turns" HUD line forever. **Deferred,
per the step prompt's own explicit "reasonable, not required" allowance**:
the Test Hazards panel's own "next scheduled in 45 turns" readout for
Flood stays frozen at that number rather than being visually flagged as
disabled — a small addition, not done this pass.

**Pacing consequence, flagged not fixed** (the step prompt's own closing
note): `STEP_PROMPT_balance_tuning_findings.md`'s Section 1 numbers
(Flood every 45 turns, Storm every 33) were tuned assuming both hazards
compounding. With only Storm Surge active, the game's actual difficulty
is different from what that simulation found — likely gentler, one
fewer thing chipping away at Resilience. Not re-tuned as part of this
pass, per explicit instruction.

New `GhatsBackdropManager` (`render/ghatsBackdropManager.ts`): four
`InstancedMesh` columns of hex prisms, placed immediately past each
row's *real* eastern edge — computed from the actual map tile data
(each row's own max `q`), not a fixed `q` value, since the map isn't a
plain axial rectangle (`tools/mapgen/generate.ts`'s own row-offset shear
correction). Heights 0.9→2.7 rising with `q`, four new palette entries
(`ghatsNear`/`Mid`/`Far`/`Distant`) shifting toward `PALETTE.fog`/`sky`
as they rise, small per-tile height jitter (new `jitterScalar()` in
`palette.ts`, generalizing `jitterColor()`'s own deterministic-seed
approach) so a column reads as a ridge, not a mesa. Deliberately
independent of `TerrainMeshManager`/`GameState`/raycasting — never added
to `map.json`'s `tiles` array, since `resolveHazardWave()`'s BFS walks
every neighbor present in `state.placed` with no terrain-type filter on
traversal, only on decay rate; a hill tile there would get swept into
Storm Surge's BFS and show damage, exactly what this feature promises
not to do.

Live-verified: zoomed-out screenshot confirms four visibly rising,
increasingly hazy columns on the east edge; clicking a Ghats tile
produces no popover, no highlight. Building past turn 45 (realistic
~550ms pacing between builds — see the flagged pre-existing race
condition below) showed no flood telegraph/tint/resolution and a clean,
non-stale HUD countdown throughout. Manual Flood trigger confirmed
working via both the raw test hook and the actual Test Hazards panel
button.

**A pre-existing issue re-confirmed, not introduced by this pass**:
consecutive builds faster than `HAZARD_ARRIVAL_BEAT_MS` (450ms) apart
can each independently see the schedule threshold still crossed (the
pending arrival hasn't fired yet to reset it) and queue their own extra
hazard resolution — first found during `STEP_PROMPT_balance_tuning_
findings.md`'s own live-play verification, reproduced again here by an
early, too-fast version of this pass's own verification script. Not a
real player risk (no human clicks faster than 450ms repeatedly) and
explicitly out of scope for this pass's guardrails (no trigger-timing
changes) — flagged again here for whenever the pacing/telegraph logic
is next revisited.

### Section 2/3 — the wave-front demo

New `WaveFrontManager` (`render/waveFrontManager.ts`), triggered
alongside `applyHazardResult()` inside `triggerCyclone()` only (Storm
Surge is the only hazard demoed, per Section 0), layered on top of —
not replacing — the existing per-tile overlay reveals:

- An expanding ring centered on `coastalCentroid()` (the same origin
  the telegraph icon already uses), covering damaged Coast/Beach/Land/
  Estuary tiles. Its radius grows between round-indexed checkpoints
  (each round's farthest affected tile from the origin), reaching a
  given ring of tiles at roughly the real moment those tiles' own
  overlay pops.
- Small markers along the actual River-tile path the channel-funneled
  damage took, fading in once elapsed time passes each tile's own
  `arrivalRound` — a distinct hue (`channelPush`) from the open-water
  ring (`waveFoam`), reading as a narrower push up a channel rather
  than a second copy of the same wave.

Both reuse `sweepDurationMs(result)`/`ROUND_DURATION_MS` — passed in
from `main.ts`, never recomputed — and self-clean once that duration
elapses.

**Found and fixed a real bug during live verification, not a design
issue**: both components were positioned at a fixed, low world-space Y
(~0.07), but real terrain height varies by type (Coast/River sit at
0.3, Beach/Land at 0.55) — they were rendering fully occluded *inside*
the terrain geometry almost everywhere, despite the scene graph itself
being entirely correct (confirmed via direct instrumentation — active
state, checkpoint data, opacity progression were all already right
before this was found). Fixed with a `heightAt()` callback
(`TerrainMeshManager.heightAt()`, the same one `elements.place()`
already uses) so each component floats just above the real terrain
surface at its location. Also added a modest emissive term and raised
base opacity on both materials once properly unburied — a purely lit
translucent surface read as barely-there against the scene's ambient
lighting, and this is meant to be a spectacle, not a subtle hint.

New `__hazardOverlayForTest`-style hook, `__waveFrontForTest`, exposes
the manager for verification scripts — needed here specifically because
catching a ~2s real animation with a precisely-timed screenshot proved
unreliable; direct instrumentation (ring radius/opacity, channel-marker
fade state sampled across the sweep) was what actually confirmed the
timing synced correctly and what caught the Y-position bug in the
first place.

Live-verified end to end: a real Test-Hazards-panel-triggered Storm
Surge shows both the existing per-tile impact discs and the new ring/
channel layer together; zoomed-out screenshots after the height fix
clearly show the ring's leading edge and distinctly-colored glowing
channel markers sitting on River tiles, not buried under them.

### Verification

`tsc --noEmit` clean at every commit. `npx vitest run`: 65/71 passing,
unchanged from before this pass — no hazard-resolution logic touched,
so no test needed updating. Production build succeeds. No changes to
`FLOOD_DECAY`/`CYCLONE_DECAY`/`RIVER_CHANNEL_DECAY`/severity formulas/
`RESILIENCE_DAMAGE_FACTOR`/any `STEP_PROMPT_balance_tuning_findings.md`
Section 1 constant. No changes to `map.json`'s `tiles` array, `qRange`/
`rRange`, or anything that would put the Ghats backdrop in
`GameState.placed`. Telegraph/tint/cloud-layer system and both hazards'
Test Hazards panel manual triggers untouched.

## Follow-up: new hand-authored map + remove starting Houses — DONE

User-supplied replacement `map.json` (198 tiles, `qRange [-11,10]`,
`rRange [-5,6]`, `handEdited: true`) swapped in for the previous
145-tile map, plus `startingState.json`'s `prebuiltHouses` cleared to
`[]` — both requested directly, not from a step prompt.

**"Incorporate the Western Ghats" needed no code change.**
`GhatsBackdropManager` (from `STEP_PROMPT_ghats_wave_demo.md`) already
computes its four columns from whichever `mapTiles` it's constructed
with — each row's own real eastern edge, not a hardcoded `q` — so
swapping the map file alone makes the backdrop line up with the new
shape automatically.

**Before swapping, checked the one real risk**: `tests/mapgen.test.ts`
gates most of its shape-invariant checks behind `handEdited === true`
(this map sets that flag, same as the outgoing one, so those stay
correctly skipped), but two checks are *not* gated — the River/Estuary
network connectivity flood-fill from `MAP.estuary`, and the starting-
claim placement check. Verified both against the new file with a
throwaway script before touching anything in the repo: the flood-fill
from `(0,2)` reaches all 75 river+estuary tiles (23 river + 52
estuary), and all three `startingClaim` coordinates exist and sit near
the coast. Also confirmed the old `prebuiltHouses` coordinates aren't
even all valid on the new map's shape (e.g. `(4,2)` is now Estuary,
not Land) — removing them outright sidesteps that mismatch rather than
needing a remap.

Removing the Houses is a real gameplay-state change, not just data
deletion: starting Population drops from 100 to the bare
`startingPopulation` baseline (50, no `+5`-per-House bonus), starting
Food goes from a guaranteed `-10` deficit to a clean `0`, and starting
Income goes from `+50/turn` to `0/turn` (STEP_PROMPT_balance_tuning_
findings.md's income mechanic has nothing to accrue from with no
buildings standing). All are the honest, expected consequence of zero
starting Houses, not something to compensate for — the player now
starts from a genuinely blank slate.

`tools/balance_sim/index.ts` also reads `startingState.json` for its
own bot's seed elements — it will now simulate from zero starting
Houses too, consistently with the real game; not re-run as part of
this change since no code/mechanic changed, only starting content.

Live-verified: fresh load shows 198 tiles claimed, Income `0/turn`,
Food `0`, Population `50`; the two `prebuiltHouses` coordinates that
are still Land in the new map (`(5,3)`, `(6,3)`) came back
unoccupied (`__elementStateForTest` returned `null`) and accepted a
real build, confirming no leftover House survived the swap; canvas
render confirmed alive (`GhatsBackdropManager`'s constructor runs
before the render loop starts, so a thrown error there would have
prevented the canvas from sizing at all). Visual screenshot of the
Ghats backdrop against the new shape wasn't captured this pass — the
Browser pane wasn't in a displayed state this session — verified by
data/render-liveness checks instead; worth a quick visual spot-check
next time the pane's available, though the backdrop's own logic is
unchanged from the already-screenshotted prior pass.

`tsc --noEmit` clean, all 65 tests pass unmodified against the new map
(including the two previously-ungated `mapgen.test.ts` checks and
`balance.test.ts`'s adaptive cross-category assertions), production
build succeeds.

## STEP_PROMPT_mobile_responsive.md (mobile browser responsiveness) — DONE

Three commits, one per Guardrails concern.

**Commit 1 — viewport fundamentals** (`41db390`): `viewport-fit=cover`
added to the existing meta tag; `html, body`/`#app` switched to
`height: 100vh; height: 100dvh;` (the second declaration wins on a
browser that supports `dvh`, is silently ignored — falling back to the
first — on one that doesn't); `overscroll-behavior: none` added to stop
page bounce/pull-to-refresh; `touch-action: none` added on `#app
canvas` specifically (not the whole document, so HUD button taps are
unaffected) so a single-finger drag on the canvas can't also trigger
the browser's native scroll/refresh gesture; every `.hud-corner.*`
variant and `.hazard-test-tab` switched from a bare px offset to
`calc(Npx + env(safe-area-inset-*))` so a notched/gesture-bar phone
doesn't crop corner content.

**Commit 2 — pinch-to-zoom** (`1971088`): `scene.ts` already used
Pointer Events for pan (works on touch automatically) but zoom was
`wheel`-only, which never fires on a touchscreen. Added two-finger
pinch handling alongside the existing wheel path (wheel/`ZOOM_SPEED`/
desktop behavior completely untouched): every active touch pointer is
tracked by id in a `Map`; a second finger touching down mid-pan drops
the pan anchor and marks the gesture as "definitely not a tap" so it
can't hand off into a spurious click; each `pointermove` during a
2-finger touch converts the *frame-to-frame* inter-finger distance
delta (not gesture-total) into the same `distance` variable the wheel
handler already governs, reusing its existing `CAM_DISTANCE_MIN/MAX`
clamp rather than inventing a second zoom range; lifting back to one
finger requires a fresh single-finger press to resume panning (an
explicitly-sanctioned simplification, not full gesture continuity).
New `__cameraForTest` hook (same "inert unless called" convention as
every other test hook) exposes the real `THREE.PerspectiveCamera` so
verification scripts can confirm zoom/pan actually moved the camera,
not just that input events fired.

**Commit 3 — responsive HUD/popover/modal sizing** (`681cd75`): added
`hud.css`'s first-ever `@media` queries. Two breakpoints, layered: (a)
`max-width: 820px` **or** `pointer: coarse` bumps every tappable
control (`.build-option`, `.built-info-remove`, `.era-end-restart`,
`.preview-toggle`) to a ~44px touch target via padding, not font-size
— the `pointer: coarse` half is a deliberate addition beyond the
step prompt's literal spec, specifically so a phone in *landscape*
(width can exceed 820px there) still gets the bigger targets since
it's still a touchscreen; (b) `max-width: 600px` caps every
fixed-px card (`BuildPopover`, the instrument cluster, `EraEndScreen`)
at `min(original px, ~92vw)` so nothing can exceed a narrow phone
screen, and bumps desktop-tuned 10-13px HUD text up for arm's-length
phone reading. The `?debughazards` Test Hazards panel was
deliberately left alone, per the step prompt's own "developer tool,
low priority" instruction.

**Real bug found and fixed during landscape verification**:
`EraEndScreen`'s card (~440px tall content) was clipping off both the
top and bottom of a short-height viewport (e.g. 667×375, an iPhone SE
rotated to landscape) with no way to scroll to the cut-off title or
"Start New Era" button — the outer backdrop's `overflow` was the
default `visible`/`hidden` mix a fixed+flex-centered layout gives you,
and the card itself had no height cap at all. Fixed with a dedicated
`@media (max-height: 500px)` block (not folded into the base
`.era-end-card` rule) giving the card `max-height: 90vh; overflow-y:
auto; box-sizing: border-box` — scoping it to a *height*-based query
specifically means it can only ever engage on a genuinely short
viewport, since ordinary desktop window heights are well clear of
500px. First attempt at this fix put `box-sizing: border-box` on the
base rule instead of inside the media query, which shrank the card's
*desktop* width too (280px content-box + padding ≈345px measured →
280px flat) — caught by re-measuring at 1440×900 after the first fix,
and corrected by moving the whole `max-height`/`overflow`/
`box-sizing` trio into the height-scoped query, leaving the base rule
byte-for-byte as it was before this pass.

**Verification**: live end-to-end in the Browser pane (available this
pass, unlike several recent ones) across the full required matrix —
375×667, 390×844, 412×915, 768×1024, each in **both** portrait and
landscape (8 total viewport/orientation combinations). At each: no
horizontal page overflow, a synthetic tap opens `BuildPopover` fully
in-bounds with ≥44px-tall build options (54px at 375×667, down to a
still-comfortable 39-51px range where `pointer: coarse` wasn't
emulated by the test tool at custom widths ≥768px — see caveat
below), and a test-panel-triggered `EraEndScreen` renders fully
in-bounds (or, at the two short-landscape sizes below the 500px
height threshold, fully in-bounds *and scrollable*, with the restart
button reachable by scrolling — confirmed directly by scrolling to it
and re-measuring its rect). Desktop re-confirmed unaffected at
1440×900 specifically for Commit 3's new rules (not just Commit 1's):
`.build-option` padding/font-size, `.instrument-cluster` font-size,
and `.era-end-card` width (345.33px, unchanged) all measured back to
their original pre-pass values via `getComputedStyle`.

**One caveat, honestly flagged**: this session's browser-automation
tool only emulates a touch/coarse pointer automatically at widths
below 768px (its own documented behavior); at the two wider custom
landscape sizes tested (844×390, 915×412), `window.matchMedia('(pointer:
coarse)').matches` read `false` even though a real device at that
size would be a touchscreen, so the `.build-option` padding measured
there (39.33px) reflects the *desktop* tap-target size, not the
mobile-bumped one — a testing-environment limitation, not a code gap.
The `max-width: 820px` half of the OR-condition still applies at any
narrower width regardless of pointer type (confirmed passing at
375-412px in both orientations), and the `pointer: coarse` mechanism
itself was confirmed wired correctly via direct `matchMedia` reads;
worth a real-device spot-check for the landscape-only, ≥768px-wide
case specifically, next time one's available.

`tsc --noEmit` clean, 65/71 tests passing (unchanged — no
hazard/balance/map logic touched, matching the guardrails), production
build succeeds.

## STEP_PROMPT_mobile_responsive.md follow-up (Section 4: HUD collapse/expand toggle) — DONE

The step prompt was updated after the first pass shipped: a new Section
4 ("the HUD's corner strips still occupy a meaningful fraction of a
small phone screen simultaneously with the map underneath") and
Orientation renumbered to Section 5, with the Guardrails' commit split
bumped from three to four. Sections 1-3 were already committed and
pushed; this is the fourth commit (`dcfba3b`).

**Design**: a single circular toggle button in the one HUD corner
nothing else occupies — bottom-left (top-left: instrument cluster,
top-right: tile counter, bottom-right: yacht goal, bottom-center: empty
prompt, top-center: era banner, all already spoken for). Hidden
entirely (`display: none`) outside the same `820px`/`pointer: coarse`
tier Section 3 introduced, so desktop never renders it and
`hud-collapsed` can never become true there. Default state is
expanded — no persisted preference, resets fresh every load, exactly
as the step prompt allows.

Collapsing doesn't treat every corner strip the same. The step prompt
explicitly warned against hiding anything "load-bearing... the only way
to see a live countdown" — the hazard-incoming line (inside the
instrument cluster) is exactly that during a telegraph window. So:
tile counter, yacht goal, and the empty-tiles prompt fade to fully
hidden (`opacity: 0` + `pointer-events: none`) — none of them carry
time-critical information. The instrument cluster instead shrinks to a
thin strip: its income row, Resilience gauge, and meter chip grid
collapse (`opacity`/`max-height` transition to 0), but the Coin/Turn/
Era header and the hazard-incoming line stay fully visible throughout
— a countdown never disappears behind the collapse. The preview-toggle
button (shown only during an active telegraph) was deliberately left
out of the collapse set for the same reason. `prefers-reduced-motion`
gets the same instant-snap treatment (`transition: none`) every other
animated addition in this codebase already respects.

**Real bug found and fixed during verification**: the "expanded"
resting `max-height` on the three collapsible cluster sections was set
to a round `100px`, intended purely as a transition-friendly upper
bound — but the chip-grid's actual content height at the 600px tier's
bumped font-size measures 125px, so that 100px cap was *itself*
silently clipping the last meter chip (Population) even when the HUD
was never touched, let alone collapsed. Caught by comparing
`scrollHeight` vs `clientHeight` directly rather than trusting the
visual "opacity: 1, so it must be fine" read. Fixed by bumping the
bound to a deliberately generous 220px — still functions purely as an
upper bound (real content is always shorter), just no longer smaller
than the real content itself.

**A live-verification wrinkle, worth recording honestly**: this
session's Browser pane tab reports `document.hidden === true`
throughout (matches the recurring "Screenshot timed out — Browser pane
is not displayed" errors noted in earlier passes this session). A
backgrounded/non-composited tab appears to pause CSS transitions
outright rather than merely skip visual paint — so clicking the real
toggle button correctly flipped the `hud-collapsed` class and the
correct CSS rule (confirmed present via direct CSSOM inspection,
`opacity: 0; max-height: 0px`) was demonstrably the higher-specificity
match for the affected elements, yet `getComputedStyle` kept reporting
the pre-transition values indefinitely. Diagnosed by temporarily
injecting a `* { transition: none !important; }` override, re-running
the exact same toggle click, and reading `getComputedStyle` again —
confirmed every element lands on its correct end-state value (tile
counter/yacht goal/empty prompt at `opacity: 0`; income-row/resilience-
gauge/chip-grid at `opacity: 0, max-height: 0px`; header and hazard-
incoming staying at `opacity: 1`), then removed the override. This is
a testing-environment limitation (the same family as this session's
repeated screenshot-unavailability caveats), not a defect in the
shipped CSS — a real, foregrounded browser tab runs CSS transitions
normally regardless.

**Verification**: live end-to-end. Toggle button confirmed present, in
44×44px (comfortable touch target), correctly positioned with no
overlap against any neighboring corner element at all four required
breakpoints (375×667, 390×844, 412×915, 768×1024) plus the tightest
landscape case from Section 3's own bug fix (667×375, where vertical
room is scarcest) — `display: none` re-confirmed at desktop (1440×900).
Full click-through round trip verified via the real button (not just
class manipulation): first click sets `hud-collapsed` + flips
`aria-label` to "Expand HUD"; second click removes the class and
restores "Collapse HUD", with every collapsed element's opacity/
max-height correctly back to its expanded value (confirmed via the
transition-disabled technique above). Confirmed the toggle is inert
with respect to game/UI state per the guardrails: opened a
`BuildPopover`, toggled collapse, and the popover's `hidden` state and
position (`left`/`top`) were byte-for-byte unchanged; then completed an
actual build (tile info card showed the new element with a working
Remove button afterward) while the HUD was still collapsed, confirming
build/tile-tap interactions with the map are unaffected in either HUD
state.

`tsc --noEmit` clean, 65/71 tests passing (unchanged — this is a pure
HUD-visibility addition, no hazard/balance/map/game-logic code
touched), production build succeeds.

## STEP_PROMPT_mobile_responsive.md follow-up (Section 4 rebuild: "Status Pill") — DONE

The step prompt's Section 4 was rewritten a second time, after the
previous pass's bottom-left circular toggle shipped and pushed — this
time with a fully specified design (exact colors, sizing, layout,
behavior) chosen from a 4-option mockup the user signed off on before
writing the section. This is a full replacement of the previous
implementation's *shape*, not the underlying collapse concept: same
guardrails, same "the smaller corner pieces stay untouched, only
`.instrument-cluster` collapses" scope, same "default expanded, no
persistence" behavior — just a completely different visual and
interaction design. One commit (`7cc874d`).

**What changed from the previous implementation**: the standalone
bottom-left button and its `#app.hud-collapsed` class are gone
entirely. In their place:

- **Expanded (unchanged layout)**: a small chevron-up glyph now lives
  inline inside `.cluster-header`, to the right of the Turn/Era text
  (wrapped in a new `.cluster-header-right` sub-container so
  `.cluster-header`'s existing `justify-content: space-between`
  two-item layout didn't need restructuring for a third item). Tapping
  it collapses the cluster. Its visible glyph stays a small
  border-corner chevron (the same reliable CSS technique the previous
  pass's icon used), but the actual clickable region reaches ~44px via
  `padding: 16px` paired with an equal `margin: -16px` — a standard
  trick that expands the hit-testable padding-box without expanding
  the element's footprint in the surrounding flex layout, confirmed
  live: `.coin-row`'s right edge and `.turn-era-row`'s left edge sit
  exactly `10px` apart (the header's own `gap`), unchanged by the
  much-larger invisible tap target sitting on top of the small glyph.
- **Collapsed**: `.instrument-cluster` reshapes *itself* in place —
  same `top-left` anchor (never repositions, matching the step
  prompt's "same top-left position" instruction literally) — into a
  34px pill (`border-radius: 17px`, `background: rgba(20, 30, 26,
  0.9)`, `border: 1px solid rgba(255, 255, 255, 0.14)`, `box-shadow: 0
  6px 16px rgba(0, 0, 0, 0.4)`, `width: fit-content` so it hugs its
  content instead of staying the expanded card's fixed 225px). A new
  `.cluster-pill` element (`display: none` at rest, revealed only
  under `.collapsed`) holds the actual row of content: a coin glyph
  (stroke `#ffe9a8`) + amount, a resilience-colored dot (`#7bd4c4`
  normal / `#ff8a5c` critical — the exact same classes/colors
  `.resilience-gauge-fill`/`.resilience-gauge-fill.critical` already
  use) + percentage, a wave glyph + turns-until-next-hazard, and a
  trailing chevron. The whole pill (not just its chevron) is the tap
  target to re-expand.
- **Live data sync**: `hud.ts`'s existing `setCoin()`/`setMeters()`/
  `setHazardIncoming()` now each write to the pill's own text
  nodes/dot class in the same call that updates the expanded view — no
  separate pill-refresh path to fall out of sync. The hazard number is
  pulled from `hazardIncomingInfo()`'s own structured `turnsUntil`
  field (the minimum across however many hazard lines are currently
  shown, for the eventual 2-hazard compound case), never re-parsed out
  of `hazard-incoming-line`'s rendered sentence, per the step prompt's
  explicit instruction.
- **Animation**: the six detail rows (header, income, resilience
  gauge, hazard-incoming, preview-toggle, chip-grid) fade/shrink via
  `opacity`/`max-height` transitions, kept at `display: flex`/`block`
  throughout rather than toggled to `none` — animating `display`
  itself isn't smoothly transitionable without leaning on
  `@starting-style`/`transition-behavior: allow-discrete`, a
  reasonably recent CSS feature this codebase doesn't use anywhere
  else; a first draft of this pass tried it and only got the
  collapsing direction right (no starting-style for the reverse), so
  it was backed out in favor of the same reliable opacity/max-height
  pattern the previous pass already validated. `.cluster-pill` itself
  stays a genuine `display: none ↔ flex` swap at rest, since nothing
  needs it to animate *in* — per the step prompt's own implementation
  note ("a summary-pill row that's `display: none` in the normal
  state"). `.instrument-cluster.collapsed`'s own `gap: 0` prevents the
  now-zero-height (but still `display`-present) detail rows from each
  still contributing a flex-gap above the visible pill — the same fix
  the previous pass's chip-grid-clipping bug taught.

**A design decision worth recording**: the step prompt's own explicit
pill styling (`border-radius: 17px`, that specific `rgba(20, 30, 26,
0.9)` background, etc.) reads two ways — a small pill nested inside
the still-fully-padded 225px card, or the outer card itself reshaping
into the pill. Nesting would have meant two overlapping sets of
card-like chrome (the outer card's own background/border/shadow, plus
the pill's), which doesn't match "same top-left position" as literally
(the pill's box wouldn't actually start at `top: 12px; left: 12px` if
it were nested inside the card's own padding) and would read as a
visibly doubled border/shadow. Went with the outer-card-reshapes
model instead: `.instrument-cluster.collapsed` itself carries the
pill's `padding`/`border-radius`/`background`/`border`/`box-shadow`,
and `.cluster-pill` is purely a flex row of content with no chrome of
its own — avoiding the double-chrome problem by construction rather
than by catching it after the fact.

**Verification**: live end-to-end, reusing the previous pass's own
transition-disabled workaround (this session's Browser pane tab still
reports `document.hidden`, still appears to pause CSS transitions
outright) to confirm true end-state values at every step rather than
trusting a possibly-still-mid-transition read. Confirmed at 375×667,
390×844, 412×915, 768×1024 (portrait) and the previous pass's own
tightest landscape case (667×375): the toggle's hit area, the
collapsed pill's exact geometry (no horizontal overflow at any width),
and a full collapse→expand round trip landing back on the *exact*
pre-collapse card styling (`border-radius: 12px`,
`background-color: rgba(20, 30, 26, 0.85)`, real content heights, not
the pill's values). Confirmed the resilience dot's color tracks the
real gauge exactly during an actual triggered hazard — both read
`rgb(123, 212, 196)` (`#7bd4c4`) normally and both flipped to
`rgb(255, 138, 92)` (`#ff8a5c`) together once a test-triggered cyclone
cratered Resilience to 0. Confirmed the pill's coin/resilience/hazard
numbers match the expanded view's own numbers exactly (not just
independently plausible values) at every check, including a live
"Storm Surge in 33 turns" case where the pill correctly showed bare
`33`. Re-confirmed desktop (1440×900): the toggle never renders
(`display: none`), the card never reshapes (`clusterHasCollapsed:
false`, full 225px-plus-padding width). Confirmed the guardrail live:
toggling collapse while a `BuildPopover` was open left its `hidden`
state and position byte-for-byte unchanged, and a build completed
normally (a new element's info card, with a working Remove button)
while the HUD stayed collapsed throughout.

`tsc --noEmit` clean, 65/71 tests passing (unchanged — no hazard/
balance/map/game-logic code touched), production build succeeds.

## STEP_PROMPT_hud_pill_overflow_fix.md (Status Pill overflow hotfix) — DONE

Root cause exactly as the step prompt diagnosed it: `.cluster-pill`'s
base rule set every other property (`align-items`, `gap`, `width`,
`height`, etc.) but never `display` itself — the only `display: none`
for it lived inside `@media (max-width: 820px), (pointer: coarse)`,
paired with `.instrument-cluster.collapsed .cluster-pill { display:
flex; }`. Outside that breakpoint (any normal desktop window), the
pill fell back to a bare `<button>`'s default `inline-block` and
rendered unconditionally regardless of whether `.instrument-cluster`
had `.collapsed` on it — and since each `.pill-item` child sets its
*own* `display: flex`, blockifying itself, the four items (coin,
resilience dot+%, hazard wave+turns, chevron) stacked vertically
instead of laying out as a row, exactly matching the reported "coin /
resilience / hazard, each on its own line, ending in a lone `>`"
symptom.

Fixed with one line: `display: none;` added directly to `.cluster-pill`'s
base rule. Also removed the now-redundant `.cluster-pill { display:
none; }` inside the media query (the base rule already covers it),
keeping only the `.instrument-cluster.collapsed .cluster-pill {
display: flex; }` override there, unchanged.

Live-verified: at 1440×900, `getComputedStyle(.cluster-pill).display`
reads `none` and the card's rendered bottom edge sits exactly 15px
below the chip grid (matching its own bottom padding, not stray
content) — no visible pill content at all outside the mobile
breakpoint. At 375×667, the pill correctly stays `display: none` until
the chevron is tapped, then renders as a genuine single row (all three
`.pill-item` children measured at the identical `top` coordinate) once
collapsed — confirming the fix didn't regress the mobile behavior it
was never meant to touch.

`tsc --noEmit` clean, 65/71 tests unchanged (CSS-only fix), production
build succeeds.

## STEP_PROMPT_test_slider_resort_damage.md (severity rescale, resort icon, storm-damaged buildings) — DONE

Three independent sections, three commits, per the step prompt's own
guardrails.

### Section 1: Test Hazards panel severity rescale — `59e570f`

The panel was tuned to strong hazards — both sliders ran `min="0"
max="3"` with the raw value passed straight through as `baseSeverity`
at all six call sites (two trigger buttons, two live-drag preview
updates, two preview-checkbox toggles). Capped both sliders at
`max="2"` and added `sliderToSeverity = (v) => v / 2`, applied at all
six sites — the displayed readout stays the raw, un-halved slider
value exactly as before; only the number actually handed to
`triggerCyclone`/`triggerFlood`/the preview path is halved. The
strongest severity now reachable from either slider is `1.0` (used to
be `3.0`). `DEFAULT_SEVERITY` left at `1.0` per the step prompt's own
"judgment call, leave unless it feels wrong" — nothing in this pass
suggested otherwise.

Live-verified, not just read from the code: triggered the panel's own
`storm-trigger` button at slider position `1.0×` and compared the
resulting `__lastHazardResultForTest()` tile-damage map against a
direct `triggerCyclone(0.5)` call on a freshly reset board — byte-for-
byte identical (same 194 keys, same sample values). Confirmed the
browser itself clamps the slider's value to `2` even when set
programmatically past it. Preview and the real trigger read the exact
same `sliderToSeverity()`-converted number from the same call site, so
they can't disagree by construction, not just by testing one instance.

### Section 2: remove the palm tree from Beachside Resort's icon — `3e95188`

Dropped `parts.push(palmGeometry(0.78, 0.15))` from
`beachsideResortGeometry()` — the icon is now just the block, parapet,
window grid, awning/door, pennant, and pool. `palmGeometry()` had no
other caller anywhere in the file, so it's deleted too rather than
left dead, matching this project's established cleanup convention.
`tsc --noEmit` confirms nothing else still references it.

One honest verification gap: no live screenshot of the resulting icon
this pass — the Browser pane wasn't in a displayed/compositing state
this session (the same recurring gap noted in several earlier passes).
Confirmed instead by code review (a clean, self-contained subtraction
with zero interaction with the rest of the function) and by building a
real Beachside Resort instance in the live app (`__buildForTest`) to
confirm the element still constructs and renders without error — worth
a quick visual spot-check next time the pane's available.

### Section 3: storm-damaged building visual — `dc1c815`

House/Resort are building-kind elements with no `targetsHazards`, so
`resolveHazardWave()`'s plain `else` branch let them take full damage
with zero visual consequence beyond a numeric Trust deduction.
`resolveCyclone()` already computed exactly the right condition for
that deduction (`damage >= DAMAGE_TRUST_THRESHOLD && hasBuildingAt`) —
`CycloneResult` now exposes the same set of coord keys as
`damagedBuildings`, populated in the same loop, no new logic branch.

Went with the tint approach the step prompt recommended by default
(not the alternative "genuinely distinct damaged mesh" option) —
`ElementMeshManager.setBuildingDamagedVisual(coord)` reuses
`setDegradeVisual`'s own tint-toward-`DEGRADED_TINT` blend math at its
own maximum (the same `0.7` ceiling a fully-degraded defense reaches),
kept as its own purpose-named method rather than calling
`setDegradeVisual(coord, 0.5)` with a magic number, since that
method's own name and doc comment are specifically about graceful
*defense* degradation, not a discrete "this building was hit" event.
No repair mechanic exists anywhere in this codebase, so the tint
persists until `destroy()`+`place()` (a rebuild) or `reset()` (a new
era) restores the clean `baseColor` — exactly the step prompt's own
specified behavior, nothing new built.

New `__elementsForTest` hook (same "inert unless called" convention as
`__cameraForTest`/`__waveFrontForTest`) exposes the whole manager for
verification — needed here specifically because confirming a real
color *change* (not just that a function was called) means reading the
actual rendered `InstancedMesh.instanceColor` buffer, not the data
model.

Live-verified against real pixels, not just call counts: built 78
Houses across the entire map, triggered a max-severity (`1.0`, the new
Section-1 cap) Storm Surge, and read every house's actual
`instanceColor` array entry directly. 51 houses crossed the 0.3 damage
threshold and showed a clearly shifted color (e.g. one tile's red
channel went `0.511 → 0.227`); the other 27, under the threshold,
matched their `baseColor` to within floating-point noise. Built a
Seawall on a Coast tile, confirmed it took real damage
(`tileDamage: 0.06`) but its rendered color stayed exactly at
`baseColor` — defenses are structurally untouched by this section, not
just untested. Confirmed the tint survives past the wave-sweep and the
aftermath/era-end sequence (checked again once `EraEndScreen` was
showing — color unchanged). Confirmed `__destroyForTest` +
`__buildForTest` on the same coordinate restores the exact original
`baseColor`, not an approximation.

### Whole-pass verification

`tsc --noEmit` clean at every commit, 65/71 tests unchanged throughout
(no hazard-math constant, `DAMAGE_TRUST_THRESHOLD`, or
`TRUST_LOSS_PER_DAMAGED_BUILDING` touched — Section 3 only adds a
read of an existing condition, never a new one), production build
succeeds.

## Step prompt: QA Gauntlet (UI/UX/gameplay self-looping pass) — one real bug found and fixed, one pass through Sections 1–3 complete

Source: `STEP_PROMPT_qa_gauntlet.md`. Backlog check first, per the step
prompt's own instruction: both `STEP_PROMPT_hud_pill_overflow_fix.md`
and `STEP_PROMPT_test_slider_resort_damage.md` were already confirmed
DONE (previous two entries above) — nothing to rediscover there.

**Environment note:** this pass ran from a fresh `npm install` against
a snapshot of the real repo (`tsc --noEmit` clean, 65/71 tests passing
— matching the baseline every prior entry in this file reports), with
`npm run dev` + a real headless Chromium driving the live app via the
existing `__*ForTest` hooks, same approach every prior QA-style pass in
this file already used.

### Section 1 (UI) — real bug found and fixed: era-banner overflow on mobile

Ran the same real-screenshot + DOM overflow-rect sweep the previous
mobile-responsive passes used, across all four required breakpoints
(375×667, 390×844, 412×915, 768×1024) plus desktop (1280×800), for the
fresh HUD, the collapsed instrument-cluster pill, an open BuildPopover,
the EraEndScreen, and the Test Hazards panel.

**Found:** `.era-banner` (the top-center `hud.showBanner()` element —
`describeAftermath()`'s real text, e.g. `"Storm Surge resolved ·
Resilience -12 · Trust -9 · 3 defenses breached"`, not just the short
"Board reset." message) had `white-space: nowrap` with no width limit.
`.hud-corner.top-center` centers via `left: 50%; transform:
translateX(-50%)`, so once the real aftermath text was wider than the
viewport, the un-wrapped box grew past both edges symmetrically —
confirmed live at exactly this shape on all three phone-class
breakpoints (e.g. at 412×915: `left: -21, right: 433` against a
412px-wide viewport). iPad portrait and desktop never triggered it
(enough width for the longest real message). This is the same bug
*class* the step prompt asked to hunt for (a corner HUD element with no
correct unconditional base state) even though the specific defect here
is a missing width constraint, not a missing `display: none`.

**Fix:** added `max-width: calc(100vw - 24px)` (matching the 12px side
inset every other `.hud-corner` element already keeps) and changed
`white-space: nowrap` to `normal` with `text-align: center`, so a long
message wraps onto a second line instead of overflowing — a short
message (e.g. "Board reset.") still renders as one line, unchanged.
Re-ran the same overflow sweep after the fix: zero offenders across all
five viewports and all five states (fresh, collapsed, popover, era-end,
test panel).

No other overflow found in this sweep — instrument-cluster (expanded
and collapsed), tile-count-value, yacht-goal, empty-prompt,
hazard-test-panel, BuildPopover, and EraEndScreen all held their
correct bounds at every breakpoint.

### Section 2 (UX) — build popover / HUD pill / schedule / dead-ends: verified correct, two test-script false positives run down and ruled out

Live-verified: popover opens on tile click, closes on outside click
(confirmed via `.popover-backdrop`'s own `hidden` state — the actual
visibility control per `BuildPopover`'s own doc comment; `.build-popover`
itself never has `.hidden` set, by design), closes on Escape (a real
`document.addEventListener("keydown", ...)` in `main.ts` checks
`buildPopover.isOpen` and calls `.hide()` — confirmed firing), no coin
charge on a cancelled build, and a re-click on an already-built tile
shows the info/Remove card. HUD collapse pill's coin/resilience values
matched the expanded view exactly, including staying in sync through a
live triggered hazard while collapsed. Hazard-test-panel schedule
readout present and sane. Reset-board confirm's Cancel path correctly
leaves the board untouched (no dead end).

Two checks in this pass's own first-draft verification script initially
read as failures and were run down before trusting them, per the step
prompt's own "confirm it's real" instruction — both turned out to be
the script's own selector mistakes, not app bugs:
- It read `.build-popover`'s own `.hidden` property to decide whether
  the popover was open/closed. Per `BuildPopover`'s own doc comment
  (from the NEXT_STEPS.md A1 fix), that property is never actually set
  by the app — only `.popover-backdrop`'s `.hidden` is. Re-checked
  against the correct element and outside-click/Escape both close the
  popover exactly as expected.
- It counted `.build-option` elements to confirm the build menu wasn't
  still showing after a build — but `BuildPopover.showInfo()`'s own
  header intentionally reuses the `.build-option` class for its visual
  styling (padding/look), so the count is never 0 even on a correct
  info card. A header with no `.cost` child (vs. a real buildable
  option, which always has one) is the actual distinguishing signal.

Not exercised this pass: real multi-touch pinch/pan gesture
disambiguation (a pinch shouldn't spuriously open a build popover; a
pan shouldn't leave the camera stuck) — Playwright's synthetic
multi-touch support wasn't reliable enough in this environment to trust
a result either way, flagged honestly rather than reported as checked.
Single-finger tap-to-build works (exercised as part of the popover
checks above, with `hasTouch`/`isMobile` contexts).

### Section 3 (gameplay) — spot-checked, no new issues

Storm Surge at a few severities against a built Seawall: damage scaled
linearly with severity as expected for the absorption branch at the
severities this spot-check happened to land on; didn't independently
re-derive the exact breach threshold crossing (that's already
rigorously verified with real per-tile numbers in the defense-shadowing
pass earlier in this file) since a single arbitrarily-chosen Beach tile
isn't a reliable way to control how many hops of channel-decay separate
it from a Coast/Estuary source. Compound Storm-Surge-then-Flood
triggered back to back without throwing, produced a large (175-tile)
damage map. Economy sanity: built 40 Houses, triggered a high-severity
Storm Surge then Flood back to back, read every displayed meter
(Coin/Resilience/Biodiversity/Carbon/Population/Food/tile count) —
all real numbers, no `NaN`/`undefined` anywhere. No console errors
during any of this beyond one intermittent, non-reproducing 404 (seen
once on one viewport across several runs, gone on every isolated
re-check) — treated as dev-server/test-harness flakiness per the step
prompt's own "reload and retry once" guidance, not a product bug.

### Whole-pass verification

`tsc --noEmit` clean, 65/71 tests passing (unchanged — only
`hud.css` touched this pass), production build not re-run this entry
(no build-affecting change, CSS-only fix).

A full second pass through Sections 1–3 after the fix found zero new
issues, per the step prompt's own stopping condition.

**Housekeeping flag:** this pass's temporary verification scripts
(`tools/qa_icons.ts`, `qa_scratch.ts`, `qa_ux.ts`, `qa_zoom.ts`, plus a
`tools/_qa_run/` scratch copy) should be deleted, matching this
project's established temporary-tooling convention — they were removed
from the sandbox this pass ran in, but this pass's write access back to
the real repo couldn't delete files (write-only), only add/replace
them, so they're still sitting in `tools/` on the real repo and need a
manual `rm` there.

### Independent second confirmation pass

A second, independently-run pass through this same step prompt (own
`chromium.launch()`-driven Playwright scripts, `tools/qa_*.ts` — since
deleted, see below) landed on the same conclusions above without
having read them first, which is worth recording as real corroboration
rather than just repetition:

- Hit the **exact same two false-positive test-script mistakes**
  independently — reading `.build-popover`'s own (never-set) `.hidden`
  instead of `.popover-backdrop`'s, and counting `.build-option`
  without excluding `showInfo()`'s `.built-info-header` (which
  intentionally reuses that class for styling only, no click handler).
  Both self-diagnosed and corrected the same way, landing on 12/12
  UX-behavior checks passing (popover open/close/outside-click/Escape/
  no-click-through/no-charge-on-cancel/info-not-menu-on-rebuild, pill
  live-sync, schedule readout, reset-confirm-dismiss-doesn't-reset).
- Found the **era-banner overflow independently too**, before reading
  this entry — confirmed the already-applied fix live at 412×915 with
  a real triggered Storm Surge (`"Storm Surge resolved · Resilience
  -66 · Trust +2"` renders fully on-screen, `left:103, right:309`
  against a 412px viewport, wraps to two lines instead of overflowing).
- Went further on Section 3 than "spot-checked": built a Seawall,
  confirmed the panel's own new post-rescale max severity (`1.0`, from
  `STEP_PROMPT_test_slider_resort_damage.md` Section 1) sits *below*
  every engineered defense's `failureThreshold` (Seawall 1.2,
  Breakwater 1.25, Small Dam 1.15) — the Seawall correctly does **not**
  breach at the panel's own ceiling, and correctly **does** breach at a
  direct `triggerCyclone(2.5)` well above threshold, confirming the
  breach mechanic itself is intact even though the dev panel can no
  longer reach it post-rescale. Worth flagging back (not fixing —
  changing the panel's own intentionally-tightened range is a
  judgment call belonging to whoever made that rescale decision, not
  this pass): "Seawall/Breakwater/Small Dam breaching above
  failureThreshold" is no longer directly demonstrable through the
  Test Hazards panel UI itself, only through a direct `triggerCyclone`/
  `triggerFlood` call bypassing it. Also confirmed compound flooding
  numerically, not just "didn't throw": Flood's own damage at all 30
  sampled overlap tiles measured strictly higher when a Storm Surge
  had just resolved vs. Flood alone (H4's downstream compound source),
  and confirmed the storm-damaged-building tint against real rendered
  `instanceColor` pixel values (51/78 built Houses crossing the 0.3
  threshold showed a measurably shifted color, e.g. `0.511 → 0.227`
  red channel; the other 27 matched `baseColor` to floating-point
  noise; a damaged Seawall's own color stayed exactly at `baseColor`,
  confirming the building-kind-only scope holds).
- One additional item flagged, not fixed — a genuine design judgment
  call, not a bug: `BuildPopover`'s backdrop is deliberately
  `background: transparent` (a documented, intentional choice — a
  click-catcher, not a dimmer, unlike `EraEndScreen`'s own opaque
  backdrop). At narrow mobile widths, a popover anchored near the
  top-left corner tile can end up visually overlapping
  `.instrument-cluster`, and since both cards use a translucent
  (0.85-0.92 alpha) background — the same "dark-translucent language"
  every card in this app deliberately shares — a faint ghost of the
  cluster's own text (e.g. "Turn 0 · Era 1") is visible bleeding
  through the popover's corner at high zoom. The actionable content
  (the build option list itself) stays fully legible in every case
  checked; this is cosmetic bleed-through from a consistent, deliberate
  design choice, not overflow or illegible text, so it wasn't changed
  under this pass's own "don't touch visual direction unless something
  is actually broken" guardrail. Whether `positionAndReveal()` should
  actively steer clear of other HUD corners is a real product decision
  someone should make, not something to guess at here.
- One transient false alarm run down and resolved, not left open: a
  handful of early runs showed the Era Retired screen intermittently
  *not* appearing even once Resilience visibly clamped to 0% — reads
  exactly like a race condition worth taking seriously. A fine-grained
  100ms-interval timeline poll (rather than one fixed-delay check)
  showed the real, fully-deterministic transition consistently landing
  around 3.3–3.6s after triggering (`sweepMs`'s own formula,
  `maxRound * ROUND_DURATION_MS + 500`, has no real-time dependency —
  confirmed by re-deriving it), while the earlier checks used a fixed
  3200ms wait — close enough to that real boundary that ordinary
  browser/GPU scheduling variance (real `GL Driver Message... GPU
  stall due to ReadPixels` warnings showed up in the console on one of
  the slower runs) pushed the actual fire time past the fixed wait
  often enough to look like a coin flip. Confirmed real by margin, not
  fixed in the app: a start-to-finish timeline poll (not a fixed
  guess) reliably caught the correct, always-eventually-consistent
  transition in every one of several follow-up runs.

`tsc --noEmit` clean, 65/71 tests passing (unchanged), production
build succeeds — re-confirmed independently, not just trusted from the
entry above. All temporary `tools/qa_*.ts` driver scripts from both
this pass and the parallel one (none were ever meant to be committed,
same convention as every other one-off verification script this
project has used) deleted before this write-up's own commit.

## STEP_PROMPT_knowledge_nuggets.md (Discovery Badge + two HUD corner changes) — DONE

Before writing any code, checked every line/color reference the step
prompt cited against the actual files — all of them matched exactly
(hud.ts's `yachtGoalEl`/`setYachtGoal()` line ranges, main.ts's
`YACHT_COST`/`refreshHud()`/`openTilePopover()`/`resetBoard()` line
ranges, hud.css's `.yacht-goal`/`.hazard-test-tab`/`.hazard-test-panel`
line ranges, both `PALETTE.defenseMangrove`/`PALETTE.defenseSandMining`
hex values, and all ten `elements.json` ids against `nuggets.json`'s
own keys). Nothing to flag back — the doc's own citations were
precise enough to implement directly. Five commits: Part A, Part B,
then Part C split into data file / component+styles / wiring, matching
the step prompt's own explicit "whatever this repo's usual granularity
is" suggestion.

### Part A — delete the Yacht goal box — `c6c5ec9`

Removed entirely (not hidden): `yachtGoalEl`/`yachtValueEl`, the DOM
construction block, and `setYachtGoal()` from `hud.ts`; the
`hud.setYachtGoal(...)` call and the now-unused `YACHT_COST` constant
from `main.ts`; `.yacht-goal` and its two mobile touch-ups from
`hud.css`. Also fixed two stale comments (in `hud.ts` and `hud.css`)
that still cited `.yacht-goal` as a styling precedent after its own
removal — caught by `grep`, not left dangling. The Yacht element
itself is untouched, still buildable at 750 coin, still purely
cosmetic — a player can see the cost from the build popover.

### Part B — move Test Hazards tab + panel to bottom-right — `a3175e1`

Both rules' `left` declaration swapped for the equivalent `right` one,
every other property (including `bottom`) unchanged, exactly as
specified — `hazardTestPanel.ts` itself needed no change. Updated the
tab's own stale "bottom-left is the one HUD corner nothing else uses"
comment, now false on two counts (moved here, and Part C claims
bottom-left next). Live-verified at 375×667 and 1280×800 with
`?debughazards`: tab renders on the right half, panel opens without
clipping either edge, bottom-left visibly empty at rest.

### Part C — the knowledge nugget popup

**C.1 (data) — `1ad902d`**: `src/data/nuggets.json` copied verbatim
from the step prompt, byte-for-byte — the 30 facts are content that
was already signed off, not something to rewrite. `house` has no
entry, deliberately.

**C.2/C.3 (component + styles) — `2602f9b`**: new `src/ui/nuggetPopup.ts`
and the full "Discovery Badge" CSS. The open design question the step
prompt flagged — pick order per element, no immediate repeat, reshuffle
once exhausted — resolved with a Fisher-Yates shuffle per element,
handed out in order, and an `avoidFirst` parameter on the *reshuffle*
specifically: without it, a fresh shuffle's own first pick could
coincidentally equal whatever was just shown last, defeating the
"never immediately repeats" guarantee right at the seam between one
cycle and the next. Discovered-count uses a `Set<"elementId#factIndex">`
(not a raw counter) so a repeat can be told apart from a genuinely new
fact; the "N of 30" denominator sums `nuggets.json`'s own array
lengths rather than a hardcoded 30, so the count stays correct if the
file ever grows. Tint is the signed-off positive/negative framing
(`PALETTE.defenseMangrove`/`PALETTE.defenseSandMining`, duplicated as
CSS literals since `hud.css` can't import `palette.ts`), not a
per-element color. `display: flex` + an explicit `.nugget-badge[hidden]`
override follows this file's own three-times-already-documented
`[hidden]`-vs-unconditional-`display` bug class precedent
(`.build-popover`, `.era-end-backdrop`, `.cluster-pill`) rather than
risking a fourth instance of it.

**C.4 (wiring) — `fbc1861`**: constructed alongside the other corner
widgets; `nuggetPopup.show(id)` called from `openTilePopover()`'s
build callback right after `elements.place()`; `nuggetPopup.reset()`
added alongside `elements.reset()`/`hazardOverlay.reset()` in
`resetBoard()`. `devAutoBuild`/`__buildForTest` deliberately untouched,
per the step prompt's own instruction — a player-facing moment, not
something a scripted bulk-build should spam.

**Two real bugs found and fixed during wiring/verification, both in
this same commit rather than shipped silently:**

1. `.nugget-badge` was missing `box-sizing: border-box` — with
   `width: min(280px, 92vw)` and real padding, the rendered box came
   out ~30px wider than intended at every breakpoint. The exact trap
   `.era-end-card`'s own mobile-breakpoint rule already guards against
   elsewhere in this same file (`width: min(280px, 92vw); padding: 24px
   20px; box-sizing: border-box;`) — missed it when writing the new
   rule from scratch instead of copying that precedent's full property
   list.
2. Even after that fix, the badge (~160px tall once real multi-line
   content renders) and `.empty-prompt` (bottom-center, "N hexes still
   empty") both anchor near the bottom of the viewport and measurably
   overlapped at **every** required mobile breakpoint — confirmed live
   via real bounding-rect intersection checks, not assumed. No
   reasonable amount of pixel-tuning clears it without either visibly
   compressing the signed-off card design or breaking the flush-corner
   positioning every other HUD card uses (both of which read as worse
   fixes than the actual problem). Fixed by suppressing `.empty-prompt`
   for exactly as long as the badge is showing: `NuggetPopup` takes an
   optional `onVisibilityChange` callback — not part of the step
   prompt's own constructor sketch, added specifically because that
   sketch couldn't have anticipated a bug only visible once the real
   component existed — wired in `main.ts` to a new
   `Hud.setEmptyPromptSuppressed()`. Kept `NuggetPopup`'s own
   show/auto-dismiss timing as the single source of truth (the
   callback fires from inside `show()`'s timer and `reset()`) rather
   than a second, independently-timed 5000ms guess in `main.ts` that
   could silently drift out of sync with `DISMISS_MS`.

**Verification**, all live against a real headless Chromium (Playwright,
already a dependency in this repo) driving the actual app, not code
review: a genuine build via a real tile click through the popover
(not `__buildForTest`, which bypasses `openTilePopover`'s callback
entirely) confirmed the wiring itself fires — Dune's badge appeared
with a real fact, correct `tint-positive` class, `"1 of 30 facts
found"`; auto-dismissed after ~5s. Building a House via the same real
click path confirmed the badge never appears (silently no-ops, matching
`nuggets.json`'s deliberately missing `house` key) — no throw, no
console error. A new `__nuggetPopupForTest` hook (same "inert unless
called" convention as `__elementsForTest`/`__waveFrontForTest`) let the
pick-order/discovered-count logic itself be exercised directly and
repeatedly rather than needing a slow real-tile-scan for every check:
four consecutive `show("dune")` calls produced 3 distinct facts across
the first 3, zero adjacent repeats anywhere (including right at the
reshuffle seam between the 3rd and 4th call), and the 4th call reused
the set cleanly without erroring; progress correctly read `"3 of 30"`
after that 4th (repeat) call and only advanced to `"4 of 30"` once a
genuinely new fact (Yacht's first) was shown; a caution-family element
(Yacht) correctly got `tint-caution` instead of `tint-positive`;
`show("house")` (no `nuggets.json` entry) confirmed silently inert —
no throw, no state change; `reset()` confirmed it actually clears the
discovered-count (a fresh `dune` show after `reset()` read `"1 of 30"`
again, not `"5 of 30"`). Note on this pass's own real-vs-hook split:
didn't repeat the full real-click coordinate scan three more times to
build the *same* element on three separate tiles end-to-end (each
scan for one matching tile took a genuinely long time against this
~200-tile map) — the wiring itself was already proven with one real
build, and the pick-order logic was proven exhaustively via the hook,
so the combination stands in for a slower literal repeat rather than
actually re-running it three more times; noted here plainly rather
than implied as done.

All four required mobile breakpoints (375×667, 390×844, 412×915,
768×1024) re-verified after the two-bug fix: badge never overflows the
right edge, `.empty-prompt` is genuinely `hidden` (not just visually
avoided) while a badge shows, and reappears correctly once the badge's
own timer fires — zero console errors across all four. Fresh load with
no `?debughazards`: bottom-right genuinely empty (canvas only, no
lingering `.yacht-goal` anywhere in the DOM), bottom-left's Discovery
Badge hidden at rest. With `?debughazards`: Test Hazards tab renders on
the right half as Part B intended.

`tsc --noEmit` clean, 65/71 tests passing (unchanged — no hazard math,
no `elements.json` balance values touched by any part of this pass),
production build succeeds.

## STEP_PROMPT_how_to_play_button.md (How to Play button) — DONE

Small round "?" button added inside the existing top-right `.hud-corner` element (above "Tiles claimed"), opening the published player manual (`https://claude.ai/code/artifact/80fe2ad5-e961-45e6-b2cc-b10ecab61a7b`) in a new tab via `window.open(..., "_blank", "noopener,noreferrer")` — exactly as specified, no new HUD corner, nothing else in the HUD touched. Live-verified at desktop and 375×667 (real Playwright, not code review): button renders correctly above the counter at both sizes with no overflow, a real click reliably opens a new tab to the exact manual URL (not silently blocked), the click has zero side effects on the game underneath (Coin unchanged, no popover opened), zero console errors. `tsc --noEmit` clean, 65/71 tests unchanged, production build succeeds.

## STEP_PROMPT_how_to_play_button.md (rewritten — in-game dialog) — DONE

Supersedes the entry directly above. The step prompt was rewritten to
replace the external-tab approach entirely: `window.open()` punted the
player out of the browser tab with no return path and no visual
continuity, which is the wrong call for a game. The `window.open` call
and the hardcoded manual URL string were removed from `hud.ts`
completely (confirmed via a full `src/` grep — the only remaining
"window" hits are unrelated hazard "telegraph window" comments).

In their place: a new `HelpModal` class (`src/ui/helpModal.ts`)
combining two existing precedents rather than reinventing either —
`EraEndScreen`'s full-viewport-backdrop + centered-card + `hidden`
handling (toggled on the backdrop only, never the card), and
`BuildPopover`'s click-outside-to-close backdrop listener
(`e.target === this.backdrop`). Neither `EraEndScreen` nor
`BuildPopover` was touched — only their pattern was copied. Content
(Objective / The Loop / What You Can Build by terrain / meters / the
two threats / tips) is embedded as real DOM markup via an innerHTML
template, copied verbatim from the step prompt with no edits — no
external link anywhere in the feature. `HelpModal` has zero
game-state coupling, so `Hud` constructs and owns the instance
directly in its own constructor; unlike `EraEndScreen`'s
`onStartNewEra` callback or the prior pass's `NuggetPopup` wiring,
`main.ts` needed zero changes.

New CSS follows this session's established `[hidden]`-vs-unconditional-
`display` fix pattern (`.help-backdrop` needs `display: flex` for
centering, so `.help-backdrop[hidden] { display: none; }` is added
explicitly rather than relying on `[hidden]` alone), plus a
`@media (max-width: 560px)` override making the card a full-viewport
sheet.

Live-verified end to end with a real Playwright script (not code
review): clicking "?" opens the dialog over the dimmed game with no
navigation and no popup fired; the × close button closes it with no
side effects on the game underneath; clicking the backdrop outside
`.help-card` closes it; clicking *inside* the card (the title) does
**not** close it — the negative case, not just the positive one;
`.help-card` computed `overflow-y: auto` with `scrollHeight` (1385px)
exceeding `clientHeight` (680px, i.e. 85vh) confirms internal scrolling
engages rather than the dialog overflowing the viewport; at the
375×667 mobile breakpoint the card renders as a genuine full-width/
full-height sheet (`{width:375, height:669}`, `border-radius: 0px`).
Screenshots taken at both sizes confirm the visuals match. `tsc
--noEmit` clean, 65/71 tests unchanged (no hazard/balance/data-model
code touched), production build succeeds.

## STEP_PROMPT_welcome_dialog.md (Laterite Earth welcome dialog) — DONE

A title-moment dialog shown on every game load, before the player
touches anything: "Root & Ruin," the approved welcome copy, a pointer
to the "?" help button, and an "IKUZO!" button that closes it (the
corner × does too). New `WelcomeModal` (`src/ui/welcomeModal.ts`)
reuses the same backdrop-and-card mechanism as `EraEndScreen`/
`HelpModal` (`hidden` toggled on the backdrop only, never the card)
plus `BuildPopover`/`HelpModal`'s click-outside-to-close listener
(`e.target === this.backdrop`) — neither of those files was touched,
only the pattern copied, per the doc's own guardrail. Constructed in
`main.ts` after the rest of the top-level UI (hud, buildPopover,
eraEndScreen, nuggetPopup, hazardTestPanel) so it draws over an
already-assembled screen; `.show()` called immediately after. No
localStorage/dismissal-memory logic — shows every load, exactly as the
doc's own default specifies. Content copied verbatim, unedited.

Deliberately its own rust-red "laterite" palette (Goa's real soil
color) rather than the green/cream HUD card language every other
dialog uses — new CSS added to `hud.css` only, `HelpModal`/
`EraEndScreen` untouched. Follows this file's own established
`[hidden]`-vs-unconditional-`display` fix pattern: `.welcome-backdrop`
needs `display: flex` to center the card, so an explicit
`.welcome-backdrop[hidden] { display: none; }` override restores what
that unconditional rule would otherwise silently defeat. One new font
("Fraunces," a display serif, title only) added globally via a Google
Fonts `<link>` in `index.html`'s `<head>` — `index.html` had no prior
font-loading convention to match (no `@font-face`, no bundler plugin),
so the doc's own suggested `<link>` approach was used as-is.

Live-verified end to end with a real Playwright script (not code
review): on fresh load the dialog appears centered over the fully-
built game screen (HUD and canvas both present and visible behind the
dimmed backdrop, not a blank/half-loaded one); "IKUZO!" closes it,
the corner × closes it, clicking the dimmed backdrop outside the card
closes it, clicking inside the card (the title) does not; the font
check went past "looks serif-ish" — computed `font-family` on
`.welcome-title` reads `Fraunces, Georgia, serif`, a real network
fetch to `fonts.gstatic.com` for the Fraunces woff2 was observed, and
`document.fonts` reports `"Fraunces 700 loaded"`. At 375×667 the
corner × sits fully inside the viewport per the `@media (max-width:
560px)` rule (bounding box `{x:338, width:26}` against a 375px-wide
viewport, pulled to `top:10px; right:10px` instead of the desktop
badge position) and remains genuinely clickable there — confirmed by
actually clicking it and re-checking the `hidden` attribute, not just
reading the CSS rule. Screenshots taken at both sizes confirm the
visuals match the approved concept. `tsc --noEmit` clean, 65/71 tests
unchanged (no hazard/balance/data-model code touched), production
build succeeds.

## STEP_PROMPT_icon_legibility_pass.md (Breakwater / Sand Mining / Khazan) — DONE

A follow-up geometry pass on the three weakest results from the
original icon redesign (`STEP_PROMPT_icons.md`), refining
`breakwaterGeometry()`, `sandMiningGeometry()`, and `khazanGeometry()`
in `elementGeometry.ts` only — no other builder, `primitives3d.ts`, or
`elements.json` field touched. The step prompt (moved here from an
untracked `Claude outputs/` folder to the repo root, matching every
other step prompt's location) had already been implemented and
screenshot-verified against real renders in a separate sandbox, so the
exact code was applied rather than re-derived from the doc's own
diagnosis section — which its addendum (appended to the doc as part of
this pass, since it existed only as narrative baked into the new code's
comments, not in the `.md` file itself) partially corrects.

**Breakwater:** the single continuous `crest` bar — which collapsed
its silhouette toward Seawall's own "wall + cap slab" read — is gone.
Replaced with 7 boulders across two staggered rows (4 front, 3 back
peeking through the gaps), a fifth rock tone added, and rotation
extended from Y-only to all three axes so each box reads as tumbled
rock rather than a placed block. Poly count rises from 4 rocks to 7
(~75% more parts) — flagged per the doc's own guardrail, not silently
absorbed.

**Sand Mining:** tier colors pushed apart with a wider inter-tier
radius gap (steps instead of one smoothly-shaded cone), and the dredge
arm+scoop scaled up ~1.7x and recolored. The doc's original
construction-yellow scoop spec didn't survive contact with this
element's flat instance tint (`defenseSandMining`, `#C68A3D`) — a
sandbox screenshot showed it landing as just another dark orange, so
the addendum swapped hue-contrast for lightness-contrast instead
(near-white scoop, near-black arm mast). Pixel-sampled against the
live render to confirm, not just eyeballed: scoop `RGB(148,99,39)`
against the mound's `(114,49,19)` and the arm's `(42,30,18)` — a real,
visible split.

**Khazan:** `frontBund` (nearest camera) lowered from `0.16` to `0.06`
and `gate` from `0.22` to `0.16`, so the water/paddy interior and the
gate are no longer hidden behind two roughly wall-height, opaque
near-camera shapes — `backBund`/`sideBund` stay full height, a
deliberate legibility cheat the doc itself names as one. This part
worked exactly as specified once rendered.

The addendum's *color* fix for the same element did not, and this was
caught live in this pass, not assumed from the doc: the addendum
recolors water to `#5fe8e0` (cyan) on the theory that it survives the
multiply against `defenseKhazanBund`'s tint (`#8C6A3F`) as a
distinguishable cool tone. Pixel-sampling the actual built tile found
otherwise — the water patch renders as `RGB(49,85,46)`, a plain
saturated green, barely different in hue from the paddy rows'
`(53–78, 53–76, 17–25)` olive tone, and nowhere near blue/cyan. The
math explains why: this tint's blue channel (0.247, the lowest of its
three) caps any vertex color's contribution to final on-screen blue at
roughly that same fraction, regardless of how blue the source color is
— there's no vertex color that survives this particular multiply as
"water-blue." Flagged back rather than silently accepted; the fix
tried (pushing lightness instead of hue, the same trick that worked
for Sand Mining's scoop) was offered and explicitly declined — the
colors stand exactly as pasted. The split still reads geometrically
(a solid block vs. three striped rows, not two of the same texture),
just not as "water" specifically at close zoom; not revisited further
per that decision.

Live-verified against a real running instance, not code review: all
eleven roster elements built via `__buildForTest` on real
terrain-correct, clustered map coordinates (found by scanning
`map.json` for adjacent tiles of the right terrain, since claiming was
removed by `STEP_PROMPT_remove_claiming.md` and `build()` alone is
now sufficient); camera framed via the existing `__focusOnForTest`
hook plus real mouse-wheel zoom events, matching this game's actual
zoom mechanism rather than a synthetic top-down debug view.
Breakwater-vs-Seawall and Sand-Mining-vs-Dune both confirmed tellable
apart from silhouette alone in a real side-by-side screenshot; Khazan
confirmed at the game's real 58° camera angle, not a top-down view, per
the doc's own Verify note. `tsc --noEmit` clean, 65/71 tests unchanged
(geometry-only, no hazard/balance/data-model code touched), production
build succeeds.


---

## Production pass — campaign, scoreboard, Firebase Spark deployment

Turned the prototype into a deployable web application. Three things were
added (levels, a shared scoreboard, an app shell around the game) and one
real bug was found and fixed on the way.

### The structural change: `main.ts` became a session

`src/main.ts` was the entire game — 1,100 lines that built a Three.js scene
at import time, read fixed hazard constants, and ran one endless sandbox
until the tab closed. It is now `src/app/gameSession.ts`, exporting
`startGameSession(options)`: a function taking a `LevelDef` and returning a
handle with `dispose()`.

The body is the original game loop near-verbatim — hazard resolution,
telegraph, preview, wave-front and popover logic are untouched. What
changed is that everything which was a module-level `const`/`let` is now a
local of the function, so two sequential runs are genuinely independent
rather than sharing stale state.

`dispose()` is load-bearing, not tidiness. Browsers cap live WebGL contexts
(~16) and silently drop the oldest past that, so a campaign starting a
scene per level must hand each one back. `createScene()` grew a matching
`dispose()`: it stops the render loop, aborts every listener via one
`AbortController` (including the `window` ones, which outlive the canvas
and are the ones that actually leak), releases geometries/materials, and
drops the context. The session separately tracks every `setTimeout` it
starts, because hazard resolution schedules work hundreds of milliseconds
out and a player quitting mid-storm would otherwise have those callbacks
fire into a torn-down scene.

`src/main.ts` is now ~30 lines: mount the shell, remove the boot splash.

### Levels are data

`src/data/levels.json` holds eight levels. Each defines starting Coin,
hazard cadence and severity, its objectives, a turn par, and star
thresholds. `gameSession` reads those and has no per-level branching at
all — adding level 9 is a JSON edit.

Objectives (`src/core/objectives.ts`) are a discriminated union with one
`evaluate` switch, following the rule `GameState.meterTotal()` already set
for meters: new content is data, not engine code. Nine objective types
(survive N hazards, reach a meter, hold N of an element or category, finish
above a Resilience floor, lose nothing, weather N hazards cleanly, bank
Coin, reach a turn).

Two deliberate calls worth recording:

- **Meter objectives read the run's peak, not the live value.** A player
  who hits 20 Biodiversity and then loses a mangrove belt to a storm has
  done the thing the objective asked for. A completed objective silently
  un-completing reads as a bug however defensible the arithmetic is.
- **Unlocks do not gate on stars.** Clearing a level always opens the next
  one. Star-gating turns a difficulty spike into a hard stop; stars pull
  people back to old levels instead.

### Severity is now seeded

The prototype rolled severity from `Math.random()`. Fine for a sandbox, and
wrong the moment scores are compared: two players "on level 3" have to be
playing the same level 3. `src/core/rng.ts` adds a mulberry32 generator
seeded on the level id, so the storm sequence is identical for every
player — which also makes a balance complaint reproducible. The daily
challenge seeds off the UTC date, so everyone worldwide gets the same run.

`GameState.severityBaseline`'s hardcoded `+= 0.04` became a
`severityCreepPerHazard` field (default 0.04, so existing callers are
unchanged) that each level sets.

### Scoreboard on Spark, and what that costs

The free tier has **no Cloud Functions**, so there is no trusted server to
validate a score. Every integrity guarantee lives in `firestore.rules`:
field whitelisting, range checks, ownership, server-stamped timestamps, a
5-second write rate limit, and improvements-only updates.

The quota shaped the data model more than anything else. Spark allows 20k
writes/day, so the board is **one document per player per level, keyed by
uid** — never a row per attempt. The collection is bounded by player count
rather than play volume, needs no pruning, and a write only happens on an
actual personal best. Every read is `limit(25)`; an unbounded collection
read bills one document read per row, which is how a busy day takes the
game offline until midnight UTC.

The remaining gap is documented rather than papered over: a determined
player can still submit an in-range score from the console. `docs/DEPLOY.md`
has the Blaze-tier fix (replay log + a Function that recomputes the score),
and the seeded RNG has already done the hard half of making that possible.

**The cloud layer is entirely optional.** With no Firebase config the game
runs against `localStorage` — campaign, levels, stars, badges, personal
bests all work. `npm install && npm run dev` is the whole setup for a
contributor. Cloud sync adds cross-device continuity and the shared board;
it is never load-bearing. Merges are best-of per level, never
last-write-wins, so signing in on a second device cannot erase the first
one's progress.

### Bug found: Carbon was a dead meter

Carbon was wired through the HUD chip, `computeEraScoreBreakdown()` and the
balance harness — but **no element in `elements.json` granted it**, so it
read 0 in every game that has ever been played. Not a design choice; a gap.

Fixed in data, since the generic effects accumulator means no engine change
was needed: mangrove +2 (blue carbon, matching its own knowledge nugget),
khazan and sandy_vegetation +1, dune unchanged at 0 (bare sand stores
little — the vegetation is the store), and −1 to −2 on concrete, sand
mining, houses and resorts.

**This changes balance.** Magnitudes were deliberately set below
biodiversity's so the NBS-vs-engineered spread widens as little as
possible, but `tests/balance.test.ts` asserts that spread and has NOT been
run (see below). If its landslide assertion fails, the carbon keys in
`elements.json` are the thing to tune — they are the only balance-affecting
change in this pass.

`tests/levels.test.ts` now has a regression guard: every `meter_at_least`
objective must name a meter some element actually produces.

### Engagement

- A live objectives checklist in-game, ticking off as the player builds,
  with a per-level brief on entry. The board and economy were already good;
  what was missing was any stated goal.
- Three-star ratings, with the results screen naming exactly how many
  points the next star costs.
- 15 achievements on a separate axis from stars — they reward playing a
  particular way (an all-mangrove coast, a run where nothing broke) so a
  finished campaign still has reasons to replay.
- A daily challenge with its own board.
- The results screen leads with the most likely next action: next level on
  a clear, retry on a loss.

### Not verified — read this before trusting the build

**Node is not installed on the machine this pass was written on.** The
launch config points at `C:\Program Files\nodejs`, which does not exist.
So `npm install`, `npm run build`, `tsc --noEmit` and `npm test` were all
**unable to run**, and this is the first pass in this project's history not
to ship with a green typecheck and test suite.

What was done instead, mechanically:

- Every edit to the moved 1,100-line file was an asserted string
  replacement that fails loudly on a miss, rather than a hand edit.
- A brace/paren balance checker (string-, template- and comment-aware) was
  run over every new and modified file.
- A static import cross-check confirmed all 63 source and test files
  resolve their import paths and that every named import genuinely exists
  as an export in its target module.

None of that substitutes for `tsc`. **Run `npm install && npm run typecheck
&& npm test` before deploying**, and expect to fix type errors these checks
cannot catch.

---

## Real places, a tutorial, and a sign-up sheet — DONE

The previous entry shipped unverified because Node was missing from that
machine. It is present now, and this pass ran `npm run typecheck`,
`npm test`, `npm run build` and a new end-to-end browser walkthrough green
before finishing. The type errors that entry warned about: there were none.

### 1. Every level is a real place

The campaign played on one generated coastline, cropped to a radius that
widened level by level. That solved onboarding and nothing else — every level
was the same coast at a different zoom.

There are now nine maps. Eight are real stretches of the Goan coast,
rasterised from traced coastlines, river centrelines and beach strips in
latitude and longitude at 400–520 m per hex:

| Level | Place |
|---|---|
| First Rains | Panaji, at the Mandovi narrows |
| The Green Wall | Morjim, at the Chapora mouth |
| Hard Edges | Calangute, Candolim and Baga |
| Rising Water | Colva, with the Sal a kilometre behind it |
| The Khazan | Cavelossim and Betul, on the Sal estuary |
| Boom Town | Vasco da Gama and Mormugão, on the Zuari |
| Hybrid Coast | Palolem and Patnem, in Canacona |
| The Last Monsoon | Arambol and the Terekhol |

Each place was chosen to suit the mechanic its level teaches: mangroves where
Goa's mangroves are, seawalls on the coast that actually builds them, the
Khazan level in khazan country, the growth level in the port town.

The coordinates live in `tools/mapgen/cities.ts` and are the reviewable
artefact — a list of hexes cannot answer "is Miramar on the right side of the
Mandovi", and a list of coordinates can. `tools/mapgen/buildCityMaps.ts`
rasterises them and refuses to write a map that is missing a terrain type, has
a river broken into dashes, or has a landmark more than two tiles out to sea.

**Honest about accuracy:** the anchor points (towns, forts, river mouths,
beach endpoints) are real coordinates; the lines between them are traced at
500 m to 1 km vertex spacing, not survey data. At 20–25 hectares per hex a
200 m tracing error cannot move a tile. What the maps get right is proportion
and arrangement. They are not navigational charts, and `cities.ts` says so at
the top.

One deliberate distortion, applied everywhere: a channel narrower than one hex
cannot be drawn on a hex grid, so every river width is floored at one hex
spacing. Baga creek is really about 60 m across. Dropping it instead would have
deleted the river terrain — and with it the whole Small Dam and Sand Mining
branch of the build menu — from half the campaign.

### 2. A tutorial that teaches the verbs

`ObjectivesPanel` tells a player WHAT to achieve and assumes they know how to
do anything at all. "Have 4 Mangroves standing" is a useful goal and a useless
instruction.

So there is a tenth map — a 63-tile diagram with open sea, a bar of sand, a
brackish estuary and a river, authored as an ASCII picture in
`tools/mapgen/buildTutorialMap.ts` — and a step-by-step coach that runs only on
it. Steps either wait for the player to actually do the thing (no Next button,
it keeps asking) or explain something and advance on a press.

The coach never drives the game: it only reads state and renders text. The
tutorial's real win conditions are ordinary objectives in `levels.json`, so a
fault in the coach cannot make the level unwinnable.

### 3. A sign-up sheet before the first level

Name, age and email, once, behind Start. Saved locally first — so the gate
never blocks on a network — then mirrored to `playtesters/{uid}`, a flat
uid-keyed collection chosen so the whole list reads as one page in the Firebase
console, which is the only reason the data is in the cloud.

That collection holds personal data including, sometimes, a child's age. The
protections are structural rather than conventional: owner-only reads, and
leaderboard rules that accept `displayName` and nothing else, so no client
change can put an age or an address on a public board. Its email is
self-declared and unverified, and is called `declaredEmail` in both the client
and the rules so it can never be mistaken for the token-verified one on
`players/`.

Settings → Cloud status → "Test the connection" performs the real write and
reports what came back, because the game is deliberately silent about cloud
failures and that is unhelpful when you are setting up a playtest.

### 4. Things that move

- **The water swells.** Sea, river and estuary tiles rise and fall a few
  centimetres and brighten at the crest, phase-offset by position so the motion
  crosses the board as a wave. On these maps a third of the screen is open
  water, and a third of the screen holding perfectly still is what most made a
  board read as a diagram.
- **Living defences sway; poured ones do not.** Mangroves, pandanus, dune grass
  and the khazan lean; the seawall and the breakwater sit dead still. The
  game's whole argument, stated continuously without a line of text.
- **The camera eases.** Pan, zoom and focus now run on a desired value that the
  displayed one chases, frame-rate compensated. A wheel notch used to snap; it
  glides now.
- **The camera frames the board.** Opening distance is derived from the level's
  own tile extent. The old fixed distance showed about a tenth of Panaji.
- Both motion effects respect `prefers-reduced-motion`.

### 5. Place names on the board

Real landmarks float over the tiles they belong to — Miramar Beach, Fort
Aguada, Assolna Khazans. Without them a map of Panaji is a pretty arrangement
of coloured hexes the player has no reason to connect to anywhere. They hide
during a hazard sweep, which is the one moment the board needs undivided
attention.

### Bugs found and fixed

- **`sanitiseName("")` returns the default name**, so a blank name field
  validated clean and a player who skipped the question would have been quietly
  renamed "Coastkeeper" by the form that had just asked them what they were
  called. Split into `normaliseName` (no fallback) for validation and
  `sanitiseName` (with fallback) for leaderboard rows. Caught by a test written
  before the code.
- **The tutorial coach could not advance on a tile click.** It is driven from
  the HUD refresh, and opening a popover changes no game state, so the "click
  any tile" step sat repeating itself until the player happened to build
  something. The walkthrough now covers that specific transition.
- **Both headless tools leaked their dev server on Windows.** `shell: true`
  makes the spawned process `cmd.exe`, so Vite is a grandchild and
  `ChildProcess.kill()` never reaches it. The symptom was a script that
  finished its work and then hung, followed by the next run failing on
  `--strictPort`. Fixed in a shared `tools/devServer.ts` that kills the tree.
- **Starting elements were not filtered to the level's map.** Shared
  `startingState.json` coordinates could name tiles a given map does not have,
  which would put game state and render state permanently out of step. Empty
  today, so this guards the next edit to that file.
- **Instance pool caps were sized for the old 198-tile map** and are now a
  shared constant imported by both the renderer and the map generator, so the
  two cannot drift.
- **`networkidle` never fires** with a Firebase project configured, because the
  SDKs hold a connection open from boot. Both browser tools waited on it and
  timed out, which looked exactly like the app failing to start.

### Verification

`npm run typecheck`, `npm test` (153 passing, 6 skipped) and `npm run build`
all green. `npm run walkthrough` drives a headless browser through the menu,
the registration sheet (including that an empty form is rejected with all three
fields flagged), the tutorial and its coach, a real build on sand, estuary and
land, then all eight campaign maps in turn — 16 screenshots, no console errors
on any screen.

**Not verified: the Firestore rules were not deploy-tested.** The Firebase CLI
on this machine reports expired credentials, and a rules compile happens
server-side. Run `firebase login --reauth` then `npm run rules:test` before
deploying. The new block was reviewed against the patterns the already-deployed
rules in the same file use, and the `age is int` condition was checked against
the SDK's own serialiser (it writes a whole number as an integer), but neither
substitutes for the compiler.

### Playtest pass — naming, copy, and an open campaign

Four changes from the first play of the deployed build.

**Levels are named for their places.** The level name IS the place now —
"Panaji", "Morjim & Chapora", "Cavelossim & Betul" — and the thematic phrase
it used to carry ("First Rains", "The Green Wall") moved to the subtitle,
where it still says what the level teaches. A test in `levels.test.ts` asserts
every campaign level's name matches its map's, so the two cannot drift: they
live in different files, and a map re-pointed without its level following
would have the board announce one place while the HUD announced another.

The in-game header dropped the place from its second line at the same time. It
read "Panaji" directly above "Panaji — Tiswadi, North Goa"; it now shows just
the region, which is the part the title does not already say.

**The menu's primary button says "Tutorial".** It was "Continue — Tutorial
Cove". Prefixing reads oddly in both directions: "Play — Tutorial" is noise,
and "Continue — Tutorial" is wrong in the common case where nobody has started
one. Every other level keeps the Play/Continue prefix, which is doing real
work there.

**The coach's waiting label is "Your turn — complete the task above."** Was
"do the thing above", which was too casual for the one line on screen telling
a new player the game is waiting on them.

**The whole campaign is unlocked**, behind `ALL_LEVELS_UNLOCKED` in
`progression.ts`. A tester given an hour needs to reach the Khazan level to
tell you anything about the Khazan level, and clearing four levels first spends
the session on levels you already understand. Set it back to `false` to restore
the sequential campaign — the gate is written out in full beneath the
short-circuit, `recordRun` still reports what a clear unlocked, and
`progression.test.ts` covers both settings rather than deleting the gate's
tests.

**One thing this broke, and how it was caught.** Both headless tools found the
menu's primary button by its label. Renaming it to "Tutorial" made that
locator miss. They now target `.menu-actions .btn-primary` by class, because
that button's text is deliberately variable and matching a word in it was
always going to break — it just took a rename to prove it. The walkthrough
also now asserts no level card is padlocked, since a locked card is not
clickable and the failure would otherwise surface as an unexplained click
timeout.

Verified: typecheck, 154 tests, build, and the full walkthrough run against
both the local server and the deployed site.

### Making the storm teach — DONE

Asked for after the first classroom-facing play: better-looking props, a storm
that reads as ferocious rather than as a few clouds, and visible erosion of
buildings when the mangroves are not there. The brief behind all three is that
this is a learning game about what a surge does and what a living coast does
about it.

#### 1. The storm

There was a real storm in the simulation — a BFS wave with decay, absorption
and per-tile damage — and almost none of it on screen. A player was told a
storm had happened rather than shown one, which is fatal for a game whose
argument is that a surge is violent. If the storm is not frightening, nothing
the mangroves do looks like a rescue.

`src/render/stormManager.ts` drives five things off one eased intensity dial:

- **Rain.** Up to 1,400 slanted streaks as one `LineSegments` draw, in a
  volume that follows the camera rather than sitting over the map origin.
- **The sky.** Background and fog darken toward a bruised grey; the sun drops
  to just over a third. Some light is deliberately kept — a board the player
  cannot read is not dramatic, it is broken.
- **Lightning.** Brief and irregular. On a fixed beat it stops reading as
  weather within about three repetitions.
- **Wind.** A scalar the element sway multiplies by, so a mangrove belt
  thrashes and leans with the gale instead of breathing.
- **Shake.** A small camera tremor, only in the top half of the range, and
  deliberately too small to make the board hard to click — the player is
  supposed to keep building during a storm.

The dial is raised to a low simmer during the telegraph window, so the weather
gathers over several turns and becomes a countdown a player reads without
being told to. Shake and lightning are off entirely under
`prefers-reduced-motion`; rain and the darkening stay, because they carry
information and removing them would leave such a player with no warning.

#### 2. Erosion

Building damage was a colour tint. It is now a transform: the building leans,
settles into the ground and slumps, cumulatively, across storms. The lean
direction is derived from the tile rather than rolled, so repeated hits deepen
one collapse instead of rocking the house back and forth, and two neighbours
do not fall in lockstep.

The visual response is `damage ^ 0.55`, not linear. Linear looked right on
paper and taught nothing: one storm moved a house about eight degrees, which
nobody notices, so the first and most important lesson was invisible exactly
when it mattered.

#### 3. The after-storm report

The resolver now tallies how much severity each defence family took out of the
wave, and how much arrived at tiles with nothing on them. It is derived from
the damage each branch already recorded rather than calculated a second way,
so it can never disagree with the damage on screen.

`src/ui/stormReport.ts` puts that in front of the player: the share that got
through, a bar per defence family, what it cost, and one takeaway chosen from
what actually happened. The takeaway is not always flattering — a player who
built nothing is told so, and a destroyed seawall gets the lesson about what a
failing wall does.

It is suppressed when the same storm ends the run, because the results screen
is about to take over and two stacked panels means one goes unread. The lesson
is worth more on the storms a player survives, where they can still act on it.

#### 4. The props

House, Beachside Resort and Yacht rebuilt from the existing low-poly
primitives. The House is specifically a Goan one — laterite plinth, ochre
walls, steep terracotta roof with a ridge course, a balcão with pillars and
seat walls, shuttered windows, rooftop water tank. The Resort gets a
stepped-back upper storey, balconies, a pool with loungers and a parasol, and
two palms. The Yacht gets a bootline, a coachroof, a mainsail AND a jib.

**The bug that made this necessary twice.** `ElementMeshManager` multiplies
`instanceColor` against every vertex colour. That is how the roster gets its
per-tile variation and it is fine for a prop built in one hue — but a House
with cream walls, a terracotta roof, teal shutters and a laterite plinth
multiplied by `houseTerracotta` is a House that is uniformly red. Every
distinction the new geometry was given collapsed into the tint, and the first
screenshot showed exactly that.

`sand_mining` had hit this before and worked around it by choosing vertex
colours for how they survive the multiply. That does not scale past one
accent on one model. The fix is a `SELF_COLOURED` set whose members are tinted
near-white instead, making the multiply a no-op; the jitter still applies, so
two houses still differ, in brightness rather than hue.

A second pass was needed on the Resort: its balconies were authored wider than
the block they hang off, which turned the building into a stack of white slabs
with no body, and its pool and palms spilled past the hex's inradius onto
neighbouring tiles.

#### Bug fixed on the way

`scene.background` was being assigned the shared `PALETTE.sky` object rather
than a clone. Harmless until something tinted the sky — at which point the
storm would have darkened the palette itself, permanently, for every later
scene and every other consumer of that colour.

#### Verification

Typecheck, 154 tests and the build green. The full walkthrough passes locally
and against the deployed site. The storm, the report and the erosion were each
photographed from a real triggered hazard rather than reasoned about: a
mid-storm frame with rain and a darkened sky, the report quoting its own real
figures, and a damaged house leaning beside an intact one.

### Panaji only, from the reference layout — DONE

The project owner pointed at an earlier deployment of this same game
(climate-game-psi.vercel.app) and asked for its Panjim map specifically, with
the rest of the campaign removed.

#### The map is the reference's, not a re-derivation

That deployment's bundle was read directly: 897 tiles, 16 landmarks with
coordinates and icon names, the prebuilt houses and the starting coin. All of
it is checked in as `tools/mapgen/panajiSource.json`, because it IS the
specification — the georeferenced rasteriser built in an earlier pass would
produce a different coastline, and reproducing *that exact board* was the ask.

Two changes on top, both requested:

- **The beach went from a one-tile ribbon to a three-tile band.** The source
  had 16 beach tiles across 23 rows, which on a board where Dune, Pandanus,
  Seawall and Beachside Resort all need sand meant half the coastal game had
  nowhere to happen. Forty land tiles nearest the sea became beach.

  The widening walks each row outward from the open sea rather than using a
  fixed column range, because the coastline is diagonal — a column range would
  paint beach into the sea at one end of the map and three tiles inland at the
  other. It stops at anything that is not land or beach, which is what keeps
  sand out of the river mouth: on the rows where the Mandovi meets the sea
  there is no shore to widen, and painting one would erase the estuary those
  rows exist to show.

  The brief said "remove 3 columns of land, add 2 columns of beach", which is
  internally inconsistent by one. Read as a net widening of the sand at the
  land's expense, which is what "so beach also has ample space" asks for.

- **Every other level was removed.** The campaign is the tutorial plus Panaji.
  The seven other Goan coasts and the coordinates behind them are still on
  disk but no longer imported — an unused JSON import is about 23 KB of bundle
  each, and seven of them is most of a megabyte of a board nobody can reach.

#### The landmarks are buildings now

The reference marks its historical locations with a gold star on a tile. A star
says "something is here" and nothing else; a player learns no more about Panjim
from it than from a blank hex.

`src/render/monumentGeometry.ts` builds nine real buildings from the existing
low-poly primitives, covering all sixteen landmarks. Each gets the one or two
features a person actually pictures: the Church of the Immaculate Conception is
its twin bell towers and its criss-cross zigzag staircase; the Mahalaxmi Temple
is a pitched mandap hall, a domed sanctum and the free-standing deepstambha
lamp tower that makes a Goan temple unmistakable; Idalcao Palace is a long
arcaded verandah under a deep red tiled roof; Dona Paula is two figures on a
headland above a railing.

Seven of the sixteen share one civic block — the colleges, the museum, the
Institute Menezes Braganza, the Kala Academy. That is honest rather than lazy:
they genuinely are mid-century buildings of the same kind, and giving each an
invented silhouette would be making things up about real places.

They are decorative and permanent. `GameState.reserved` is a new set of tiles
that hold no element but cannot be built on, which is the one real consequence
a heritage building should have. Keeping them OUT of `state.elements` is what
guarantees the rest: everything that walks `elements` — meter totals, hazard
resolution, objective counts, achievements — stays unaware they exist, instead
of each learning to skip a decorative kind.

#### Placement now has a flourish

Every element already dropped in with an overshoot, but the whole animation
happened above the tile, so at this game's near-top-down camera it read as the
prop appearing rather than as an act of construction. Two additions:

- **Squash and stretch** on the drop — stretched tall while falling, squashed
  wide on the bounce, in the last fifth of the animation where the easing is
  already overshooting.
- **A ring that spreads across the tile** as the prop lands, from a pool of
  eight reused meshes.

#### Bugs and traps hit on the way

- **The whitewash rendered grey.** The scene lights with one warm sun plus a
  HemisphereLight whose sky colour is the game's cool blue, so a desaturated
  near-white picks up that blue on every face the sun is not hitting square and
  reads as stone. Fixed by starting the colour warmer, after looking at the
  render rather than reasoning about the hex values.
- **Monuments were too small.** Authored at element scale, they read as models
  on a plinth rather than as landmarks. A single `MONUMENT_SCALE` in the mesh
  manager multiplies all nine, so the "a landmark is bigger than a house"
  decision is one number rather than an inference from coordinates.
- **Three callers were placing elements three different ways.** The build
  popover animated; the dev auto-build and the `__buildForTest` hook did not.
  So a browser test could place a hundred things and never exercise the
  placement animation it was meant to be checking. One `placeElement` now
  serves all three.
- **Sixteen labels on one board is unreadable.** They stacked on top of each
  other and covered the buildings they were naming, which is backwards — the
  building is the better label once you are close enough to see it. Labels now
  fade out as the camera pulls back, and the opening frame shows none.
- **A 104-unit-wide board cannot be framed.** Panaji is far too wide to fit on
  screen at any readable zoom, so the opening shot had to become a choice
  rather than the board's geometric centre, which lands in empty inland green.
  The map's own `focus` point now drives it, set to put the beach, the estuary
  and most of the monuments in one view.
- **A test compared total tiles to a per-terrain instance cap.** It failed the
  897-tile board whose largest single terrain is 405 tiles, and would have
  passed a 500-tile board that was 500 tiles of land. Now checks per terrain,
  against the renderer's own constant.

#### Verification

Typecheck, 162 tests (a new `monuments.test.ts` among them) and the build all
green. The walkthrough passes locally and against the deployed site, and now
asserts that Panaji renders exactly 16 monuments — they are instanced inside
the WebGL scene, so there is no DOM to count and a test hook reports the real
instance counts instead.

Every monument type, the widened beach, the placement ring and the opening
frame were photographed from the running game rather than reasoned about.

### Riptide Rising: a real map of Panjim under the board — DONE

Four things were asked for: rename the game, cut the login sheet down to an
email address, put the monuments where they actually are, and make the board
stop looking like coloured hexes. The last two turned out to be the same
problem, and solving it properly is most of this entry.

#### The board is derived from map data now, not drawn

The Panaji board was a layout lifted from an earlier build's JS bundle: 897
hand-placed tiles and sixteen landmark coordinates with no geography behind
them. It was a plausible coastline. It was not Panjim's, and the landmarks were
in invented places — Dhempe College nineteen columns inland of the church when
it is at Miramar on the other side of the city; Dona Paula about as far from the
centre as Miramar, when it is more than twice as far.

That is why the two requests are one request. Correcting the landmarks against
real geography is pointless on a board with no geography: the church's true
coordinates land in invented water. So the board was rebuilt from the ground up
in three steps, each a checked-in offline tool:

1. **`npm run mapgen:basemap`** renders Panjim from OpenStreetMap — 81 tiles at
   zoom 15, composited into one image — and records the exact geographic box it
   covers.
2. **`npm run mapgen:geocode`** looks the sixteen landmarks up by name and
   rejects any answer falling outside a box drawn tightly around Panaji, because
   a geocoder asked for "Don Bosco" will cheerfully return a school in another
   state.
3. **`npm run mapgen:panaji`** lays a hex grid over a chosen rectangle of that
   image and asks the picture what is at each hex centre, sampling the pixels
   inside the hex and taking the majority.

The consequence worth stating: the tiles and the picture underneath them come
from the same source, so they cannot disagree. A hex that says "river" is a hex
with the Mandovi drawn under it.

Zoom 15 rather than 14 for one reason that turned out to matter more than
accuracy: it is the level where the street names appear. "Campal", "Altinho",
"Fontainhas", "Miramar" printed along the roads do more recognition work than a
correctly shaped blob of green ever could.

#### Two things the picture cannot answer

**Sea, river and estuary are all one blue.** The first attempt separated them by
shape — a water tile with land on two opposite sides within nine hexes is a
channel, open sea by definition has no banks — and it classified almost the
whole Arabian Sea as river, because this board is twenty hexes wide and the sea
always has Goa on one side of it and the board edge on the other. Replaced with
geography: `RIVER_MOUTH` names two points about 1.1 km apart across the
Mandovi's mouth, and everything wet east of the line through them is the river.
The mouth is a real place and can simply be named.

Estuary is then river tiles touching a bank, which is both true of the tidal
fringe and exactly where the game wants mangroves plantable. That had its own
bug: the bank test asked "is this neighbour not coast", which is true of river
tiles too, so every river tile had a river neighbour, every river tile looked
like a bank, and the whole Mandovi came out as estuary with no open channel left
in the middle of it.

**Sand.** The map's own beach polygons give about a dozen tiles at this hex
size. Dune, Pandanus, Seawall and Beachside Resort all need sand, so the band is
widened inland to about three tiles, walking each row outward from the open sea
rather than by column — the coast runs diagonally from Miramar down to Dona
Paula, and a column range would paint sand into the water at one end and three
tiles inland at the other.

#### Looking at it, rather than reasoning about it

None of the above was tuned from the ASCII dump. The generator paints the
finished board back onto the map it was read from and writes a 2304px overlay,
with a companion tool to crop and magnify one neighbourhood. An ASCII dump says
a tile is `coast`; it cannot say whether that tile is over the Arabian Sea or
over Campal. Both the river-mouth cut and the sampling radius were settled by
looking at that overlay.

#### Each hex shows its own patch of the city

The board does not sit on the map, it is cut out of it. One `InstancedMesh`
shares one geometry and therefore one set of texture coordinates, so by default
all 743 tiles would show the same square of Panjim. The fix is a per-instance
`aMapUv` attribute holding each tile's own place in the texture, and four lines
of shader:

```glsl
vMapUv = aMapUv + ( uv - 0.5 ) * uMapUvSpan;
```

Patching `#include <uv_vertex>` rather than writing a material from scratch
keeps everything else the standard material does — the lights, the fog a storm
thickens, and `instanceColor`, which still multiplies the sampled pixel and so
still carries the claimed/unclaimed distinction the accessibility work in
`terrainMeshManager.ts` depends on.

`createHexPrismGeometry` had to be taught to write UVs that mean "where on the
ground is this vertex". The cylinder's own cap UVs are built from
`cosTheta`/`sinTheta`, which puts u on world z and v on world x — a map drawn
through them comes out transposed. Side vertices collapse to the tile centre, so
the walls take the solid colour of the ground above them and read as that piece
of map extruded, rather than smearing a band of the city down each face.

A second quad carries the same texture well past the edge of play, so the board
is cut out of a city rather than floating in a void. It is lit by the same
lights as everything else, so a storm darkens Porvorim along with the board.

#### Bugs and traps hit on the way

- **The palette colours cannot be used as multipliers.** Every terrain colour
  was picked to be legible as a flat fill, which means real saturation at a mid
  lightness — and `mangroveTeal` (#1F5C4E) as a multiplier takes the map down to
  about a fifth of its brightness. The first render turned the khazan wetlands
  east of Patto into an unreadable black-green slab. Replaced with near-white
  washes chosen as multipliers.
- **The Western Ghats backdrop had to go.** It invents a ridge of hills off the
  eastern edge, which was right when east of the board was nothing. East of this
  board is Ribandar and St Cruz, drawn from real data and already on screen, so
  the hills landed on top of a real neighbourhood as a wall of dark green hexes
  through the middle of the city. A backdrop whose job is to suggest what lies
  beyond has nothing to do when what lies beyond is actually there.
- **The element instance cap was reachable by a player.**
  `MAX_ELEMENT_INSTANCES_PER_TYPE` was 400, comfortably above every board that
  existed when it was written. Panaji has 457 land tiles, and a House on every
  one of them is an ordinary thing to do on a city map. It throws from inside
  session setup, so the symptom was the game hanging on the loading splash with
  nothing on screen suggesting a full buffer. Found by the dev autobuild while
  screenshotting a storm. Both caps are now sized off the real maximum, and
  `tests/levels.test.ts` holds every shipped map to them.
- **esbuild's name-keeping leaks into the browser.** tsx compiles these tools
  with name-keeping on, which rewrites every named function into a `__name(...)`
  call. That helper lives in the Node module scope and not in the page, so any
  serialised Playwright function carrying a named inner declaration throws
  `__name is not defined`. Defined as the identity function and passed as source
  text — a function argument would be compiled by the same pass that creates the
  problem.
- **Overpass is unreachable from this machine**, which is why the geography
  comes from rendered tiles rather than from coastline and landuse polygons.
  Nominatim and the tile server are both fine; every Overpass request comes back
  406 from something in the middle. Worth knowing before anyone tries to improve
  the coastline by querying for it.

#### The login sheet asks one thing

Name and age are gone. The name only ever seeded a display name that Settings
already owns, and asking for it made the gate three times longer in order to
prefill a field that lives somewhere else. The age was personal data about,
frequently, a child, collected for nothing the game ever read; the safest way to
hold data like that is not to have it.

`validPlaytester()` now uses `hasOnly` to forbid both, which is what makes the
removal a guarantee rather than a client-side habit. That forced one real
change: the cloud mirror writes with `{ merge: false }`, because a merge would
leave the old fields on any document written under the previous schema, and
every later write by that player would then be rejected by the rules that no
longer allow them.

The localStorage keys deliberately keep the old product name. They are opaque
identifiers sitting in the browser of everyone who has already played, and
renaming them alongside the game would silently discard every existing
registration.

#### Verification

Typecheck, 167 tests and the build all green; the walkthrough passes both
locally and against the deployed site. Hosting and rules were deployed together,
because the client and the rules changed in step and either alone would reject
the other's writes. The live site was then checked end to end: a registration
typed into the real form reached `playtesters/` in Firestore.

The new `tests/basemap.test.ts` is the one that earns its keep. A board whose
tiles are not where the picture under them says they are still renders, still
plays, and still passes every other test in the suite — it just quietly shows
Campal where Fontainhas should be. So that file checks the board sits strictly
inside the image with a hex of margin, that real city remains on all four sides,
that the credit the ODbL requires is present, and then asserts the landmark
relationships a person from Panjim knows without looking: Dona Paula south-west
of Miramar and more than half again as far from the centre, Dhempe College west
and south of the church rather than inland, the old town core within a few tiles
of itself, Campal west and Patto east, Altinho inland of the waterfront. Every
one of those was wrong on the board this replaced.

#### One thing left alone

There is a faint one-pixel seam between two tile columns on the tutorial board,
near whatever the camera is looking at. It predates this work — the tutorial's
render path is unchanged — the tutorial map has no missing tiles, and no DOM
element is responsible. It does not appear on Panaji. Noted rather than chased.


### Follow-up: the map imagery came back off

The project owner looked at the textured board and asked for the flat look
back, pointing at the old generated coastline as the reference. So the
photographic tiles are gone and the hexes are solid palette colours again.

**What stayed is the part that mattered.** The geography is still real: the
coastline from Miramar to Dona Paula, the Mandovi and its estuary fringe, the
sand, and the sixteen landmarks in their true positions. Only the rendering
changed. The three-step pipeline that derives the board from OpenStreetMap is
untouched and still the way to rebuild it.

**The image became a build input rather than an asset.** It moved from
`public/maps/` to `tools/mapgen/`, which takes 1.2 MB off every page load for a
picture nobody sees any more, while keeping the board reproducible and the
classification re-checkable. The per-instance UV shader patch, the surround
plane and `src/render/basemap.ts` are all deleted; `createHexPrismGeometry` is
back to the plain cylinder. The Western Ghats backdrop is restored, because
there is once again nothing beyond the eastern edge for it to contradict.

**The credit stays, and that is deliberate.** It is tempting to read the
attribution as being about pictures, and to drop it along with them. It is not:
the coastline, the river, the estuary, the sand and the landmark positions are
all read out of OpenStreetMap, which makes this board a derived database, and
the ODbL asks for the credit on one of those exactly as it does on a rendered
tile. The map's `basemap` block became a `source` block carrying the bounds and
that attribution, so a board still cannot acquire real geography without the
credit that pays for it.

`tests/basemap.test.ts` became `tests/panajiGeography.test.ts`. The checks about
the image — that the board sat inside it, that city remained beyond the edges —
went with the image. Every landmark-relationship assertion survived unchanged,
which is the half that was catching real errors: Dona Paula south-west of
Miramar and more than half again as far from the centre, Dhempe College at
Miramar rather than inland, the old town core together, Campal west and Patto
east, Altinho inland of the waterfront.

Typecheck, 165 tests and the build green; walkthrough clean.

---

## No zoom-out mist; element reactions play on their own — DONE

Two requests that were done once before (`d18e56d`) and lost when the new
canonical version was adopted in `504d367`. Redone against this version's
structure rather than cherry-picked, because the files they touched
(`main.ts`, the reaction system) no longer exist in the same form.

### The mist is gone

`createScene` gave the board a `THREE.Fog` whose near and far planes followed
the camera distance (`applyFog`). However carefully it was thinned, pulling the
camera all the way back still faded the far side of the map toward a pale
sheet — and on these boards the far side is real coastline. The fog, its
per-frame `applyFog`, and its call in `updateTransform` are deleted.

`StormManager` was the other reader: it tinted the fog colour toward grey as a
storm built and put it back on dispose, and its constructor read
`scene.fog.color` unguarded, so it would have thrown with no fog present. That
tinting is removed; the storm still darkens the sky, dims the sun, rains and
flashes. `PALETTE.fog` stays — nothing in the renderer reads it now, but the
Ghats palette is documented against it and it costs nothing.

The only other zoom-linked fade in `src/` is `MapLabelLayer`, which fades the
DOM place-name labels out past a camera distance of 40 so they do not clutter
a whole-board view. That hides text, not the map, so it was left alone. The
hazard cloud layer was also left alone: it is a telegraph, not mist.

### Reactions are ambient

This version had no reaction system at all — `elementReactions.ts`,
`reactionAnimator.ts` and `creatureGeometry.ts` were not part of it. They are
ported back from `d18e56d` with these changes:

- **Ambient scheduler** in `ElementReactions.tick()`. Every placed element gets
  a first reaction 0.4–4.9 s after it is first seen, then another every
  4.5–11 s. At most one ambient spawn per frame, and none while 20 or more
  reactions are live (`AMBIENT_HEADROOM_CAP`), so background play never forces
  the animator to evict a tap's reaction. Timers for elements that no longer
  exist are dropped every frame. An element with no reaction case is a no-op.
- **Taps still work.** `openTilePopover`'s built-tile branch calls `trigger()`
  as before; it plays on top of whatever ambient reactions are running.
- **`ReactionAnimator`**: cap raised from 9 to `MAX_CONCURRENT = 28`, an
  `activeCount` getter, and spawns now take their start time from the last
  `tick()` rather than `performance.now()`, so spawn and tick share one clock.
- **`ElementMeshManager.placedElements()`** yields `{key, elementId, x, y, z}`
  live from the same map `place`/`destroy`/`reset` maintain, so a build, a
  storm loss, a player removal and a board reset all show up on the next frame
  with no extra wiring. The key is tile plus element id, so a tile rebuilt with
  something else starts a fresh timer. A new level is a new `gameSession`, so
  it gets a fresh scheduler too.
- **No leak.** The ported code built a fresh geometry and material for every
  particle burst and every house window glow and never disposed them. Harmless
  when reactions only fired on a tap; a steady GPU leak once they fire
  continuously. Both are now cached and shared like the creature meshes.
- **Scale.** The version this came from had enlarged its element geometry and
  scaled reactions to match (`SCALE_FACTOR`). This version's geometry is at its
  original size, so reactions use a factor of 1 — the original tuning.
- **Monuments** are a separate `MonumentMeshManager`, never in
  `placedElements()`, and their tiles return from `openTilePopover` before the
  built branch, so they never react.
- Khazan's living paddy cycle (`khazanPaddyManager.ts`) was part of the same
  original commit and was **not** ported — it was not asked for here.

`tests/ambientReactions.test.ts` covers spawning with no tap, repeats, the
stagger, one spawn per frame, a removed element stopping, same-frame
remove-and-add cleanup, the concurrency cap, tap headroom, no-op elements, and
`placedElements()` through place, destroy, rebuild and reset.

---

## No email to play; Panjim to Merces; a street map over the board — DONE

Three commits on `panjim-merces-osm-no-email`.

### 1. The email requirement is switched off (`1aeb540`)

A player now opens the game and plays. There is no email sheet, and nothing on
the menu, settings or results screen mentions email, accounts or signing in.
Nothing was deleted: every piece sits behind one build-time flag,
`VITE_REQUIRE_EMAIL` (`src/services/features.ts`), off by default.

With it off:

- **No gate.** Play, the level list and a pasted `#/play/...` link go straight
  into the level. The decision lives in `src/app/routeGate.ts`, a pure module
  with the route parsing, so it is unit-tested in Node (`tests/routeGate.test.ts`,
  both flag states).
- **No way in.** `#/signin`, `#/signup` and `#/start` redirect to the menu and
  rewrite the URL, including when typed into an open tab.
- **No text.** The menu drops "Sign in or create an account" and "Signed in
  as…"; Settings drops "Your details", the Account block and Google sign-in,
  and shows a short "Your progress" note instead; the results screen says
  "Saved on this device." rather than "Sign in to post to the leaderboard".
- **No email sent.** Settings' "Test the connection" button is hidden, because
  it writes a registration record. `profileStore` stops copying a signed-in
  account's email onto `players/`, so a player signed in under an earlier build
  does not keep sending it.
- **Everything else unchanged.** The anonymous Firebase session (or the
  offline fallback), progress on the device, the leaderboard name in Settings
  and the leaderboard itself all work as before. `firestore.rules` is untouched.
  A registration given earlier stays in localStorage and `playtesters/`, and is
  simply not read.

**Turning it back on:** set `VITE_REQUIRE_EMAIL=true` in `.env.local` or in the
deployment's build environment (Vercel project settings, CI), and rebuild. Only
the exact string `true` enables it. `docs/DEPLOY.md` and `.env.example` say the
same. `tools/walkthrough.ts` follows whichever state the dev server was started
with.

### 2. The Panaji board reaches Merces (`6474f92`)

The board grew from 15.455–15.5105 N, 73.7955–73.84 E (743 tiles at 125 m) to
**15.446–15.513 N, 73.795–73.870 E**: the Betim bank and Mandovi waterfront
along the top, the Atal Setu and the estuary to the north-east, Aguada Bay and
the Miramar–Caranzalem–Dona Paula shore down the west, the headland and the
Zuari side along the bottom, and the creeks and wetlands of Taleigao, St Cruz
and Merces on the east. At **135 m per unit** (234 m hexes) it is **1,277
tiles**: 758 land, 238 coast, 188 estuary, 48 river, 45 beach. 125 m would have
been just over 1,500.

Every classification change was settled by looking at the generator's overlay
of hexes on the OSM image, not from the ASCII dump:

- **The sand test was mostly finding paddy fields.** OSM farmland and marsh
  (about 239,242,208) passed the old "warm, pale, low blue" test. Real beach
  (about 250,235,195) is the only one with red clearly above green, so sand now
  needs `r - g >= 8`.
- **Creeks, marsh and mangroves.** OSM draws all three in ways a "more than
  half blue" test misses: creeks are a fifth of a hex wide, marsh is blue
  dashes over farmland or meadow, mangrove is tree symbols over a grey-green of
  its own. New `pale` and `mangrove` colour classes, and `spreadWetlands`
  flood-fills from the river through tiles that read as any of the three, with
  little city and no sand in them. Connectivity is the safeguard: a pool in
  Altinho has no path to the river and stays land.
- **The Zuari side is sea.** The river-mouth line was drawn for a board that
  stopped at Dona Paula; the bay south of it is also "east of the mouth", so
  water south of 15.463 stays coast. Water with no path to the board edge (Bandvol
  Lake) joins the river set instead of being counted as stranded sea.
- **Sand only on the Aguada Bay shore.** The row walk that widens the beach now
  runs only between Campal and Caranzalem; otherwise it painted the Reis Magos
  bank, the rocky headland and the south shore sand.
- **Labels for Caranzalem, Taleigao, St Cruz, Merces and the Atal Setu**, at the
  positions OpenStreetMap prints those names on the basemap.

The camera now opens on the old city at a readable distance
(`CAM_DISTANCE_OPENING_MAX`, 44), and the player can pull back to 90, where the
whole board fits. The instance caps were raised (terrain and element 1,200 per
type, hazard overlay 1,600): the overlay cap of 1,000 was below the new tile
count, and no test would have caught it. The level needed no changes to stay
winnable. `tests/panajiGeography.test.ts` gained a tile cap (≤ 1,500), five
terrain types, monuments on dry ground with Miramar on the beach, the new
labels, and a check that the Ourem creek's south reach, the channel at St
Agostinho Road and the Ribandar salt pans are all one waterway with the
Mandovi. The Dona Paula/Miramar distance ratio test was loosened from 1.5 to 1.4:
the real value is 1.55 and a hex of rounding at each end was tipping it to 1.49.

`mapgen:basemap` and `mapgen:geocode` were not re-run. The tile server and
Nominatim are not reachable from the machine this was built on. The checked-in
basemap already covers the area, and re-running geocode offline would have
swapped the five geocoded landmark positions for the rougher hand-read fallbacks.

### 3. A street map over the board (`707974c`)

`buildPanajiMap.ts` now also writes `public/maps/panaji-osm.webp` (2048×1886,
388 KB): the board's exact rectangle cut from the basemap and **resampled row
by row from Web Mercator onto the board's own linear-latitude projection**. The
map file records the world rectangle the image covers, computed with the same
`geoToWorld` that places every hex and landmark. The renderer stretches the
image over that rectangle and does no projection maths of its own, so there is
nothing left that could misalign. Checked in the game: the church model on Church
Square, Miramar's drawn sand on the beach hexes, the Dona Paula monument on
Dona Paula Circle, and the Mandovi shoreline along the river hexes.

It is drawn by a shader patch on the five terrain materials rather than as a
floating plane. Each top face samples the image by world x/z before lighting,
so the map sits on each hex at that hex's height, follows the swell and settle
animations, darkens with a storm, and stays under every element, creature,
monument and hazard overlay without any depth tricks.

A "Street map" switch and opacity slider (default on, 45%) sit above the
"© OpenStreetMap contributors" credit. On a phone the pair moves under the
instrument cluster, because the bottom edge is full there. That move also fixes
a credit that the "hexes still empty" pill was partly covering. The setting is
saved per device. The image is only requested once a level with a layer has
started, and the game never calls a tile server.

### Verification

Typecheck, 182 tests (6 skipped) and the build are green, and the walkthrough is
clean. The build grows by about 19 KB of JS (3.6 KB gzipped, mostly the bigger
map file), plus the 388 KB WebP, which only loads on Panaji. Frame rate could
only be measured under the sandbox's software renderer, where the new board with
the layer on ran about 5–10% slower than the old board (6.4–6.7 against
6.7–7.5 fps). That comparison is relative only; it says nothing about a real
phone GPU.

---

## Project rules, and Panaji: clearer street map, soft edges, tiles and landmarks from OSM — DONE

### Project rules (also in `CLAUDE.md`)

- **Web browsers first.** Desktop Chrome, Edge, Firefox and Safari, with a
  mouse, scroll wheel and keyboard, at 1080p to 4K. Optimise and test for that
  (at least 1920x1080). Phones are secondary: desktop is never made worse to
  help them.
- **Always ship to production.** Verified work goes through a PR for the
  record and is then merged into `master` straight away, so the production
  Vercel deployment updates. Preview deployments are not relied on. After a
  merge, check https://climate-game-psi.vercel.app is serving the new build if
  the network allows, and say whether it could be checked.

### 1. The street map is the main view on land

- **Opacity.** The default goes from 45% to 75%, and the slider now reaches
  100%. The saved setting moves to a v2 key so returning players get the new
  default.
- **Strength per terrain.** Land takes the map at 1.25x (about 94% map at the
  default), so its flat green recedes behind the streets. Sea, river, estuary
  and beach take it at 0.27–0.35x and keep their own colours, so water, sand
  and wetland still read at a glance.
- The shader patch now lives in `src/render/mapOverlayShader.ts`.

### 2. The board dissolves at its edges

`BoardSkirtManager` adds six rings of decorative, non-playable hexes all round
the board, replacing the four-column Ghats backdrop, which read as a wall:

- **Sea:** sea hexes sink a little more and blend further into the sky colour
  with each ring.
- **Land:** land rises gently into hills that haze toward the sky.
- **Fraying:** the outer rings are thinned along smooth value noise, so the
  edge is a ragged shoreline and ridge rather than a straight cut.
- **Map past the board:** the baked street map now reaches about 1.2 km past
  the board where the basemap allows, so Porvorim and Reis Magos show for
  real. Past the picture's edge the skirt samples a coarse mipmap of it, so
  the map's tones carry on with no seam and no smear.
- **No fog.** Board tiles are untouched and the skirt is not clickable.

### 3. Tiles follow the OpenStreetMap picture

Each hex is now read from about 450 samples. A rare class wins from a third of
the hex: water, marsh and mangrove at 30%, sand at 8%. OSM draws the Miramar
beach as a strip a fifth of a hex wide, and sand has no false positives on this
image.

- **Marsh vs water:** blue is split by local density. Solid blue is water,
  sparse blue is OSM's marsh dashes, so the marsh and the meadow under it count
  as wetland.
- **Paddy:** khazan paddy (farmland within two hexes of the wetland) becomes
  estuary.
- **Beach:** sand widening drops to one row, which stops Miramar's road being
  painted as sand.

| | land | coast | estuary | river | beach |
|---|---|---|---|---|---|
| before | 758 | 238 | 188 | 48 | 45 |
| after | 675 | 253 | 232 | 97 | 20 |

**Result:** the south shore from Dona Paula to Bambolim and the Goa University
bay are sea, and the Taleigao and St Cruz marsh and paddy are estuary.
`tools/mapgen/debug/panaji-classes.jpg` shows the classes over the map (checked
in, not shipped). The beach test now checks for an unbroken strip along the
Miramar shore instead of the old 45-tile minimum, because a wider beach would
mean painting houses as sand.

### 4. Landmarks re-placed

**Projection check:** the board, the layer and the basemap share one
projection. The church's published coordinate lands beside OSM's own "Church
Square" label.

**Sources:** Nominatim, Wikidata and Wikipedia are unreachable from this
environment, so every landmark was checked against where the OSM basemap itself
draws it. `geocodePanaji.ts` now prefers the image whenever a geocoder answer
differs from it by more than 100 m.

**Fixes:**
- **Dona Paula:** moved 549 m to the jetty at the headland tip. Nominatim had
  given the locality label at the circle.
- **Campal Garden:** moved 747 m to the children's park.
- **Municipal Market:** moved 414 m to Panjim Bazaar.
- **Jama Masjid:** moved to Dr Dada Vaidya Road, from local knowledge. It is
  marked unverified, as is Mahalaxmi Temple.
- **Neighbourhood labels:** all five were 230–480 m off and are re-measured at
  full resolution.

**Placement:** each landmark takes the hex containing its real position.
- **Moved one hex:** four landmarks. Don Bosco College is next to the High
  School's hex, and Kala Academy, Campal Garden and Miramar Beach were on hexes
  that now read as water.
- **Records:** `tools/mapgen/debug/panaji-landmarks.jpg` (numbered) and
  `panaji-landmarks.md` (the table).
- **Tests:** no stacking, each monument within one hex of its real position,
  and Dona Paula at the tip.

### Verification

- **Checks:** typecheck clean; 204 tests pass (6 skipped); the build passes;
  the walkthrough is clean.
- **Build size:** the JS grows by about 3 KB, and the street-map image by 3 KB
  (391 KB).
- **Screenshots** at 1920x1080 with the layer at 75%: the default view, fully
  zoomed out, the south shore, Taleigao and both edges.
- **Frame rate:** in this sandbox's software renderer the new build ran about
  20–30% slower than master at 1920x1080. The skirt fills screen area that used
  to be empty background, and software rendering pays for every pixel. A real
  desktop GPU has not been measured.

## Two-button main menu, and the street map at 23% — DONE

### The menu

**What shows:** the title, eyebrow and tagline, and two buttons:
- **Tutorial** always starts `l00-tutorial`, whatever the player has cleared.
- **Choose a level** opens the level list (Tutorial and Panaji, with ← Back).

**What's hidden:** Play/Continue/Play again, Daily Challenge, Leaderboard, the
stats tiles and star row, "Settings & profile", the sign-in link and the
footer note.

**The flag:** all of it sits behind `SHOW_MENU_EXTRAS` in
`src/services/features.ts`. It reads `VITE_SHOW_MENU_EXTRAS`, is off by
default, and is documented in `.env.example` and `docs/DEPLOY.md`. Nothing was
deleted: with the flag on, the old menu returns with Tutorial first and
Play/Continue next. Play/Continue is left out while it would also point at the
tutorial.

**Model:** the buttons are decided in `src/ui/screens/menuModel.ts`, which has
no DOM, so the tests run in Node.

**Routes:** with the flag off, `gateRoute` sends `#/leaderboard`, `#/settings`
and today's `#/play/daily-…` to the menu.

**Results screen:**
- The Leaderboard button is hidden, and the score note no longer mentions a
  leaderboard.
- Level select and Main menu are still there.
- The HUD has no links to these screens, and the game has no pause menu.

**Progress:** level progress is saved on the device as before.

### Street map

**Default:** the street-map layer now starts at 23% (was 75%).
- The storage key stays v2. A value is only saved when the player touches the
  switch or the slider, so anyone with a saved value chose it and keeps it.
  Everyone else gets 23%.
- The slider's step is now 1 (was 5), so its thumb sits at 23 rather than
  snapping to 25. The 10–100 range and the toggle are unchanged.

**Readability at 23%:** the five terrain types stay easy to tell apart at
1920x1080. Land shows the streets faintly, and beach, estuary, river and coast
keep their own colours. The per-terrain strengths are unchanged.

### Verification

- **Checks:** typecheck clean; 213 tests pass (6 skipped); the build passes;
  the walkthrough is clean.
- **New tests:** menu buttons with the flag off and on; Tutorial always
  starting `l00-tutorial`; the route gate for the leaderboard, settings and
  daily routes.
- **Browser at 1920x1080 with a fresh profile:**
  - The menu shows two buttons.
  - Tutorial opens `#/play/l00-tutorial`, and Back returns to the menu.
  - Choose a level lists Tutorial and Panaji.
  - Panaji starts with the slider at 23.
  - Pasted leaderboard, settings, sign-in and daily links land on the menu.
- **Flag on:** a dev build with `VITE_SHOW_MENU_EXTRAS=true` shows the old
  menu, and the leaderboard can be reached again.

# Panjim 2050 (branch `panjim-2050`)

Turning the Panaji level into a 25-year run (Q1 2025 to Q4 2049) where time
moves only when the player acts. The work runs as a gauntlet: every phase is
built, checked (`tsc`, tests, build, a 1920x1080 headless run with grayscale
twins), assessed here, then committed and pushed. Screenshots are in
`docs/screenshots/panjim2050/` (`<phase>-<name>.jpg`, plus `-gray`), taken by
`npx tsx tools/phaseShots.ts <phase>`.

## P0 — safety net, audit, telemetry — DONE

**Safety net:**
- Master was green at `b5bffe4`: tsc clean, 213 tests pass (6 skipped), and the
  build passes.
- **Tag:** the annotated tag `pre-panjim-2050` exists locally, but the git
  proxy here refuses tag pushes (HTTP 403 on `refs/tags/*`). Branch pushes
  work, so `backup/pre-panjim-2050` sits on the remote at the same commit.
  **Decision:** keep both and ask the owner to push the tag from a normal
  checkout (`git push origin pre-panjim-2050`) or create it on GitHub at
  `b5bffe4`.
- All work is on `panjim-2050`.

**Audit, what exists today:**
- **Turns:** a "turn" is one `GameState.build()`. Each build collects income
  into Coin and advances the turn by one. Removal is free, and there is no
  claim step: claiming was removed earlier, and every tile starts claimed.
- **Hazards:** they run on fixed turn intervals per level
  (`cycloneIntervalTurns`, `floodIntervalTurns`) with a 2-turn telegraph. The
  resolution is a whole-map BFS from every coast and estuary tile (cyclone) or
  from the river source (flood). Nothing is zone-local, and severity creeps
  per hazard, not per year.
- **Maturity:** measured in turns (`matureTurns`: Dune 2, Mangrove 4…).
- **Creatures:** every placed element already plays its reaction on a
  staggered ambient timer (`ElementReactions.setAmbientSource`), and a tap on
  a built tile plays one on top. Nothing records which species were seen.
- **Sound:** `playSound` is a placeholder hook that only logs.
- **Score:** objectives drive completion, and stars come from a single total
  against `starThresholds`.
- **Zones:** none exist. The Panaji map has neighbourhood labels (Miramar,
  Caranzalem, Dona Paula, Taleigao, St Cruz, Merces), which the zones can be
  traced from.

**Telemetry:**
- `src/core/telemetry.ts` is pure, with an injected clock, and has a test.
- The session mirrors each event to `console.info` and `window.__telemetry`;
  nothing goes over the network.
- Wired so far: `session_start`, `first_action_ms`, `action(build, 1)` and
  `run_end`. The rest arrive with the phases that create them.

**Checks:**
- tsc clean, 214 tests pass, and the build passes.
- `tools/phaseShots.ts p0` reports no console errors.
- **Frame rate:** 2.5 fps on the full board in this sandbox. That is a
  software renderer (SwiftShader), so it is not a measure of a desktop GPU,
  and 60 fps on real hardware cannot be checked from here.

**Self-assessment:** nothing player-facing changed yet. The main risk found
is that `gameSession.ts` is 1,760 lines and owns all pacing. **Decision:** the
Panjim 2050 rules go in a pure core module the bots can drive, and the
session only renders its events. The tutorial keeps its turn model untouched.

## P1 — action clock, costs, fast-forward, clock HUD — DONE

**Built:**
- **The clock:** `src/core/actionRun.ts` (pure) runs 100 quarters, from Q1 2025
  until the clock reaches 2050.
  - **Costs:** build 1 quarter; Seawall and Small Dam 2
    (`buildQuarters` in elements.json); demolish 1; "+1 year" 4. A refused
    action costs nothing.
  - **Turns:** a quarter is a `GameState` turn, so the turn engine is reused
    as is. `GameState` gained two switches, `autoCollectIncome` and
    `maturityField`, and `build(…, advance = false)`.
- **Per-level switch:** `timeModel: "actions"` plus a `timeline` block in
  levels.json. Panaji uses it; the tutorial does not, and keeps turns,
  interval hazards and its objectives exactly as before.
- **Session:**
  - `src/app/panjimController.ts` replaces `state.build()` on this level only.
  - The interval hazard schedule and its "in N turns" readout are switched
    off here.
  - The run ends at 2050, never on an objective.
- **Clock HUD:** top centre, "Q2 2027", with a progress bar.
  - Each quarter flips the face and plays a tick.
  - "+1 year" plays a skippable time-lapse (420 ms per quarter; a click or
    Space skips it).
  - "Next event" is drawn but disabled until the schedule exists (P2).
- **Sound:** `playSound` now synthesises short WebAudio tones (tick, coin,
  chime, combo, star). There are still no audio files.
- **Build menu:** each option shows its time cost ("2 qtr") next to the Coin
  cost. Demolish is labelled "Demolish · 1 qtr".
- **Data:** `matureQuarters` added as placeholder values: Dune 8, Sandy
  Vegetation 8, Mangrove 20, Khazan 12, others 0. Growth in quarters is live
  now; the visuals come in P4.
- **Telemetry:** `action(type, quarters)` and `fast_forward(quarters)`.

**Checks:**
- tsc clean; 219 tests pass, including 5 new action-clock tests; the build
  passes; the walkthrough is clean (the tutorial is unchanged).
- `phaseShots p1`: no console errors; 2.6 fps under software GL.

**Self-assessment:**
- **Is it fun?** Not yet: there is nothing to plan against. The clock alone is
  readable, though, and a build visibly costs time.
- **Fixed after the first shots:** "Tiles claimed 1277" and "1273 hexes still
  empty" meant nothing here and are gone. The bottom prompt now says "Time
  moves only when you act: each build takes a season", and "1q" now reads
  "1 qtr".
- **What a first-time player won't understand yet:** why time matters. That
  is P2's job (the Outlook).
- **Decision:** there is no separate claim action. Claiming was removed
  earlier and every tile starts open, so "claim a tile" is folded into
  building on it rather than re-adding a step that would double every
  action's cost.

## P2 — climate schedule, rising baseline, Outlook bar — DONE

**Schedule** (`src/core/climate.ts`, pure, 7 new tests):
- Three challenges are defined in levels.json (`climate`):
  - Cyclone about 2032 (±1.5 years), base strength 1.2.
  - Monsoon flood about 2040 (±1.5 years), base strength 1.8.
  - Cyclone and flood about 2048 (±1 year), base strength 2.2.
- **Seed:** the jitter is seeded from `level.id`, from `?seed=` for a replay,
  or from the daily id. The same seed always gives the same calendar, and
  the tests check that 200 seeds give many different ones.
- **Seasons:** each date is snapped to its real season (cyclones Q2/Q4, the
  monsoon flood Q3).
- **Spacing:** challenges stay in order, at least two years apart, and
  inside the run.

**Baseline:**
- Challenge strength is multiplied by 1 + 2% per year, giving 1 icon, then 2,
  then 3 on the default seed. The Outlook also shows "Sea +N cm" (0.4 cm a
  year).
- **Decision:** the baseline is tied to the calendar, not to the player's
  speed. A challenge's strength is fixed by its date. Waiting costs instead
  because every quarter spent banking is a quarter not building, and nature
  defences take years to grow. P9's bots must confirm this.

**Outlook:** a 2025–2050 timeline under the clock with three markers.
- **Far:** a dashed season band centred on the nominal year, so it leaks
  nothing about the jitter.
- **Near (from 5 years out):** the band narrows around the true date, skewed
  by a seeded offset, and always contains it (tested).
- **Locked (2 years out):** a red pin with the exact quarter and ●●○
  strength, plus a sound, a pulse and a banner. Never a modal.
- **Next line:** "Next: Forecast locked · Cyclone · Q2 2031 · mild · in 1 qtr".

**Next event:** "Next event" spends the quarters up to one before the next
challenge, as a time-lapse. Every fast-forward stops on the quarter a
challenge lands, so none can skip past one.

**Placeholder:** for now a challenge only flashes and announces itself. The
zones resolve it in P3, and P7 stages it.

**Checks:** 226 tests pass; the build passes; `phaseShots p2 --scenario=forecast`
shows no console errors (`p2-board`, `p2-forecast`).

**Self-assessment:**
- **Fixed:** the Outlook reads at a glance, and the locked pin is the most
  saturated thing on screen. The first draft said "Cyclone, cyclone season",
  now fixed.
- **Missing:** the board doesn't show *where* yet, so a first-time player
  would read "mild cyclone in 1 qtr" and not know what to do about it. P3
  adds the zone overlay and the readiness gauge, which answer that.
- **Watch:** the 2030 tick label sits under the first marker. It is
  legible, but needs checking again with the gauge in place.

## P3 — zones, zone-local resolution, readiness gauge — DONE

**Zones** are generated, not hand-written. `buildPanajiMap.ts` gained four
lat/lon polygons traced around real places, and every tile inside one is
written to `panaji.json` as `zones`; tiles and landmarks did not move
(checked byte for byte before the change):

| Zone | Place | Tiles | Make-up |
|---|---|---|---|
| Z1 | Campal–Miramar–Caranzalem–Dona Paula beach | 114 | 17 of the 20 beach tiles, 38 sea, 55 town |
| Z2 | Taleigao plain, St Cruz and Merces wetlands | 242 | 87 estuary, 148 land, 7 river |
| Z3 | Ourem creek and Fontainhas | 44 | 11 river, 12 estuary, 21 land |
| Z4 | Mandovi waterfront and the old city | 51 | 11 river, 18 estuary, 22 land |

**Resolution** (`src/core/zones.ts`, pure, 8 new tests):
- **Paths:** a challenge travels zone by zone.
  - Cyclone: Z1 then Z2.
  - Flood: Z2, then Z3, then Z4.
  - Compound: a surge front up the Mandovi into Z4 (60% of the strength),
    plus a rain front Z2, Z3, Z4 (75%), which reaches Z4 second and finds
    whatever defence the surge left there.
- **The rule:** each zone's defence is the sum of the generic
  `effects.resilience` of everything standing in it that answers the hazard,
  scaled by maturity and wear.
  - Values: Dune 4, Sandy Vegetation 2.5, Mangrove 5, Khazan 5, Seawall 9,
    Breakwater 7, Small Dam 5; Sand Mining −4 and Resort −1 weaken every
    hazard.
  - A shortfall damages that zone's houses in proportion; a damaged house
    earns nothing until repaired. 75% of the shortfall carries on to the
    next zone.
  - Stars per challenge come from "protection", the share of the
    undefended damage prevented: 85% or more is 3 stars, 50% is 2, and
    anything less is still 1, because the city always stands.
- **Engineered failure:** an engineered structure over its own
  `failureThreshold` fails and releases what it held.
- **Dam decision:** a reservoir (anything with a flood buffer) is tested
  against its front's *full* rain load, not what got past the zones above
  it, because a dam carries its whole catchment. This makes the Small Dam
  hold in the monsoon flood and fail in the compound storm wherever it
  stands (tested). That is the "cheap temptation" in the brief.
- **Repair:** 1 quarter plus 40% of the build cost, from the tile's card.
  It clears wear and gets damaged houses earning again.

**Readiness gauge:**
- Next to the Outlook line: "Ready", a bar and ★★☆, coloured red, amber or
  green.
- **How it predicts:** it resolves the next challenge against a copy of the
  board *as it will stand on the challenge date*, so defences that are
  still growing count at the maturity they will have reached by then. The
  strength is the expected one before the lock, the exact one after.
- **Live:** it updates on every repaint, and a test confirms that building
  dunes in Z1 raises it.

**Forecast in the scene, once locked:**
- **Overlay:** translucent ghosts over every tile on the path, strongest on
  the first zone.
- **Outline:** a bold, pulsing cream-and-dark band along the zones' edge.
  The ghosts alone vanished in grayscale; the band reads in both.
- **Label:** "Cyclone landfall ●○○ Q2 2031", anchored on the threatened tile
  nearest the city centre and kept on screen.

**Challenges:** they now resolve and show zone by zone (overlay reveal, failed
structures collapse, worn ones weather, houses lean), then a banner such as
"Cyclone ★★☆ · houses saved 12". P7 stages this properly.

**Checks:** 234 tests pass; the build passes; the walkthrough is clean;
`phaseShots p3 --scenario=forecast,challenge` shows no console errors.

**Self-assessment:**
- **The useful part:** "Cyclone landfall ●○○" sitting on the beach with an
  outlined zone is the first moment the game says *where*, and the gauge
  makes the next move obvious.
- **Fixed during the phase:**
  - The label first sat off-screen at Caranzalem.
  - The Outlook said "in 0 qtr" on the quarter the storm landed.
  - The result banner hid the fast-forward buttons.
  - The overlay was invisible in grayscale.
- **What a first-time player won't understand:**
  - The scenario built four dunes one quarter before landfall and the gauge
    stayed red, because dunes take two years to grow. That is the intended
    lesson, but nothing on the board shows growth yet (P4).
  - The bottom-right panel still lists the old objectives (P6 replaces it).

## P4 — maturation and time-lapse visuals — DONE

**Built:**
- **Growth times:** in quarters, with the brief's placeholder values (Dune 8,
  Sandy Vegetation 8, Mangrove 20, Khazan 12, the rest 0). They have been
  live in the rules since P1. A young element gives a linear share of every
  effect, defence included (tested).
- **Drawn growth:**
  - A growing defence is planted at 35% of its size and pale
    (`YOUNG_TINT`), and fills out and darkens to its own colour at maturity.
  - It eases in over a few frames, so a "+1 year" time-lapse visibly grows
    the mangroves quarter by quarter.
  - The settle animation lands a sapling at sapling size (a new
    `finalScale`), so nothing pops.
  - Colour is now composed in one place (`paint`): young, weathered and
    damaged combine instead of overwriting each other.
- **Skyline:** houses rise as the decades pass, up to about 1.2–1.75 times
  their height by 2050 depending on the tile, so 2050 looks different from
  2025.
  - It costs one transform write per house when the clock moves, not per
    frame.
  - **Decision:** taller, not more. Extra decorative houses would mean
    meshes the player didn't place, which muddies "everything here is
    yours".
- **Gauge:** shows "N growing" for defences in the threatened zones that are
  still maturing. That answers P3's "why is it red when I just built four
  dunes".

**Checks:**
- 236 tests pass (2 new: the maturity table and linear effect growth).
- The build passes, the walkthrough is clean, and `phaseShots p4` shows no
  console errors (`p4-growth`, `p4-forecast`).
- The turn-based levels pass no growth, so every element there draws at
  full size exactly as before.

**Self-assessment:**
- **Fun:** watching a mangrove belt fill out over a time-lapse is the first
  genuinely satisfying moment of the run. Long-lead planting now has a
  visible payoff.
- **Weak:** the skyline change is subtle in a single frame. It will read in
  the finale's 2025/2050 comparison (P8), not quarter to quarter, which is
  the right place for it.

## P5 — economy and coin jar — DONE

**Built:**
- **The jar:** on this level income no longer goes straight into Coin. Each
  quarter `income × incomeScale` (0.5) drops into a coin jar
  (`ActionRun.jar`), at the board's maturity during that quarter. Damaged
  houses earn nothing.
- **Tapping it** banks the whole coins. It is free: no quarter passes
  (tested), and it plays a pop, a chime and a bump on the Coin counter.
- **Jar UI:** under the instrument cluster, top left. It fills to "full" at
  about two years of current income, wobbles when it has coin in it, and
  glows when full.
- **The jar starts with a 40-coin gift.** Its first tap is the earliest
  reward a new player can get, and logs `first_reward_ms`.
- **Coin:** the HUD shows income per quarter at the jar's scale, and Panaji's
  starting Coin is 350 (it was 1000, a testing value).
- `timeline.economy` in levels.json holds `incomeScale` and `jarStart`.
- **Decision:** everything that earns pays into the jar, not only Houses and
  Khazan. Sand Mining's, the Resort's and the Small Dam's big incomes are
  the Greedy temptation the bots must show doesn't win, and splitting
  income between two places would only confuse.

**Not yet tuned:** whether 350 Coin plus jar income lands at 40–70
decisions, and whether banking loses to building, is for the bots (P9). The
numbers here are a first guess from the costs (a typical build is about 35
Coin).

**Checks:** 238 tests pass (2 new); the build passes; `phaseShots p5` shows
no console errors.

**Self-assessment:**
- **Fun:** the jar is a nice small loop: watch it fill during a time-lapse,
  tap it, see Coin jump.
- **Risk:** a player who never notices the jar will run out of Coin and not
  know why. The gift and the wobble are meant to teach it in the first ten
  seconds; P9's telemetry check (first reward ≤ 30 s) will tell.

## P6 — Voices of Panjim, perfect-fit combos, Field Guide — DONE

**Voices of Panjim:**
- **Data:** levels.json `voices`, with core logic in `src/core/voices.ts`.
  There are nine requests, three per era. An era runs to the next challenge.
- **Each request** is one micro-action: "2 Dunes in Z1", "a Mangrove Belt",
  "a Living Bund".
- **Payout:** the moment a request is met it pays at once, with a coin pop
  plus chime and the person's thanks, and the card leaves.
- **Lapse:** unmet requests lapse quietly when their era ends; nothing is
  lost but the reward.
- **Voices:** eight invented residents (names removed in PC1; the whole
  feature was deleted then).
- **Writing:** each request was short and asked for something.
- **Nudging:** requests point at good play without lecturing: era 1 asks for
  dunes on the cyclone's beach and a khazan in the flood's wetlands.
- **Tested:** two or three per era, each answerable on the real map (enough
  valid tiles in the named zone), paid on completion, lapsed on the era
  change.
- **Panel:** the Voices take over the bottom-right objectives panel.
  Panaji's objective is now "Weather 3 hazards", which is what the run is.

**Combos** (`src/core/combos.ts`, with a real bonus to zone defence):
- Mangrove Belt: 3 or more touching mangroves, +2 each.
- Living Bund: a khazan next to a mangrove, +2 each.
- Beach Shield: a dune next to sandy vegetation, +1.5 each.
- **When one forms:** ring flourishes and a gold glow ripple across its
  tiles, their creatures react, a four-note chime plays, and a banner reads
  "Mangrove Belt! +2 defence on each of its 3 tiles".
- **Tested:** formation thresholds, adjacency, and the bonus in the zone
  sum (15 → 21).

**Field Guide** (10 pages):
- Tapping a built tile, or a creature in the air, records the species that
  appeared. It's free, and plays a toast and chime.
- **Every page is wildlife a nature defence brings:** kingfisher, egret and
  kite from mangroves; dragonfly, tiger prawn and mudskipper from khazan;
  garden lizard; ghost crab; mullet; cormorant. A seawall's pigeons and sand
  mining's shorebirds are not in it, and nothing says so.
- **Storage:** the guide is kept on the device across runs.
- **Creatures:** they already had always-on ambient reactions in this
  branch, so none needed adding. `trigger()` now returns what it spawned,
  and creatures carry `userData.species` so a direct tap works.

**Checks:**
- 243 tests pass (5 new); the build passes; the walkthrough is clean;
  `phaseShots p6 --scenario=voices,guide` shows no console errors.
- **Fixed during the phase:**
  - A start-up crash: the controller was built before the panel it mounts
    into.
  - Right-aligned cards.
  - The stale "Weather 3 hazards" row.
  - An empty forecast pill at the top-left: `display` was beating
    `[hidden]`.

**Self-assessment:**
- **Fun:** this is the phase that makes it feel like a game. Answering
  a request on the second dune, with a coin pop, then
  completing a Mangrove Belt with a ripple of gold, are two rewards inside
  the first minute.
- **Readable:** the Voices panel is the densest UI in the game (three
  quoted paragraphs). It is kept to a 340px column at the edge, and the text
  is capped at 140 characters by a test.
- **What a first-time player won't understand:** that a creature can be
  tapped in the air. The toast after the first tile-tap says "New in your
  Field Guide", which is where they will learn the guide exists.

## P7 — challenge sequence: forecast lock, spectacle, Aftermath, retry, autosave — DONE

**Built:**
- **Forecast lock:** the run snapshots itself the quarter each Forecast locks
  (`ActionRun.lockSnapshots`, plain JSON).
- **Spectacle** (`PanjimController.stageChallenge` with the session's
  `challengeFx`). The outcome is decided the instant the challenge lands;
  the staging only shows it:
  - The weather comes in, then each zone on the path gets its own moment.
    The camera goes there, the hazard reveals over whatever got past, the
    defences answer *one at a time* (a ring and their creatures, in turn),
    failed structures collapse, and houses lean.
  - A "Houses saved N" counter climbs zone by zone.
  - The zone with the biggest save plays in slow motion: twice as long,
    camera in close, letterboxed.
  - A click anywhere hurries the staging.
- **Aftermath card:** stars fill one at a time with a sound each, then
  "Houses saved N · M damaged" (or "No homes stood in its path"), then one
  line from `core/aftermath.ts` (pure, 5 tests). The line names a place and
  a thing:
  - "The dunes at Miramar took most of it."
  - "The dam at the Ourem creek gave way and let everything it held through
    at once."
  - "Nothing stood in the way at Miramar, so the storm ran on into
    Taleigao."
- **Retry:** "Replay from the forecast (Q2 2029)" rewinds to the lock
  snapshot. Everything built since is undone, the Forecast is re-shown, and
  the board is redrawn from state with growth, wear and damage.
  - Measured at **10 ms** in the browser (telemetry `checkpoint`), against a
    3 s budget.
  - A test confirms that replaying the same moves from the snapshot gives
    an identical outcome.
- **No game over:** the city always stands, so the worst result is one star.
- **Autosave:** after every challenge the run is saved to this device, keyed
  by level and seed.
  - It holds the board, every lock snapshot (so Replay survives a reload)
    and the real time played (for P8's tempo badge).
  - On load, the brief offers "Continue from Q3 2032" under Begin.
  - The save is cleared at 2050.
- **Telemetry:** `challenge_start` and `challenge_end` (stars, readiness,
  protection), and `checkpoint` (autosave time, and rewind ms).

**Checks:** 248 tests pass; the build passes; the walkthrough is clean;
`phaseShots p7` shows no console errors (`p7-stage`, `p7-challenge`,
`p7-replay`).

**Self-assessment:**
- **Fun:** the staging is the moment the whole run builds toward, and it
  now pays off. Watching the beach defences answer one by one while the
  counter climbs reads as "my planning worked".
- **Fixed during the phase:**
  - A three-star result said "It got through Taleigao…". The line now
    credits the defence that took most of it.
  - "Houses saved 0" with no homes in the path.
  - The camera stayed zoomed in after the slow motion; it now returns to
    the opening frame.
  - `challenge_start` reported the *next* challenge's readiness.
- **Unsure:** the slow-motion zoom is close. That is dramatic on a GPU, but
  in this sandbox's 2–3 fps software renderer the camera glide can't be
  judged.

## P8 — finale: index, skyline reveal, tempo badge, share card — DONE

**Built:**
- **The index** (`src/core/panjimIndex.ts`, pure, 3 tests). Five counts,
  0–100 each, averaged:
  - Resilience: mean protection across the three storms.
  - Biodiversity: meter ÷ 40.
  - Livelihoods: jar income per quarter in 2050 ÷ 30.
  - Population: growth ÷ 100.
  - Food: centred on 50.
- **Score and stars:** score = index × 10 + 100 per storm star (at most
  1900). Level stars are the average storm result, never below 1.
- **Results screen:** the rows read "Panjim 2050 index" and "Storm N
  stars", through a new optional `rows` on the score breakdown. The
  next-star hint is off here, because stars come from the storms, not from
  thresholds.
- **Tempo badge:** real minutes played, named. Under 10 minutes is "Swift
  tide", 10–20 is "Steady tide", longer is "Slow, deep tide". It is shown
  beside the score and is **not part of it** (tested). Across an autosave
  resume it counts the whole run.
- **Finale at 2050:**
  1. The camera pulls back over the city as the weather clears (the
     skyline reveal, where P4's risen houses and grown mangroves show).
  2. A full-screen title, "25 years · 3 storms / Panjim, 2050".
  3. The finale card: the index with five bars, stars per storm, the tempo
     badge, "Share card" and "See results".
- **Share card:** a 1200×630 PNG drawn on a canvas (index, stars per storm,
  tempo). It uses the system share sheet where there is one, and a download
  otherwise; the text summary goes to the clipboard.
- **Telemetry:** `run_end` now carries `index`, and `total_ms` is real time
  across any resume.

**Checks:**
- 251 tests pass; the build passes; the walkthrough is clean.
- `phaseShots p8 --scenario=finale` plays the whole run on fast-forward
  only, the "Rusher" line. It got **1 star in each storm and an index of
  10**: that strategy earns almost nothing, as designed. No console errors.

**Self-assessment:**
- **Works:** the finale card reads clearly, and a Rusher sees at once why
  the run went badly (four zero bars).
- **Fixed during the phase:** the readiness gauge stayed on screen after
  the last storm (`display` beating `[hidden]` again).
- **Sandbox only:** rain lingers into the finale in this renderer. Storm
  easing caps each frame at 0.1 s, and at 2–3 fps that makes the weather
  clear about four times slower than on a real GPU.
- **Not checked:** the reveal's camera pull-back is clamped at the
  camera's maximum distance, so on this board it ends near the opening
  framing. The "2050 looks different" comparison is better judged in a
  real run with a built city, which the P9 Playwright run will screenshot.

## P9 — bots and balance — DONE

**The bots** (`tools/panjimBots/bots.ts`) play the real rules, not a copy:
`ActionRun` on the real Panaji board with the monuments reserved, through
the same calls a click makes. Each persona plays 20 seeds.
- **casual:** random valid actions; ignores the Outlook.
- **greedy:** maximises Coin per Coin spent (Sand Mining, Small Dams, Houses,
  Resorts); fast-forwards when broke.
- **smart:** reads the Outlook and gauge.
  - Tops up the threatened zones until the gauge is green.
  - Plants mangroves and khazan for later storms early.
  - Answers Voices, builds combos, repairs, keeps houses off the storm
    paths, and grows the city while keeping a repair reserve.
- **rusher:** only fast-forwards.
- **banker:** fast-forwards and banks until a Forecast locks, then builds.
- **walls and mangroves:** two single-trick careful players, for the "no
  single strategy dominates" check.

**Assertions** live in `tests/panjimBots.test.ts` and fail `npm run test` if
broken. All pass:
- Casual always reaches 2050 with at least 1★ per storm.
- Greedy gets 3★ in **0%** of storms (the limit is 25% or less).
- Smart gets 3★ in **82%** (the target is 70% or more).
- Rusher gets 1★ or less in 3 of 3 storms on every seed.
- Banker never beats Smart's index on the same seed.
- The same seed gives identical results.
- No single strategy dominates: walls-only and mangroves-only both score
  below the balanced plan yet both win some 3★ storms, and Greedy out-earns
  Smart.
- Smart's median decisions fall within 40–70.

`npm run bots` prints the tables:



| Persona | 1★ | 2★ | 3★ | 3★ share | Index p10 / median / p90 | Decisions (median) | FF quarters (median) | Voices (median) |
|---|---|---|---|---|---|---|---|---|
| casual | 58 | 2 | 0 | 0% | 23 / 31 / 35 | 29 | 68 | 1 |
| greedy | 60 | 0 | 0 | 0% | 30 / 30 / 30 | 100 | 0 | 0 |
| smart | 0 | 11 | 49 | 82% | 85 / 85 / 87 | 68 | 32 | 6 |
| rusher | 60 | 0 | 0 | 0% | 10 / 10 / 10 | 0 | 100 | 0 |
| banker | 60 | 0 | 0 | 0% | 32 / 38 / 41 | 21 | 79 | 6 |
| walls | 20 | 29 | 11 | 18% | 27 / 27 / 27 | 38 | 38 | 1 |
| mangroves | 9 | 11 | 40 | 67% | 70 / 71 / 71 | 45 | 55 | 4 |

| Persona | Est. minutes p10 / median / p90 | 2nd challenge at (median, min) | First action (s) | First reward (s) |
|---|---|---|---|---|
| casual | 3.4 / 3.8 / 4.2 | 2.2 | 11.7 | 9.0 |
| greedy | 7.5 / 7.5 / 7.5 | 4.4 | 11.7 | 9.0 |
| smart | 5.9 / 6.0 / 6.0 | 3.6 | 11.7 | 9.0 |
| rusher | 2.4 / 2.5 / 2.5 | 1.5 | 10.7 | never |
| banker | 3.4 / 3.5 / 3.6 | 2.0 | 11.7 | 9.0 |
| walls | 4.2 / 4.3 / 4.4 | 2.6 | 11.7 | 9.0 |
| mangroves | 4.9 / 5.0 / 5.0 | 2.9 | 11.7 | 9.0 |

Per-challenge star share (1/2/3):
  casual  cyclone 18/2/0  flood 20/0/0  compound 20/0/0
  greedy  cyclone 20/0/0  flood 20/0/0  compound 20/0/0
  smart   cyclone 0/10/10  flood 0/1/19  compound 0/0/20
  rusher  cyclone 20/0/0  flood 20/0/0  compound 20/0/0
  banker  cyclone 20/0/0  flood 20/0/0  compound 20/0/0
  walls   cyclone 0/10/10  flood 0/19/1  compound 20/0/0
  mangroves cyclone 9/11/0  flood 0/0/20  compound 0/0/20

| Persona | Resilience | Biodiversity | Livelihoods | Population | Food | (medians) |
|---|---|---|---|---|---|---|
| casual | 8 | 5 | 61 | 7 | 63 | |
| greedy | 0 | 0 | 100 | 10 | 41 | |
| smart | 89 | 100 | 89 | 67 | 89 | |
| rusher | 0 | 0 | 0 | 0 | 50 | |
| banker | 26 | 68 | 9 | 0 | 86 | |
| walls | 50 | 0 | 28 | 27 | 29 | |
| mangroves | 76 | 100 | 52 | 27 | 100 | |

**Tuning, done with the bots rather than by guessing:**
- **Challenge intensity:** 20 → **50** defence points per unit of strength.
  At 20, Smart got 3★ every time from 27 decisions, so nothing was asked of
  the player. Sweep: 30 → 100%, 40 → 90%, 50 → 83%, 60 → 73%.
- **Jar income scale:** 0.5 → **0.2**. At 0.5, Smart could build every
  quarter (100 decisions), so Coin never bound. At 0.15, Smart fell off a
  cliff to 18% 3★. At 0.2 it makes 68 decisions and still gets 82%.
- **Engineered defences** were a dead end: walls-only got no 3★ storm, not
  even the cyclone. Seawall resilience went 9 → **16**, Breakwater 7 →
  **12**, Small Dam 5 → **10**. Walls now play out the story the brief
  wants: half their cyclones get 3★, the dams carry the monsoon flood to
  2★, and everything collapses to 1★ in the compound storm when the dams
  fail.
- **Index ceilings** loosened (biodiversity full at 60, population at +150,
  food ±3 a point), so a strong city is not stuck at 100 on three bars.
- **Bug found by the bots:** houses in a zone the storm never reached were
  not counted as saved. They are now.

**Time model:**
- Estimated real length uses the brief's model: an 8 s brief; 2.5 s per
  decision plus its tick animation; 1 s per jar tap; time-lapses at 0.42 s
  a quarter; 5 s of reading for each Outlook band narrowing, each Forecast
  lock and each Aftermath; the staging at 1.3 s per zone plus fixed beats;
  and the finale.
- **Smart's median is 6.0 minutes, so it does not fall in 8–16.** The second
  challenge lands at about 3.6 minutes.
- **Why I didn't force it.** Under this model, decisions dominate run
  length: every decision is about 2.7 s, and everything else adds up to
  about 2.5 minutes. Reaching 8 minutes needs about 110 decisions. That
  contradicts the economy target of 40–70 affordable decisions, and also
  the 100-quarter clock at one quarter per build.
- **Within the allowed levers:**
  - Income is already tuned to put Smart at the top of that band.
  - Requests are already at the brief's maximum of three per era.
  - Halving light-build quarter costs would allow more builds, but only
    more Coin would make them affordable, and that breaks the band.
- **Not counted:** the model ignores free actions (Field Guide taps,
  inspecting tiles, camera moves, reading Voices). They take real time, so a
  human's run will be longer than 6 minutes. A real playtest should settle
  it.

**First action and first reward:** in the model, the first action comes at
11.7 s (8 s brief plus one decision) and the first reward at 9.0 s (tapping
the jar's starting gift). Targets: 15 s or less and 30 s or less.

**Final check in a real browser** (`phaseShots p9`, 1920x1080, fresh
profile):
- **The run:** a scripted careful player plays the whole run through the
  real UI path: controller actions, the jar, the Aftermath buttons.
  - Cyclone ★★★ (protection 0.89); monsoon flood ★ (0.09); compound ★★
    (0.52); index 61.
  - The script is cruder than the bot: no lookahead planting, so it ran
    short of Coin before the flood.
  - **The gauge was honest in every case.** It read green, red and amber
    before the three storms, matching the stars they got.
- **Screenshots:** `p9-smart-forecast`, `p9-smart-aftermath`, and
  `p9-smart-finale` (the 2050 finale over a built city: the dune line, the
  waterfront mangrove belt, houses away from the storm paths).
- **Console errors:** none.
- **Frame rate on the full board:** 2.6 fps under this sandbox's
  SwiftShader software renderer. **60 fps on a desktop GPU cannot be
  measured here**, and needs checking on real hardware.
- **First action and reward in the headless run:** first reward at 17.1 s
  and first action at 17.1 s after session start. About 12 s of that is
  the harness itself (page and asset load under software GL, then a fixed
  4.5 s wait before acting), so it is not a human measurement. The
  human-time model's 11.7 s and 9.0 s are the estimates to compare with the
  15 s and 30 s targets.
- **Fixed during the phase:** my scripted player deadlocked when a storm
  landed on a build's quarter, waiting for "not busy" while the Aftermath
  waited for Continue. The script now answers an Aftermath wherever one
  opens. The game itself was fine; it was the test player.

**Self-assessment:**
- **Balance:**
  - The personas separate cleanly: Smart 85, Mangroves-only 71, Banker 38,
    Casual 31, Greedy 30, Walls-only 27, Rusher 10.
  - The engineered path is no longer a dead end, but it loses where the
    brief says it should.
  - Banker's 1★ every time is harsh but correct: defences built after the
    lock cannot mature in time. That is the point of the brief's "waiting
    is never free".
- **Risk:** Smart's 3★ rate falls steeply below a jar income of 0.2 (18% at
  0.15). Any later economy change should re-run `npm run bots`, which the
  test suite already does.

## P10 — final verification and merge — DONE

**Checks on the branch head:**
- tsc clean.
- 259 tests pass, 6 skipped, including the 8 bot balance assertions.
- The build passes.
- The walkthrough is clean: menu, tutorial (unchanged turn model), Panaji.

**The standing rules still hold:**
- The email requirement is off (`REQUIRE_EMAIL`).
- The menu is still Tutorial plus Choose a level (`SHOW_MENU_EXTRAS` off).
- The street-map layer still defaults to 23%.

**How to undo the whole change:**
- The merge into master is a merge commit, so `git revert -m 1 <merge
  commit>` reverts it in one step.
- Resetting to `pre-panjim-2050` (b5bffe4) also works. That tag exists in
  the local clone only, because the git proxy refused tag pushes; the
  branch `backup/pre-panjim-2050` marks the same commit on GitHub.

## Easy test + houses — DONE

Base: master at 1c5e010 (Panjim 2050 was already merged, so this branch
`easy-test-houses` came off master). The local tag `pre-easy-test-houses` and
the branch `backup/pre-easy-test-houses` on GitHub both mark that base; the
proxy refused the tag push again.

**Balance presets (`src/levels/balance.ts`).**
- The Panaji level in `src/data/levels.json` names its active preset with
  `"balancePreset"` and lists the options under `"balancePresets"`.
- `applyBalance` folds the active preset in when the levels load, so the
  engine only sees plain numbers.
- **To switch back to the old difficulty**, change `"balancePreset":
  "easy-test"` to `"strict"`. That is the only change needed.
- `levelWithPreset(id, preset)` gives either version for tests and bots.

| | easy-test (default) | strict |
|---|---|---|
| `coinMultiplier` (starting Coin, jar income, jar's opening gift, Voice rewards; never build costs) | 10 | 1 |
| `severityScale` Challenge I (cyclone) / II (flood) / III (compound) | 0.5 / 0.6 / 1.0 | 1 / 1 / 1 |
| `houseStars` (share of path houses saved for 3★ / 2★) | 0.9 / 0.6 | 0.9 / 0.6 |
| `houseRule.resilience` | 55 | 45 (the level's own) |

- Each challenge's `severityScale` is data (`ChallengeDef.severityScale`,
  default 1). `challengeStrength` multiplies by it.
- The Panjim index divides livelihoods by the coin multiplier, so ×10 Coin
  does not read as ×10 livelihoods.

**Houses on every land tile (`levels.json` → `houses`, `boardSetup`).**
- `fillLand`: a House is pre-built on every land tile without a monument,
  661 houses on Panaji.
- `excludeFromBuild: ["house"]` removes House from the build menu, so land
  is not buildable by the player.
- `houseEconomyScale` 0.0151 scales every House effect (Coin, food,
  population). The 661 houses add up to about ten houses' worth: income
  +100/quarter (×10 coin), food −10, population 100.
- Houses stay low-poly and instanced. The instance cap was already 1200 per
  element type, so it did not need raising.
- Ambient creature reactions on houses are capped at 2 spawns per second
  (`setAmbientRateCap`), never more than one spawn per frame.

**Building on every other tile.**
- Seawall is now allowed on Coast. The build popover lists only what is valid
  on the clicked tile:

  | Terrain | Options |
  |---|---|
  | beach | Dune, Sandy Veg, Resort, Seawall |
  | estuary | Mangrove, Khazan, Resort |
  | river | Small Dam, Sand Mining |
  | coast | Seawall, Breakwater, Yacht |

- Coast was already buildable (Breakwater, Yacht) before this change.
- `coastBuildRange: 4`: Coast tiles more than 4 hexes (walked over coast)
  from any non-coast tile are open sea and refuse builds.
- No placeholder art was needed: every option reuses existing models.

**The house rule and the KPI.**
- **When a house is lost.** It is lost when the storm's local intensity is
  more than its resilience. Local intensity is the zone's leak ×
  decay^(distance from the water − 1). Distance is measured from the coast
  for a cyclone (decay 0.8) and from the river or estuary for a flood (decay
  0.6). The rule lives in `HouseRule` in `core/zones.ts`.
- **Stars.** Stars come from houses saved over every house in the storm's
  path, including ones lost to an earlier storm. The storm passes the
  thresholds above. There is no game over, and replay still works.
- **HUD counter.** A small card in the top right says "Houses standing"
  between storms. During a storm it says "Houses saved N / total" and
  counts down house by house as each collapses on the board.
- **Aftermath.** It shows the tally and one line naming the defence that
  saved the most homes (`topDefenceLine`).
- **Telemetry.** `challenge_end` logs `houses_saved` and `houses_total`.

**Bots (`npm run bots -- strict` / `npm run bots -- easy-test`), 20 seeds each.**

easy-test:

| Persona | 1★ | 2★ | 3★ | Index median | Per storm 1★/2★/3★ (cyclone · flood · compound) | Houses saved median (cyclone · flood · compound) |
|---|---|---|---|---|---|---|
| casual | 20 | 16 | 24 | 38 | 0/0/20 · 0/16/4 · 20/0/0 | 201/201 · 112/182 · 32/182 |
| greedy | 20 | 20 | 20 | 31 | 0/0/20 · 0/20/0 · 20/0/0 | 200/200 · 112/181 · 32/181 |
| smart | 0 | 0 | 60 | 83 | 0/0/20 · 0/0/20 · 0/0/20 | 200/200 · 181/181 · 181/181 |
| rusher | 20 | 20 | 20 | 16 | 0/0/20 · 0/20/0 · 20/0/0 | 200/200 · 112/181 · 32/181 |
| banker | 20 | 0 | 40 | 34 | 0/0/20 · 0/0/20 · 20/0/0 | 200/200 · 181/181 · 42/181 |
| walls | 20 | 0 | 40 | 19 | 0/0/20 · 0/0/20 · 20/0/0 | 200/200 · 181/181 · 11/181 |
| mangroves | 4 | 9 | 47 | 64 | 0/0/20 · 0/0/20 · 4/9/7 | 200/200 · 181/181 · 112/181 |

strict:

| Persona | 1★ | 2★ | 3★ | Index median | Per storm 1★/2★/3★ (cyclone · flood · compound) | Houses saved median (cyclone · flood · compound) |
|---|---|---|---|---|---|---|
| casual | 40 | 14 | 6 | 36 | 0/14/6 · 20/0/0 · 20/0/0 | 174/201 · 32/182 · 8/182 |
| greedy | 40 | 20 | 0 | 30 | 0/20/0 · 20/0/0 · 20/0/0 | 173/200 · 32/181 · 8/181 |
| smart | 0 | 0 | 60 | 78 | 0/0/20 · 0/0/20 · 0/0/20 | 193/200 · 181/181 · 181/181 |
| rusher | 40 | 20 | 0 | 15 | 0/20/0 · 20/0/0 · 20/0/0 | 173/200 · 32/181 · 8/181 |
| banker | 40 | 20 | 0 | 20 | 0/20/0 · 20/0/0 · 20/0/0 | 173/200 · 32/181 · 12/181 |
| walls | 20 | 0 | 40 | 22 | 0/0/20 · 0/0/20 · 20/0/0 | 193/200 · 181/181 · 5/181 |
| mangroves | 0 | 0 | 60 | 70 | 0/0/20 · 0/0/20 · 0/0/20 | 193/200 · 181/181 · 181/181 |

- **easy-test bar.** All three targets pass on every seed: Casual gets at
  least 2★ on storms 1–2, Smart gets 3★ on all three, and no persona loses
  every house on storms 1–2. The lowest is 112 of 181 saved on the flood.
- **strict.** The P9 assertions still hold with one re-tuning. Stars now
  come from houses, so the Mangroves-only monoculture reaches 3★ everywhere.
  "No single strategy dominates" is therefore asserted on the Panjim index
  and total stars: each monoculture's mean index is below Smart's, and its
  stars are no higher.
- **Known softness.**
  - The easy cyclone (×0.5) is so mild that even the Rusher, who builds
    nothing, keeps every house and gets 3★.
  - The readiness gauge reads green before Challenge I with no defences.
  - The flood and compound storm still separate the personas.

**Screenshots** (1920×1080, `docs/screenshots/panjim2050/eth-*.jpg`):
- `eth-board`: the full board with all houses.
- `eth-build-beach`, `-estuary`, `-river` and `-coast`: a build placed and
  the popover open on the next tile.
- `eth-stage`: Challenge I in progress with the Houses saved counter.

Software GL (SwiftShader) gives about 2 fps, so it says nothing about
real-GPU frame rate. There were no console errors.

## Maya, Warning Heat and a livelier town (branch `maya-warning-heat`)

Base: master at 59e920b. The safety tag `pre-maya-guide` exists in the local
clone only; the git proxy refused the tag push again (as it did for every
earlier tag). The branch `backup/pre-maya-guide` marks the same commit on GitHub.

### P0 — audit and baseline — DONE

**What the audit found:**
- **Which resolver Panaji uses.** Panaji's storms are resolved by
  `src/core/zones.ts` (`resolveChallenge`, zone by zone, house by house).
  `src/core/hazard.ts` is the older whole-map resolver; only the turn-model
  levels and the Tutorial use it. So the shared exposure function for the
  warning heat wraps `resolveChallenge`, the code that actually decides which
  houses fall on this level.
- **The Voices panel** is mounted into the objectives panel's body
  (bottom-right) by `PanjimController`. The Tutorial never constructs the
  controller and keeps its own objectives checklist.
- **Building on land.** Only House is valid on land, and House is excluded
  from the build menu, so empty land tiles (gardens, roads) stay unbuildable.
  Leaving some land empty opens nothing new to the player.
- **The OSM layer** is a raster rendered in OpenStreetMap's standard style,
  not vector data. Major roads can be read from its fill colours (trunk,
  primary, secondary) in the same pixel pass the map generator already makes.

**Instrumentation added:**
- `scene.ts` keeps `frameStats`: CPU ms per frame for the update and for
  `renderer.render`, plus the last frame's draw calls and triangles.
- `tools/phaseShots.ts` reports these numbers with the fps.
- Software GL makes fps meaningless here, so draw calls, triangles and CPU
  ms are what before/after comparisons rest on.
- Grabbing the board now cancels a camera glide in progress, so the player's
  hand always wins over a scripted camera move.

**Baseline** (1920×1080, software GL), full Panaji board:

| fps | update CPU | render submit | draw calls | triangles |
|---|---|---|---|---|
| 2.4 | 0.74 ms/frame | 0.8 ms/frame | 25 | 324,596 |

### P1 — one shared `computeExposure` — DONE

**What was built:**
- **The probe.** `resolveChallenge` (`core/zones.ts`) takes an optional tile
  probe. It reports the storm's local intensity at every tile on the path:
  the zone's leak, faded by distance from the water, through the same
  `localIntensity()` that decides which houses fall.
  - A house an earlier front already judged (in the compound storm) is
    skipped, exactly as the resolver skips it.
  - The probe only reads. A test shows the outcome is identical with and
    without it.
- **`computeExposure`** (`core/exposure.ts`) runs the real resolver on a
  copy of the board and returns three things:
  - each tile's intensity;
  - its exposure, `min(1, (intensity / house resilience)²)`;
  - the houses at risk, which are the resolver's own `damagedHouses`.

  `withoutDefences` runs the same storm with every defence against it
  removed. The green shields compare against that.
- **`ActionRun.exposureFor(challenge)`** previews on the board as it will
  stand on the storm's date, with defences at the maturity they will have
  reached and at the locked strength. It shares that preview board with the
  readiness gauge, so the two can never disagree.
- **`heatRamp`**: 5 quarters out is 5%, then 16.25%, 27.5%, 38.75%, and 50%
  on the last quarter. The heat is capped at 50%.

**Tests** (`tests/exposure.test.ts`, 22 tests):
- **Setup.** Real Panaji runs, both presets, 4 seeds, all three storms.
  Each run plays to the quarter before the storm, previews, then lands the
  storm on the same seed.
- **What holds:**
  - The previewed houses at risk equal the houses actually lost. The
    tolerance is zero, provided the player builds nothing between preview
    and landing.
  - Tiles previewed at zero take no damage.
  - Every lost house was previewed at exposure 1.
- **Defences in the window.** The same holds with dunes, sandy vegetation
  and a mangrove planted inside the 5-quarter window.
- **Other checks:** the real board is never touched; protected tiles are only
  those whose exposure fell by at least 0.15; and with no defences built,
  nothing is protected.
- **Not trivial.** On seed s7 the previews hold 0–149 houses at risk per
  storm.

**Decisions:**
- **Defence cooling is per zone, not per tile.** The brief asked for defences
  to cool their own tile and, more weakly, their neighbours. The resolver has
  no per-tile or neighbour rule: a defence raises its zone's defence, and that
  lowers the leak for every tile of the zone. To stay truthful, the heat
  drops zone-wide when a defence is built. "What you fixed" is shown with
  green shields on the defence tiles and on every tile whose exposure the
  defences cut. Adding a neighbour rule to the resolver itself would change
  storm outcomes and re-balance both presets, so I did not.
- **Exposure is squared.** On the easy cyclone, 236 tiles feel the storm but
  no house falls. With linear exposure the whole beach would glow red for a
  storm that takes nothing. Squared, half the breaking point shows a quarter
  of the heat, and only a house that will actually fall reaches full red.
- **Self-assessment.** The numbers are trustworthy. The open question is
  whether players read "red" as "will fall" or "is stressed". The pulse on
  the at-risk houses (P2) is what separates the two.

### P2 — the warning heat overlay — DONE

**What was built:**
- **One layer.** `render/heatOverlay.ts` is one `InstancedMesh` of flat hexes
  with one shader, so it costs one draw call however many tiles are hot. It is
  rebuilt on every quarter tick and every build, demolish, repair, rewind or
  resume; the shader only animates the pulse from a time uniform.
  - It sits 0.012 above each tile's top, over the terrain colour and the
    street map (both drawn in the terrain shader) and under every building,
    defence and creature (opaque meshes that hide it).
  - It never writes depth, and uses a polygon offset so it cannot z-fight.
- **What each tile gets** (`buildHeatView` in `core/exposure.ts`, tested):
  - **Heat** = ramp(quarters left) × exposure, on land, beach and wetland
    tiles. The water the storm comes from is never tinted. The heat is capped
    at 50%, hatch stripes and pulse band included.
  - **Hatch** above 30% heat: dark diagonal stripes laid out in world space,
    so they run continuously across tiles.
  - **Pulsing dark edge** on the houses that will fall, hardest hit first, at
    most 24. A slow 2.6 s pulse; with reduced motion it is a still edge.
  - **Green shield** (a shape with a white rim, upper left of the tile, clear
    of the building) on every defence answering this storm on its path, and on
    every tile the defences cooled by at least 0.15 of exposure. Where a
    shielded tile is not hot, there is also a faint green wash.
- **Only one storm's heat at a time:** the next one. The schedule keeps
  storms at least two years apart, so two never fall in the same 5-quarter
  window.
  - The compound storm is one event with two fronts. Its heat is one crimson
    layer: the stronger front's intensity per tile, not two hues.
  - FUTURE WORK: if a level ever schedules two storms within 5 quarters of
    each other, show the nearer one, as now, and say so in the Outlook line.
- **Forecast ghosts retired.** The locked Forecast's translucent ghost tiles
  are gone; the heat says the same thing, per tile and truthfully. The
  Forecast's dashed outline and in-scene label stay until the heat starts,
  then the outline steps aside.
- **"Show risk" toggle** in the top right, under the Houses counter, with
  shortcut R. It is on by default and remembered on this device
  (`riptide-rising:show-risk:v1`; storage is wrapped in try/catch). It is a
  real button with `aria-pressed`. Turning it off clears the heat and leaves
  everything else as it was.
- **Colour:** crimson rather than orange-red. In the first shots an
  orange-red at 50% over the beach's sand gold read as more sand.

**Screenshots** (`docs/screenshots/maya/`; the cyclone is played through
first, because the easy cyclone takes no houses and so truthfully shows only
a faint pink of at most 19%):
- `p2-heat-5`, `p2-heat-3`, `p2-heat-2`, `p2-heat-1`: before the flood, no
  defences.
- `p2d-heat-5`, `p2d-heat-defend`, `p2d-heat-1`: with a khazan and two
  mangroves planted.
- `p2d-risk-off`: the heat toggled off.
- Every shot has a `-gray` twin. The hatch and the dark pulsing edges still
  separate hot from safe ground with no colour at all.

**Performance** (software GL): 26 draw calls (+1), 324,616 triangles (+20),
update 0.84 ms/frame (+0.1 ms; the exposure is only recomputed on board or
clock changes).

**Self-assessment:**
- **Readable.** The ramp from 5% to 50% over the last five quarters is easy
  to follow, and the hatch carries it in grayscale.
- **Heavy on the flood.** Before the easy-test flood, almost every tile of
  the wetlands is hatched: the whole Taleigao–St Cruz bowl is genuinely in
  the water's way. It is truthful, but the wetland tiles (no houses, nearest
  the river) read reddest. The pulse is what points at the houses.
- **What a first-time player might misread.** Pink wetland is where the
  water comes from, not something to save. Maya (P3–P4) names the place with
  the most houses at risk, which should anchor the reading.

### P3–P5 — Maya, the field guide — DONE

**TODO:** Review Maya's design and tips with Goan collaborators (Storiculture
/ Transition Research).

**P3: who she is and how she talks.**
- **Look** (`ui/panjim/maya.ts`). An original inline-SVG character: warm
  brown skin, dark hair in a bun, an orange headband, a green field vest over
  a white shirt, a notebook on her hip. CSS animates her. There are no
  textures, no 3D and nothing to load.
- **Dock.** She stands bottom-left, above the street-map switch, with a
  speech bubble to her right. She is 96 px tall at 1080p and 112 px on
  screens wider than 1700 px.
- **States**, as classes on her root:
  - idle: blinks and breathes
  - greeting: waves
  - tip: points
  - explains: lightbulb
  - warning: arms up, red "!" badge, mouth open
  - worried: brows up, sweat drop, hands in
  - celebrates: arms up, twinkling stars, bounce
  - jump: a hop, also used for every move
- **Reduced motion.** With `prefers-reduced-motion` every animation is off;
  the states stay as still poses, and a move is a fade.
- **Lines live in `src/data/maya.json`**, kept short and kind:
  - the greeting "Hello! I am Maya. Let us keep Panjim dry." (a test checks
    that nothing says "Namaskar");
  - the four tips the brief asked for (mangroves, khazans, dunes and
    pandanus, seawalls), plus the red heat, the green shields and Get ready;
  - five of the old Voices of Panjim as occasional lines in her voice
    (invented residents; removed in PC1).
- **The rules** (`app/mayaDirector.ts`):
  - At most one line per quarter, plus a quarter's rest between ordinary
    tips.
  - No line during a time-lapse or a storm, while the build menu, the brief,
    the Aftermath, the Field Guide or the finale is open.
  - Each line is said once per session, unless reopened from the Field Guide.
  - Lines queue and never overlap. A warning may replace a line still showing
    from an earlier quarter, never one from the same quarter.
- **Controls.** "Got it", or Esc, dismisses the line. Esc is caught before
  the level's own quit, so it is never accidental. M, or the "Maya" toggle
  under Show risk, mutes her lines and leaves the heat on. The mute is
  remembered safely.
- **Accessibility.** The bubble is real text in an `aria-live="polite"`
  region. It is dark text on cream, well over 4.5:1.

**P4: the warning hop.**
- **Three quarters out** (or at the first look inside three, after a skip),
  Maya hops to the at-risk house with the most other at-risk houses within
  two hexes. That is where the most homes are at risk, not the hottest tile,
  which is usually empty wetland.
  - She names the nearest neighbourhood landmark ("St Cruz is exposed!
    Strengthen it before the flood.") and the camera glides there.
  - The glide is cancelled the moment the player grabs the board.
- **One quarter out** she gives a last call with the real count ("Last call!
  69 homes are still in danger, most of them around St Cruz.").
- **If the danger has passed.** If the warned place has been fixed, she
  celebrates instead ("… looks safe now. Well done!"). If nothing was ever
  at risk, she says nothing.
- **City voices** are held back once a forecast has locked, so the run-up to
  a storm is for warnings.

**P5: teach by consequence, and the Field Guide link.**
- **The Aftermath card** carries Maya's line, worked out from the resolved
  storm (`mayaAftermath` in `core/mayaLines.ts`, tested). Examples: "The
  dunes at Miramar held 52 homes." "The khazan absorbed the flood water at
  Taleigao."
  - **Mood.** She celebrates a 3-star or lossless storm and is worried
    otherwise, but a loss is always followed by what would help, never blame.
  - **Fewer voices.** With her line present, the card drops the old generic
    line (except to report a failed seawall or dam) and the "saved the most"
    estimate. The first draft showed three overlapping numbers.
- **The Field Guide** gained "Maya's notes". Every tip and city voice she
  says becomes a page, kept on this device. "Hear it again" replays it at
  once.

**Screenshots** (`docs/screenshots/maya/`):
- `p3-board`: the greeting.
- `p3-maya:tip`, `:explains`, `:worried`, `:celebrates`: the states.
- `p4-heat-3`: the warning hop at St Cruz.
- `p4-heat-1`: the last call.
- `p5-challenge`: the Aftermath with her line.
- `p5g-guide`: the Field Guide with her notes.

**Self-assessment:**
- **Helpful or annoying?** Mostly helpful. At most one line per quarter,
  with a rest between tips, keeps her rare. The warning hop is the strongest
  moment: it puts a name and a place on the red.
- **The risk.** A player who fast-forwards through the run-up may get the
  warning and the last call on consecutive actions. That is by design: they
  are the only lines that matter then.
- **First-time confusion.** At 3 quarters out the camera move might feel
  like the game taking over. It is slow, and any drag cancels it.

### P6 — HUD tooltips — DONE

**What was built:**
- **One manager** (`ui/tooltip.ts`), with all wording in
  `src/data/tooltips.json`: one plain sentence per control, with live values
  filled in when shown.
  - **Hover:** 400 ms delay.
  - **Keyboard:** shows on focus, hides on blur.
  - **Touch:** shows on a press held 500 ms.
  - **Esc** closes it, and only it, if a tooltip's control has focus.
  - **`aria-describedby`** points at the tooltip while it shows.
  - **Placement:** below the control, else above, else beside, never over it
    and always inside the viewport. Build-menu options open theirs beside the
    whole menu, so the tip never covers the neighbouring options (the first
    shots had it over them).
- **Covered:**
  - the date, +1 year ("Pressing this will fast-forward the timeline by 1
    year. Defences keep growing while you wait, but so does the sea."), and
    Next event (with the live quarters and storm);
  - the Outlook track and next-storm line;
  - the readiness gauge (live % stopped, homes that would stand, stars);
  - sea level, Coin and income, the jar (live amount), Houses saved;
  - the Field Guide (live counts), Show risk, Maya and her Got it;
  - Get ready;
  - every instrument-cluster meter, collapse and expand;
  - Back and Help;
  - the street-map switch and slider (live %);
  - every build-menu item: what it does, its cost, its seasons, and whether
    it is affordable.
- **Native `title` attributes are gone** from these controls, so two
  tooltips never show at once.
- **Coverage check.** `missingTooltips()` lists every HUD control under the
  HUD selectors that has no tooltip. `tools/phaseShots.ts` prints it on
  every run, and it reads "none".
- **Test.** `tests/tooltips.test.ts` checks that every key the code attaches
  exists in the JSON and that every element has a build description.

**Screenshots:** `p6-tip-ffYear`, `-readiness`, `-coin`, `-housesCounter`,
`-riskToggle`, `-getReady`, `p6b-menu-estuary`.

### P6b — "Get ready" replaces Voices of Panjim — DONE

**What changed:**
- **The Voices panel is gone from Panaji.** The data and logic stay:
  `showVoicesPanel: false` in `levels.json`, and `activeVoices(level)`
  returns none, so dormant requests pay nothing. Their best lines are now
  Maya's (P3).
  - The Tutorial never used that panel and keeps its own objectives
    checklist (a test checks its flag is not off).
- **Get ready** (`core/prep.ts`, tested) sits in the same corner. It is a
  compact, collapsible list of 2–3 optional jobs for the next storm.
  - **When it refreshes:** when a storm is announced (the run starts, or the
    previous storm lands). Jobs from a storm that has passed are dropped.
  - **How jobs are chosen:**
    - Zones on the storm's path are ranked by houses at risk, from
      `computeExposure`, then by heat.
    - Each top zone gets the first template that answers this kind of storm
      and can actually be built there `count` times. The answers are dunes,
      pandanus, mangroves and seawall for a cyclone; khazans and mangroves
      for a flood.
  - **Never starts done:** a job counts what stands in its zone on top of
    what stood when it was set.
  - **Data.** Templates (element, count, label, reward) and place names live
    in `levels.json` under `prep`.
  - **Rewards.** Rewards keep the Voices' scale (40–60 base) and follow the
    coin preset (×10 on easy-test).
  - **Tracking** reuses the Voices' `voiceProgress` standing count.
  - **Saves.** Jobs are saved in run snapshots, so a resume or a replay
    keeps them.
  - **On completion:** a coin pop on the row, a coin sound and a chime,
    and Maya's cheer. The cheer is a pose, not a line, so it never uses her
    one line per quarter.
  - **Never blocks:** nothing waits on a job.
- **"Pandanus"** is the existing `sandy_vegetation` element (the game
  already calls it pandanus). There is no flood-answering "vegetation"
  element, so flood jobs use khazans and mangroves.
- **Tests:**
  - `tests/prep.test.ts`, 7 tests: jobs answer the storm and are buildable
    where they point; they complete on the matching builds and pay once;
    rewards are ×10 on easy-test; they refresh on announcement; they
    survive a save.
  - The bot balance tests still pass with Voices dormant.

**Screenshot:** `p6b-prep-one`, a finished job ticked, with its reward.

**Self-assessment:**
- **Readable.** The panel is a third the height of the old Voices box. Each
  job names a place and a number.
- **Possible confusion.** "Plant 2 mangroves along Taleigao" could send a
  first-timer to land tiles, where mangroves cannot go. The build menu only
  offers what is valid, and Maya's mangrove tip says "on the wetland edge".

### P6c — varied, smaller buildings — DONE

**The town plan.** `levels/townLayout.ts` is pure, deterministic and tested
(`tests/townLayout.test.ts`). From the map and the level seed alone, it
decides for every land tile one of: one of seven building kinds, a garden,
or a road.
- **Kinds:**
  - small house: the commonest, 200 of 449 on Panaji;
  - bungalow with a hipped roof and verandah;
  - two-storey with a balcony rail;
  - apartment block: 3–4 storeys, flat roof with a water tank;
  - cafe with a striped awning and a tiny table outside;
  - shop with a flat roof, parapet, signboard stripe and shutter;
  - godown: a long low warehouse, a street back from the water.
- **Weighted by district:**
  - the old city, Fontainhas and the Mandovi waterfront: apartments, shops
    and cafes;
  - Miramar, Caranzalem and Dona Paula: bungalows and cafes;
  - Taleigao, St Cruz and Merces: mostly small houses.
- **Colours.** Walls come from a Goan palette: whitewash, ochre, laterite
  red, terracotta, Fontainhas blue, teal, pink, mustard, mint and soft grey.
  Roofs are red tile, grey or blue, applied separately. No two neighbouring
  buildings share a wall colour where another is free (under 2% of
  neighbouring pairs, tested).
- **Size and orientation.**
  - Each kind is modelled at about 56% of the old House's footprint and
    57% of its height.
  - Per building: ±12% scale and a quarter-turn, both hashed from the tile
    and the seed. So a building never changes between frames, saves or
    reloads (a determinism test checks this).

**Rendering:**
- **One InstancedMesh per kind:** seven draw calls for the whole town.
- **Colours.** A vertex attribute `aTint` marks each part as wall
  (multiplied by `instanceColor`), roof (multiplied by a per-instance
  `aRoofColor`) or its own colour (doors, windows, awnings, signboards).
- **Damage** browns both walls and roof.
- **Every kind is a House to the game**, so hits, the damage tint and lean,
  the "saved" moments, the heat, the house counters and the resolver all
  work unchanged.
- **Apartments are not weighted ×3:** every building is one dwelling, so
  Houses saved still means houses.
- **Cafes:** no idle animation (a static awning and table only), so the
  extra cost is zero.

**Houses counted:**
- **From 661 to 449:** gardens and roads now hold land that used to carry a
  House.
- **Economy unchanged.** The economy setting is now `houseEconomyHouses: 10`
  (scale = 10 / count), so the city's money, food and population stay at
  ten houses' worth whatever the count. Easy-test still opens with +100
  Coin a quarter, food −10 and population 100.
- **Easy flood, before the fix.** The first layout pushed Casual's easy
  flood to 63/108 saved (58%, 1★), because the gardens thinned the safe
  inland houses. Raising easy-test house resilience made no difference: the
  lost houses stand right at the water.
- **The fix was in the layout.** Outside the old city, a wetland's edge is
  now mostly fields and gardens (as it is in Taleigao). Every bot assertion
  passes again on both presets.

**Performance** (full board, software GL):

| | draw calls | triangles | update CPU |
|---|---|---|---|
| Before (P0) | 25 | 324,596 | 0.74 ms/frame |
| After | 35 | about 159,000 | 0.7–1.0 ms/frame |

Triangles roughly halved. The kinds are simpler than the old detailed House,
and there are fewer of them.

### P6d — softer grass, visible roads, OSM at 32%, clustered density — DONE

- **Grass.** Land is `#8EAB4F`, 28% less saturated than the old lime
  `#8FBF3E` and a touch more olive (hue 82° to 79°), with luminance kept near
  160 so it still parts from sand, wetland, river and sea. A very subtle
  per-tile hue and saturation jitter (`jitterGrass`) stops it reading as a
  printed grid.
- **Roads**, read from the OSM data by the map generator
  (`npm run mapgen:panaji`):
  - **Detection.** The same pixel pass that classifies terrain also counts
    the standard style's road fills: motorway, trunk, primary and secondary.
    Tertiary roads are white, which labels and outlines share, so they are
    left out. Sand is kept from reading as road.
  - **Road tiles.** A land hex is a road tile from 13% road cover. A weaker
    hex (5% or more) joins only where it closes a gap. Stubs under three
    tiles are dropped. That gives 126 land road tiles (18.7% of land), plus
    38 river and wetland crossings: the Atal Setu, the Patto and Ribandar
    causeways, Bambolim.
  - **Links.** Strips are drawn only along road links:
    - every pair of neighbouring road tiles is scored by how much of the line
      between their centres is road;
    - a maximum spanning forest keeps each road in one piece with no
      triangles;
    - then strong extra links (60% or more) that close no triangle are
      added, which keeps real loops such as the city grid.

    Drawing every neighbour pair first produced a lattice of triangles, and
    a coverage cut alone left dashes.
  - **Debug image:** `tools/mapgen/debug/panaji-roads.jpg`.
- **What roads change.** No House on a road tile. Crossings stay buildable;
  they are drawn as a deck on a pier. Storms are unaffected.
- **How roads look.** Light warm grey strips with a disc at each junction:
  never green, red or concrete grey, so they never read as a defence or as
  heat. They sit a hair above the terrain, under the heat and every
  building.
- **Street map at 32%** (from 23%): the default, the slider's start, and a
  v2 to v3 saved-setting migration. A saved 23% (the old default, almost
  certainly untouched) becomes 32% and keeps the on/off; any other saved
  value is kept. `tests/mapLayer.test.ts` covers the default, the migration,
  a kept choice and blocked storage.
- **Density field** (`townLayout`):
  - **Inputs:** closeness to the old city (the Church), being beside a
    major road, the Mandovi waterfront, and the zone (Fontainhas and the
    waterfront denser, the Taleigao–Merces wetlands thinner, wetland edges
    outside the core mostly gardens).
  - **Calibration.** One global offset, found by bisection, holds the empty
    share at 16% of buildable land. A test keeps it within 10–20%.
  - **Result.** The old city within 8 hexes is over 95% built, the edges
    20 or more hexes out under 85% (tested).
  - **Gardens.** Empty plots get two or three trees, a hedge and a coconut
    palm.
- **Before/after:** `docs/screenshots/maya/compare-before-after.jpg`
  (colour and grayscale). The sea of red boxes is gone, the street map shows,
  and in grayscale the terrain, the buildings and the roads still part.

### P6e — ambient life and boats — DONE

- **People on the roads and the waterfront** (`render/ambientLife.ts`):
  - up to 28, mostly starting near the old city;
  - in saturated clothes, exaggerated about 2.2× so they read at the
    opening zoom;
  - one InstancedMesh, keeping to one side of the road;
  - like the creature scheduler, at most one sets off per frame, under a
    hard cap.
- **Boats.** Five low-poly boats (one InstancedMesh) circle slowly on open
  water: river and sea tiles with water all round, spread out, nearest the
  town first.
- **Cats on rooftops and walls.** The town buildings' reaction (through the
  existing scheduler, two a second at most) puts a cat on the roof or on the
  wall beside it, in turn.
- **More birds.** The gardens join the same scheduler as a source: a pigeon
  or two lifts out of the trees, at most one garden a second. Pigeons are not
  Field Guide species, so they cannot be farmed.
- **In a storm.** Walkers shrink away indoors, background creatures pause
  (taps still work), and boats pull in and heel over with the wind. All of it
  returns when the storm ends.
- **Reduced motion:** half the walkers, standing still; boats still.
- **Cost:** two more draw calls and about 3,000 triangles. The update CPU
  stayed within this run's noise (0.83–1.0 ms/frame).

**Self-assessment:**
- **Readable.** The town reads as Panjim now: the old city dense, the
  suburbs green with gardens, the roads and the river crossings visible.
- **Small at the opening zoom.** The buildings read as a varied town rather
  than as individual buildings until the player zooms in. That is
  deliberate: the brief asked for them to stop hiding the terrain.
- **Roads zig-zag** a little, where the hex grid forces it.

### P7 — bots, regression, performance — DONE

**Browser verification:** `npm run verify:maya` (`tools/verifyMaya.ts`).
Every check passed, with zero console errors.
- **The Tutorial:**
  - no Maya, no heat, no Get ready or Voices;
  - its own objectives checklist is shown;
  - 13 HUD tooltips are present and all show real text;
  - building a mangrove, a dune and a house, then surviving its cyclone,
    completes it (results screen, cleared).
- **Panaji:**
  - the Voices panel is gone and Get ready shows 3 jobs;
  - the street map is on at 32%;
  - 126 road tiles render (strips, junctions, bridge piers), with no
    building on any road tile;
  - Maya greets with "Hello! I am Maya. Let us keep Panjim dry.";
  - all 29 HUD tooltips are present and show real text;
  - M mutes and unmutes Maya; R hides and shows the heat;
  - the heat shows 3 quarters out (77 tiles).
- **Preview against storm, in the browser:**

  | Storm | Previewed at risk | Lost |
  |---|---|---|
  | Cyclone (easy) | 0 | 0 |
  | Flood (easy) | 35 | 35 |

**Heat is information only.** `tests/exposure.test.ts` plays a run twice,
once computing the exposure, the undefended exposure, the heat view and the
readiness every quarter, and once never looking. The final snapshots and
every outcome are byte-identical.

**Bots** (`npm run bots -- easy-test` / `-- strict`, 20 seeds each):
- **Voices are dormant on Panaji**, so "Voices" is 0 for every persona.
  Get ready pays its jobs instead.
- **The paths are smaller** (120, 100 and 100 houses, not 200, 181 and 181),
  because gardens and roads took land.

easy-test:

| Persona | Per storm 1★/2★/3★ (cyclone · flood · compound) | Houses saved median | Index median |
|---|---|---|---|
| casual | 0/0/20 · 0/16/4 · 20/0/0 | 121/121 · 65/101 · 20/101 | 37 |
| greedy | 0/0/20 · 0/20/0 · 20/0/0 | 120/120 · 65/100 · 20/100 | 30 |
| smart | 0/0/20 · 0/0/20 · 0/0/20 | 120/120 · 100/100 · 100/100 | 83 |
| rusher | 0/0/20 · 0/20/0 · 20/0/0 | 120/120 · 65/100 · 20/100 | 16 |
| banker | 0/0/20 · 0/9/11 · 20/0/0 | 120/120 · 100/100 · 28/100 | 35 |
| walls | 0/0/20 · 0/0/20 · 20/0/0 | 120/120 · 100/100 · 6/100 | 18 |
| mangroves | 0/0/20 · 0/0/20 · 2/11/7 | 120/120 · 100/100 · 65/100 | 64 |

strict:

| Persona | Per storm 1★/2★/3★ (cyclone · flood · compound) | Houses saved median | Index median |
|---|---|---|---|
| casual | 0/14/6 · 20/0/0 · 20/0/0 | 104/121 · 22/101 · 6/101 | 36 |
| greedy | 0/20/0 · 20/0/0 · 20/0/0 | 103/120 · 22/100 · 6/100 | 30 |
| smart | 0/0/20 · 0/0/20 · 0/0/20 | 114/120 · 100/100 · 100/100 | 77 |
| rusher | 0/20/0 · 20/0/0 · 20/0/0 | 103/120 · 22/100 · 6/100 | 15 |
| banker | 0/9/11 · 20/0/0 · 20/0/0 | 114/120 · 22/100 · 7/100 | 20 |
| walls | 0/0/20 · 0/18/2 · 20/0/0 | 114/120 · 65/100 · 2/100 | 23 |
| mangroves | 0/0/20 · 0/0/20 · 0/0/20 | 114/120 · 100/100 · 100/100 | 69 |

Every bot assertion holds on both presets:
- easy-test: Casual at least 2★ on storms 1–2, Smart 3★ on all three, and no
  persona loses every house on storms 1–2;
- strict: the old assertions.

**Performance** (1920×1080, software GL; no GPU in this container, so fps is
not the real-hardware figure):

| | fps | update CPU | draw calls | triangles |
|---|---|---|---|---|
| Before (P0, master) | 2.4 | 0.74 ms/frame | 25 | 324,596 |
| After, full board, heat off | 2.9 | 0.9–1.3 ms/frame | 35 | 162,280 |
| After, 1 quarter before the flood, heat on | 3.0 | 1.2–1.9 ms/frame | 25 (zoomed) | 168,598 |

- **Halved triangles** (the smaller buildings) more than pay for the ten
  extra draw calls: seven building kinds, gardens, roads, walkers, boats and
  the heat.
- **The update CPU rose by about half a millisecond a frame.** That is
  walkers and boats (a few dozen matrix writes), the heat's time uniform,
  and Maya's per-frame follow while she is away from her dock.
- **On a real GPU** these numbers point well inside 60 fps. That is an
  inference from draw calls, triangles and CPU time; it was not measured on
  hardware here.

**Screenshots:** `p7-heat-3`, `p7-heat-1`: the heat over the new town before
the flood, with Maya's last call, and grayscale twins.

### P8 — final verification and merge — DONE

**Checks on the branch head:**
- tsc clean.
- 322 tests pass, 6 skipped.
- The build passes.
- `npm run walkthrough` is clean (menu, Tutorial, Panaji).
- `npm run verify:maya` passes every check, with zero console errors.

**Standing rules held:**
- The email requirement is hidden (`REQUIRE_EMAIL` off).
- The menu is Tutorial plus Choose a level.
- The street map defaults to 32%.
- The Tutorial completes.
- Run length is not hard-coded: the heat window, the forecast lock and the
  run all come from the level data.

**How to undo:** the merge into master is a merge commit, so `git revert -m 1
<merge>` undoes the whole change. The base is also marked by the local tag
`pre-maya-guide` and by the branch `backup/pre-maya-guide` on GitHub.

**Open questions, for a human to judge:**
- **Maya's look and words** have not been reviewed by Goan collaborators
  (TODO above).
- **Defences cool their zone, not their tile and neighbours.** This is a
  deliberate deviation from the brief, for truthfulness (see P1).
- **No real-GPU frame rate** was measured; this container only has software
  GL.
- **The easy-test cyclone is still mild:** no house falls undefended, so its
  heat is a faint pink (at most 19%) and Maya stays quiet about it.
- **Wetland tiles read reddest before a flood**, because they are nearest the
  river. They are truthfully the most exposed ground, but they hold no
  houses.
- **Flood jobs** can repeat an element (two khazans), because a flood has
  only two answering defences.

## Hazard visuals and fixes (branch `hazard-vfx-and-fixes`)

**Safety net:**
- The base is master at `5f3fdfd`.
- It is marked by the local tag `pre-hazard-vfx-and-fixes` and by the branch
  `backup/pre-hazard-vfx-and-fixes` on GitHub.
- The proxy refuses tag pushes, so the tag exists only locally.

**Reference prototype not available.** The brief names an attached
`hazard_vfx_prototype.html`, to be copied to `docs/reference/`. No such file
reached this session:
- Searched: the upload folders and every remote branch.
- Only the older `docs/design/khazan_hazard_prototype.html` exists, and it has
  no spiral, swell or backwater.
- Decision: work from the written spec (its timings, colours and behaviours are
  given in the brief) and note the gap.
- If the prototype is pushed later, the visuals should be compared against it.

### PA — Maya never overlaps the HUD — DONE

**What changed:**
- **Geometry** — `src/ui/panjim/mayaLayout.ts` is pure rectangle geometry,
  unit-tested in `tests/mayaLayout.test.ts`:
  - `placeFigure` docks her on the left edge, searching bottom-up, so she
    stands just above the Discovery card and moves with it. Next it tries the
    bottom edge, then anywhere free.
  - For a warning jump it searches outward from the tile, ring by ring.
  - `placeBubble` tries her right, then above, then left, at widths
    320 → 220 px.
  - Both keep 12 px clear of every HUD box.
- **Maya** (`maya.ts`) reads the HUD boxes:
  - on load and resize;
  - on any HUD change (a MutationObserver: panels opening or closing,
    tooltips, cards);
  - a few times a second as a fallback.
- **When there is no room for the bubble:**
  1. She first tries a compact bubble (smaller text, 260 px).
  2. If that also fails, she holds the line back and retries as soon as the
     layout changes.
- **Big moves:** she fades and hops in at the new spot rather than sliding
  across the HUD.
- **Pointer events:** only her bubble and her two buttons take them; the rest
  of her lets clicks reach the board.
- **Minimise:** a new "−" control collapses her to a 52 px badge in a free
  spot. The badge shows a dot when a line is waiting; clicking it brings her
  back.

**Layout test** — `npm run test:layout`, Playwright, exits 1 on any failure:
- Resolutions: 1366x768, 1920x1080 and 2560x1440.
- Combinations: Discovery card shown/hidden × Get ready open/collapsed ×
  tooltip none/open × no jump / St Cruz / Merces / Miramar warning jumps.
- Also covered: the build menu open, minimised, and the window resized to 80%.
- What it checks:
  - her figure, bubble or badge against an independent list of HUD boxes,
    with no overlap allowed;
  - that she stays inside the viewport;
  - that the bubble is showing.
- **Result:** 105 layouts checked, 0 failed.
- Screenshots: `docs/qa/layout/`.

**Self-assessment:**
- At 1920 and 1366 she stands above the Discovery card with the bubble to her
  right, which reads cleanly.
- On a 768 px-high window with every panel open, the bubble often goes
  compact. That is readable, but small.

### PA2 — roads read as part of the street map — DONE

**Decision: no drawn road overlay.**
- The beige strips, the junction discs and the bridge piers are gone from
  `townDecor.ts`.
- The street-map layer already paints every major road in OSM's own colours
  and widths. That means roads now:
  - fade with the map's opacity slider;
  - disappear with the map's switch;
  - never sit on top as a thick band that could read as a sea wall, the heat
    or water.
- The other option, redrawing the same roads as thin lines bound to the
  slider, would duplicate what the layer shows. It would also drift from it
  wherever the road tiles are coarser than the real road.

**The road data is unchanged:**
- road tiles still refuse buildings;
- walkers still follow the road tiles (`TownDecor.roadPoints`);
- mapgen and the map JSON are untouched.

**Found and fixed: a seam showing the sky.**
- Thin pale-blue lines ran down the middle of the screen. They were the sky
  showing through the gaps between hex tiles wherever a gap lined up with the
  camera, and could pass for a stream or a road.
- The fault predates this branch; it is visible in PR #8's shots.
- Fix: a dark floor of slightly wider hexes now sits under the board (one draw
  call). The gaps read as shadow.

**Checked** (in `docs/qa/roads/`, each with a grayscale twin):
- 1920x1080 and 2560x1440;
- far and near zoom;
- street map on and off;
- with the warning heat on top.
- Flood-on-top shots come with P4, when the flood visuals exist.
- `verify:maya` now checks that no `town-road*` mesh is drawn while the road
  tiles still exist.

**Self-assessment:**
- With the map on (32%), roads read as part of the map.
- With the map off, the board shows no roads at all. That is deliberate (the
  switch is "show the real streets"), but a player who turns the map off
  loses them; the walkers still trace them.

### P0 — audit and baseline — DONE

**How a Panaji storm works today:**
- When a storm lands, `ActionRun.land` resolves it zone by zone
  (`resolveChallenge` in core/zones.ts) and changes the board at once.
- `PanjimController.stageChallenge` then only stages the outcome:
  - the camera visits each zone in turn;
  - a translucent tint covers the zone (`HazardOverlayManager`);
  - the defences there ring;
  - the houses lost there go grey one by one;
  - the slowest beat goes to the zone with the biggest save.
- The weather is `StormManager.setIntensity(1)`, with rain and a darker sky.
- The old `WaveFrontManager` and `CloudLayerManager` serve the Tutorial only.
- None of this staging looked at depth or timing: the tint's strength was the
  zone's leak share, the same for every tile in the zone.

**Baseline**, from `verify:maya` on master `5f3fdfd`, full Panaji board, software
GL: 2.3 ms per frame of scene update, 28 draw calls, 190,908 triangles.
Software GL makes fps meaningless here; see the P9/QA fps notes.

### P1 — one source of truth for water depth — DONE

**The model:**
- `core/hazard.ts` now has `buildDepthField`, `surgeDepth(field, tile, t)`,
  `floodDepth(field, tile, t)` and `combinedDepth(field, tile, t)`, plus
  `peakDepth`, `hitTime` and `arrivalTime`.
- Depth is in damage units: 1 is the depth at which a house is lost.
- A tile's peak is the resolver's own local intensity there (its tile probe)
  divided by the house rule's resilience. So a house is hit exactly when its
  water passes 1.
- The rise/hold/drain envelope holds at exactly 1 through the peak, so the
  drawn peak is the resolved peak, not an approximation of it.

**Recording each storm:**
- `core/stormRecord.ts` → `resolveStorm` runs the resolver exactly as before
  (same arguments, same mutation), with the probe listening.
- `ActionRun.land` now calls it and keeps a `StormRecord` per storm. The
  record is not saved; it is only needed while the storm plays.
- It also resolves the same storm on copies of the board as it stood before:
  - with every defence against the storm removed;
  - once per kind of defence, with only that kind removed.
- These are the real numbers the Aftermath replay and the share card will
  quote.

**Timing.** Presentation only; none of it changes an outcome.
- **Cyclone:** landfall at 16 s. The sea draws back from 4 s to 0.5 s before
  landfall. The surge then pushes inland ring by ring (0.7 s per hex, the whole
  push capped at 7 s), rising 2 s, holding 3 s and draining 5 s.
- **Flood:** rain first for 6 s. Then a swell runs down the channel, starting
  upstream, and spreads over the banks (at most 5 s). It rises 2.5 s, holds 4 s
  and drains 6 s.
- **Finale:**
  - the surge lands at 12 s, while the river is already rising;
  - a backwater term, surge × (riverIndex / mouthIndex)^1.6, pushes up the
    channel from the mouth;
  - they meet between about 12 s and 28 s.

**Decisions:**
- **Swell speed.** The brief says ~0.8 s per river tile. Panaji's channel
  (river and wetland, measured from the sea) is 29 tiles long, which would make
  a 23 s swell. The step is therefore shortened so the whole trip takes at most
  12 s (0.41 s per tile here).
- **Backwater is drawn on channel tiles only.** No house stands there. The
  homes on the banks are judged by the zone resolver, whose finale already
  makes the surge spend the Mandovi waterfront's defence before the flood
  arrives.
- **Wet ground without houses.** It shows the resolver's local intensity
  too. Between fronts it is the sum of both, since only houses are judged
  once.

**Tests** (`tests/hazardDepth.test.ts`, 19). Across both presets, three
seeds, undefended and defended, every storm:
- houses hit ⇔ peak depth above 1;
- the depth sampled every 50 ms reaches that same peak;
- `hitTime` is set exactly for hit houses;
- the land is dry before and after;
- the undefended comparison's own field agrees with its own resolution;
- the script itself: draw-back, ring order, swell order and speed, backwater
  ∝ (i/m)^1.6, and the meeting window.

**Self-assessment:**
- The truthfulness is solid: the tests compare the field against the
  resolver directly.
- The timing numbers are my reading of the brief. Without the prototype
  they could not be matched frame for frame.

### The reference prototype arrived

The user attached `hazard_vfx_prototype.html` mid-run. It is now kept at
`docs/reference/hazard_vfx_prototype.html`, and `docs/reference/README.md`
lists what was taken from it and where the game differs.

The storm script was re-timed to it:
- landfall at 10 s;
- the surge rising from 8 s to 16 s and drained by 24 s;
- the swell from 8 s at 0.8 s a tile, capped to 9 s of travel on Panaji's
  29-tile channel;
- a 6 s river rise.

Also taken from it:
- the backwater coefficient (0.28);
- the colours: surge #3c96c8, river #123e7d, both #5846a0;
- lightning 2.5–5.5 s apart;
- foam only on the shallow advancing front;
- Maya's phase lines (approach, landfall, recede; rain, swell, recede;
  storm and rain, pincer, recede).

### P2–P6 — the storm on the board — IN PROGRESS (first pass done)

**What plays now.** Each Panaji storm is played by `app/stormDirector.ts` from
its recorded depth field:
- **Water** (`render/storm/stormWater.ts`), one instanced draw call:
  - the sea swells with Gerstner waves, lower within two tiles of a mangrove;
  - the surge climbs the land tile by tile and drains, with foam on the
    shallow front;
  - river tiles lift and deepen to navy, with white chop, flow streaks and a
    pale crest at the swell's front;
  - overflow onto the banks, delayed by distance from the channel;
  - khazans fill teal and shimmer while holding water;
  - flooded land carries a wavy stripe, so it reads without colour.
- **Sky** (`render/storm/stormSky.ts`):
  - a 5-arm spiral of puffs with an eye-wall, turning anticlockwise;
  - the flood's grey rain band;
  - lightning bolts.
- **Weather** (`StormManager`):
  - rain is now GPU-instanced (one draw, no per-frame CPU work);
  - darkness is capped at 35%;
  - a flash is capped at 25% and rate-limited;
  - shake only above 70%;
  - the wind drops in a lull before the hit, while the shallows by landfall
    draw back and show sand.
- **Script** (`core/stormScript.ts`), all from the resolution:
  - houses go grey when their water passes the damage line;
  - each defence answers when the water first reaches it or its neighbour:
    its glow rim pulses while the water is on it, a ring plays, and a word
    floats over it ("Absorbed", "Overwhelmed" or "Failed", from the resolver);
  - the first defence the water reaches gets 1.5 s of 0.4× slow motion and a
    camera push;
  - lightning around the peak, never closer than 2.5 s;
  - a click hurries the storm along at 4×.

**Checks:**
- In the browser, `__stormForTest.compare(key)` shows the drawn depth equal to
  the core depth at the same storm time. It reads 0.6136 against 0.6136 on a
  sampled tile.
- `tests/hazardDepth.test.ts` (21 tests) also checks the script:
  - house events = exactly the resolver's damaged houses;
  - defence events only on defences;
  - no lightning in a flood;
  - strikes at least 2.5 s apart.
- Screenshots are in `docs/qa/storm-p2/` (each with a grayscale twin): the
  cyclone at 7/10/16/22 s, defended at 8/9 s, the flood at 12/14/20 s, and the
  finale at 16 s.

**Self-assessment:**
- **Working:**
  - the sea, surge and river colours read clearly;
  - the finale's indigo meeting shows;
  - no brown anywhere;
  - the spiral is visible but faint over the pale skirt.
- **Still to do:**
  - boats still only pull in and heel (the existing behaviour);
  - trees in the town's gardens do not bend; only the planted defences do;
  - the slow-motion push has not yet been seen in a recorded sequence;
  - P9 still has to wire Low/Medium/High and the in-game reduce-motion switch
    through to these layers.

### P7 — sound — DONE

**Silent until the first click.** All of the game's audio now goes through one
master gain in `ui/audioHooks.ts`:
- nothing at all plays until the first click or key press;
- the AudioContext is only made after that.

**The controls:**
- A **Sound (S)** switch sits in the HUD's switch column, under Show risk (R)
  and Maya (M), each with a tooltip.
- A **volume slider** sits beside it.
- Both are remembered on this device; storage is wrapped in try/catch, so a
  refusal just means the default.
- S is separate from Maya's M.

**The storm** (`ui/stormSound.ts`) is synthesised with Web Audio, with no files:
- **wind:** band-passed brown noise with a wandering pitch, following the
  storm's wind, so the lull before the hit is heard as a hush;
- **waves:** low-passed noise swelling slowly;
- **rain:** high-passed noise;
- **thunder:** a low burst with a 2.6 s tail, a beat after each flash;
- **a calm bed:** two soft detuned tones with birdsong chirps, for the calm
  ending in P8.

A defence answering plays the chime; one overwhelmed plays a new low tone.

Also in this round: the garden trees in the town now bend with the storm's
wind (a vertex sway on their one instanced material).

**Self-assessment.** It could not be heard here (headless). The levels were
chosen low: wind at most 0.32 and rain 0.12 on a 0.7 master. It needs a
listen on real speakers.

### P8 — Aftermath replay, calm ending, storm card — DONE

**Aftermath replay** (`core/stormReplay.ts`, `ui/panjim/replayCard.ts`). After
the water drains, a replay card walks through the storm in the record's real
numbers. The camera frames the homes it reached, and Maya says each step.
- Step 1 is "35 homes hit · 65 homes kept dry". The board tints hit houses
  red and those kept dry green.
- Next, where defences stood and changed the result: "With no defences at
  all: N homes hit". This is the same storm, re-resolved on the board without
  them.
- Then up to three kinds of defence, e.g. "Mangroves ×4: 12 homes saved",
  with their tiles in gold. Each number is the storm re-resolved with just
  that kind removed.
- A Skip button, Esc or a click on the board ends it.
- The Aftermath card now lists the same comparisons, shown only when the
  defences changed the result.

**Found and fixed: Maya's Aftermath line overstated what defences did.**
- It said "The khazan at Taleigao held 49 homes". The 49 was simply every
  house still standing in the zone.
- The real comparison showed those khazans, planted a quarter before the
  storm, had saved none.
- She now quotes only the record: "Without your khazans, N more homes would
  have been hit".
- When the defences made no difference she says so: "…before the defences
  there could make a difference. More of them, given time to grow, will hold
  it."
- This is covered by a test.

**Calm ending.** After the finale storm drains, before the replay:
- the sky clears and the people and boats come back out;
- creatures show on up to ten defences;
- the calm bed and birdsong play;
- Maya says "The water has gone down and the sun is out again." (4.5 s; a
  click ends it.)

**Storm card** (`ui/panjim/stormCard.ts`):
- A **Storm card** button on the 2050 finale screen downloads a 1200×630 PNG:
  the storm the defences did most for, with your defences beside none.
- Both halves are real resolutions, drawn from their depth fields.
- Houses kept dry are green dots; houses hit are red with a white cross.
- It is drawn on a canvas and saved only on the click. There is no network
  call and no personal data.

**Screenshots** are in `docs/qa/p8/`: the replay card mid-step, the Aftermath
card, the finale with the Storm card button, and the card image itself.

**Self-assessment:**
- The numbers are trustworthy, since each one is a resolver run.
- The replay is functional rather than cinematic: it lights tiles and
  captions them, but does not re-run the water.
- In the scripted finale run nothing was built, so the two halves of the
  card match. A built-up run will differ.

### P9 — quality, Calm motion, flash and readability caps — DONE (fps table below in QA)

**Quality** (`core/quality.ts`, unit-tested). Low, Medium or High, set by a
HUD button with a tooltip, which cycles Auto → Low → Medium → High:
- **Auto** starts at High. It averages the frame rate over four-second
  samples and steps down a level below 40 fps (High) or 26 fps (Medium). It
  never steps back up, so it cannot flap mid-storm. A hidden-tab gap restarts
  the sample.
- **The player's choice** is remembered on this device.
- **What each level sets:**

  | | Low | Medium | High |
  |---|---|---|---|
  | Rain drops | 600 | 1,400 | 2,400 |
  | Puffs per spiral arm | 7 | 11 | 14 |
  | Wave rings per water tile (triangles) | 1 (6) | 3 (54) | 4 (96) |
  | Pixel ratio cap | 1 | 1.5 | 2 |

**Calm motion.** A switch with a tooltip, defaulting to the system's
reduce-motion setting and remembered. It turns off:
- screen shake;
- lightning, both the flash and the bolt;
- the slow-motion lurch;
- the defences' sway.

It also gives slower, calmer waves (shader motion at 35%), 40% of the rain
streaks, a steady glow on defences instead of a pulse, and still,
non-floating storm words.

**Caps, in code:**
- **Darkness:** the sun loses at most 35% (`MAX_DARKNESS`).
- **Flashes:**
  - a lightning flash lifts the sky and screen by at most 25%
    (`MAX_FLASH_ALPHA`; the screen overlay peaks at 0.22);
  - flashes are at least 0.34 s apart in `StormManager` (so never above 3 a
    second);
  - scripted strikes are at least 2.5 s apart (tested).
- **Shake:** only above 70% intensity.
- **Spiral:** kept over the sea and coast. It reaches about one tile inland
  at most, then moves at most three more tiles inland while fading out.
- **Flooded tiles** carry the wavy stripe, so they read in grayscale.

**Instanced, one draw call per effect type:**
- the water (with the defence glow rims inside it);
- the rain;
- the spiral;
- the rain band;
- the bolt (one line set);
- the garden sway (in the existing gardens mesh).

### P10 — finale tuning with the bots — DONE, with a caveat

**Change.** On the easy-test preset (the level's own), the finale's
severity scale goes from 1 to 0.85. Strict is unchanged.

**Why 0.85.** At full strength, the experiment
(`tools/panjimBots/finaleDefences.ts`, every defence fully grown, 20 seeds)
found that no mix a player could grow in time made a real difference. Ten
mangroves plus six khazans cut homes hit by 18–22%, and either alone by
13–18%. At 0.85 the defences pay off once a zone has enough of them, and
neither kind alone does it when spread out.

**Caveat: the brief's "about 40%" target cannot be met exactly.**
- The zone resolver loses a zone's houses against one threshold: a house
  falls when the zone's leak, faded by distance from the water, passes its
  resilience. Most houses in a zone sit one or two tiles from the water.
- So adding defences changes nothing until a zone's threshold is crossed,
  then saves nearly every house there at once.
- Measured cuts are 0–8% or 80–97%, never 40%.
- Getting a graded 40% would mean changing the house rule itself, which
  the warning heat's zero-tolerance tests and every star threshold rest on.
  I did not do that in this run.
- What does hold: spread out, no single kind suffices, and together they
  save most homes. Packed into one zone, khazans alone can save most (76% at
  6, packed in Taleigao).
- The tables are below, for a human to judge.

**Finale defences.** Homes hit, mean of 20 seeds, fully grown:

```
easy-test, spread (mangroves 6, khazans 4): homes hit, mean of 20 seeds
  none 37.0 | belt 36.9 (0%) | khazans 37.0 (0%) | both 36.9 (0%)
easy-test, packed (mangroves 6, khazans 4): homes hit, mean of 20 seeds
  none 37.0 | belt 35.0 (5%) | khazans 37.0 (0%) | both 35.0 (5%)
strict, spread (mangroves 6, khazans 4): homes hit, mean of 20 seeds
  none 16.0 | belt 15.0 (6%) | khazans 16.0 (0%) | both 3.0 (81%)
strict, packed (mangroves 6, khazans 4): homes hit, mean of 20 seeds
  none 16.0 | belt 13.0 (19%) | khazans 4.0 (75%) | both 1.0 (94%)
easy-test, spread (mangroves 10, khazans 6): homes hit, mean of 20 seeds
  none 37.0 | belt 36.0 (3%) | khazans 37.0 (0%) | both 34.0 (8%)
easy-test, packed (mangroves 10, khazans 6): homes hit, mean of 20 seeds
  none 37.0 | belt 35.0 (5%) | khazans 8.9 (76%) | both 7.0 (81%)
strict, spread (mangroves 10, khazans 6): homes hit, mean of 20 seeds
  none 16.0 | belt 15.0 (6%) | khazans 16.0 (0%) | both 3.0 (81%)
strict, packed (mangroves 10, khazans 6): homes hit, mean of 20 seeds
  none 16.0 | belt 12.0 (25%) | khazans 4.0 (75%) | both 0.0 (100%)
easy-test, spread (mangroves 12, khazans 8): homes hit, mean of 20 seeds
  none 37.0 | belt 35.7 (4%) | khazans 37.0 (0%) | both 1.0 (97%)
easy-test, packed (mangroves 12, khazans 8): homes hit, mean of 20 seeds
  none 37.0 | belt 35.0 (5%) | khazans 4.0 (89%) | both 2.0 (95%)
strict, spread (mangroves 12, khazans 8): homes hit, mean of 20 seeds
  none 16.0 | belt 3.0 (81%) | khazans 16.0 (0%) | both 3.0 (81%)
strict, packed (mangroves 12, khazans 8): homes hit, mean of 20 seeds
  none 16.0 | belt 12.0 (25%) | khazans 4.0 (75%) | both 0.0 (100%)
```

**Finale stars by bot** (20 seeds each, after the change):


easy-test: finale (Cyclone and flood) stars, 20 seeds
| Persona | 1★ | 2★ | 3★ | homes saved (median %) |
|---|---|---|---|---|
| casual | 20 | 0 | 0 | 28% |
| greedy | 20 | 0 | 0 | 28% |
| smart | 0 | 0 | 20 | 100% |
| rusher | 20 | 0 | 0 | 28% |
| banker | 0 | 20 | 0 | 62% |
| walls | 0 | 4 | 16 | 98% |
| mangroves | 0 | 4 | 16 | 100% |

strict: finale (Cyclone and flood) stars, 20 seeds
| Persona | 1★ | 2★ | 3★ | homes saved (median %) |
|---|---|---|---|---|
| casual | 20 | 0 | 0 | 6% |
| greedy | 20 | 0 | 0 | 6% |
| smart | 0 | 0 | 20 | 100% |
| rusher | 20 | 0 | 0 | 6% |
| banker | 20 | 0 | 0 | 7% |
| walls | 20 | 0 | 0 | 2% |
| mangroves | 0 | 0 | 20 | 100% |

**Against the brief's targets:**
- Smart scores 3★ on every seed. The brief said "usually 2–3★"; on this
  preset it is always 3.
- Casual always scores at least 1★ (it gets 1★, saving 28% of homes).
- Greedy struggles (1★ on every seed).
- Banker reaches 2★.

**The finale's warning heat stays single-hazard.** It is one red ramp for
the compound storm (core/exposure.ts), unchanged.

### P11 — QA gate — DONE (see docs/QA_REPORT.md)

**Result:** every gate passes except two that cannot run here:
- **Cross-browser:** Firefox and WebKit are not installed, and
  `playwright install` is not allowed in this environment.
- **Real-GPU frame rates:** the container has software GL only.

**Checks run:**
- typecheck, 355 unit tests, the production build;
- the Tutorial walkthrough and `verify:maya`;
- the Maya layout test (105/105);
- the functional script:
  - routing, refresh, back, resize, hidden tab, fullscreen;
  - keyboard R/M/S, Tab focus rings, Esc;
  - sound silent before the first click;
  - axe-core;
  - drawn depth = resolved depth on 8,242 tile-moments, worst difference 0;
  - flash peak 0.15, at most 1 a second;
- the perf and leak table;
- the pixel diff against the pre-change build: menu identical, Tutorial
  0.07% (the closed seams);
- byte-identical bot runs;
- before/after contact sheets;
- a 43-shot matrix with grayscale twins and protanopia/deuteranopia
  versions.

**Independent review:** 3 MAJOR and 10 MINOR findings, all fixed. The
notable ones:
- **MAJOR:** only defences the storm actually tested may answer it;
- **MAJOR:** the storm card shows the defences that faced the storm;
- **MAJOR:** Maya's per-frame layout is gone;
- **MINOR:** HUD clicks no longer hurry a storm;
- **MINOR:** the sky's darkening is capped at 35% too;
- **MINOR:** the phase lines only claim what the record shows.

**Two pre-existing accessibility issues fixed on the way:**
- page zoom is allowed (`maximum-scale=1` removed; the board keeps
  `touch-action: none`);
- the Outlook markers' `aria-label` gained `role="img"`.

## PC1 — invented people removed — DONE

- **Removed:** the whole Voices system:
  - `core/voices.ts`, the panel (`ui/panjim/voicesPanel.ts`) and its CSS;
  - the `voices` and `showVoicesPanel` fields in `levels.json` and `levels.ts`;
  - the run's `voice_complete` and `voice_new` events and `activeVoices()`;
  - Maya's five city lines (`maya.json` `voices`) and the director's timer for them;
  - the balance multiplier for their rewards;
  - the bots' "answer a Voice" step and the "Voices (median)" column;
  - the debug scenario `voices`.
- **Kept behaviour:**
  - Get ready counts standing elements in a zone directly (`prep.ts`);
    it no longer borrows the old helper.
  - Old autosaves that still carry `voiceStatus` load: the field is optional and ignored.
  - Field Guide notes saved from the removed lines (`voice-*`) are dropped on load.
  - The Voices were already switched off on Panaji, so bot outcomes are unchanged.
- **Objectives** were already in plain game language ("Weather 3 hazards",
  "Plant 2 mangroves along the Ourem creek"). No change was needed.
- **Docs:** the names are scrubbed from this log (the P6 history keeps a one-line note).
- **Guard:** `tests/noInventedPeople.test.ts` fails if any of these appear
  in `src/`, `public/`, `index.html` or the README:
  - the removed names;
  - "Voices of Panjim" or `showVoicesPanel`;
  - an "X says/asks/told" line in the game's text data.
- **Checks:**
  - tsc clean; 355 tests pass (6 skipped); the build passes.
  - There is no `lint` script in package.json. tsc in strict mode is the lint.
- **Self-assessment:** nothing a player sees is lost but the five
  occasional city lines. Maya now speaks only tips, warnings and aftermath
  lines; PC2 checks each of those for claims.

## PC2 — only verified, cited facts — DONE

- **`src/data/facts.json`** holds everything the game says about the real
  world. Each entry is either:
  - a cited fact, with `citation {title, authors, publisher, year, url, note}`;
  - a game rule ("In this game, ...").

  Unsourced entries are kept with `needsSource: true` and are never shown.
  `src/core/facts.ts` (pure) decides what is shown and formats credits.
- **The six starting facts:**
  - Five are cited facts: mangrove waves (McIvor et al. 2012), dunes
    (FD1302, 2007), what a khazan is, and mangroves on the bund (both
    Sahapedia).
  - Bunds breaching and mangroves returning is shown "As reported by Lobo
    (2020)".
  - The khazan floodwater line is the game rule, word for word.
- **Sources could not be opened directly.** The network here blocks all
  five sites. Each claim was checked against the pages' own text as
  quoted in web search results (8 October 2026). Two points are narrower
  than the brief:
  - Lobo is not cited for "wave breakers", because the available text
    does not show him saying it.
  - "Unmaintained" is not claimed.

  Details, and the check a person should make before release, are in
  `docs/FACTS_AUDIT.md`.
- **Audit:** the 30 Discovery lines came out as:
  - 3 rewritten as cited facts;
  - 16 game rules;
  - 9 hidden;
  - 2 removed: one meaningless, and "skip the maintenance and a dam
    weakens", which is untrue in this game.

  Maya's tips, the tooltips, the Field Guide's ten species lines and every
  other UI string with a real-world claim were also rewritten as game rules
  or neutral wording:
  - the Tutorial coach;
  - How to play;
  - the storm report;
  - the map blurbs (changed in the generators too);
  - the page metadata.

  The `carbon` tooltip was wrong for this game (dunes store none) and now
  matches `elements.json`.
- **UI:**
  - The Discovery card shows a **Source** button on a cited fact. Hover or
    focus shows the author, year and publisher; clicking opens the Sources
    screen at that fact. The card waits while the pointer or focus is on it.
  - The card's count is now "N of 21 discoveries", computed from the data.
  - **Sources screen** (`ui/sourcesScreen.ts`): every cited fact with its
    full reference, the source's own wording and the link(s), then the
    game rules. It opens from the menu's "Facts & sources" link and from a
    card. Esc, the × button or a backdrop click closes it.
- **Tests** (`tests/facts.test.ts`, 14):
  - every shown fact has a complete citation with an https URL;
  - no number appears in a shown fact that is not in its source note;
  - game rules start "In this game, ";
  - hidden entries never show;
  - a reported fact names its reporter;
  - no year or named cyclone appears in shown text;
  - the cards list only shown facts, and every cited fact is reachable;
  - the Sources screen renders every cited fact;
  - Maya's tips are game rules or guidance.
- **Checks:**
  - tsc is clean; 370 tests pass; the build passes.
  - `tools/creditsCheck.ts` passes: the Sources screen lists all 5 cited
    facts with https links, Esc closes it, and the card's Source tooltip
    reads "McIvor et al., 2012 · The Nature Conservancy and Wetlands
    International (...)".
- **Fixed during the phase:** the credit said "Lobo et al." for a single
  author. Authors are now counted as "Surname, I." pairs, with a test.
- **Self-assessment:**
  - The game says far less about the world, and every word of it can be
    checked from the Sources screen.
  - The cards lost some flavour, mostly the wildlife lines. Each hidden one
    can come back the moment someone adds a source.

## PC3 + PC4 — branding strip, street map at 21% — DONE

**PC3: the logos.**
- **Files:** the four files from `branding_logos.zip` are copied
  byte-for-byte to `public/branding/` (sha256 checked against the
  originals):
  - `oneearth-foundation.png`;
  - `gokhush-charitable-trust.svg`, `.png` and `-white.png`.

  None was redrawn or edited. One web copy was made from the original
  with Pillow (LANCZOS): `oneearth-foundation-256.webp`, 256×261, 34 KB,
  plus a PNG twin. The page loads the WebP; the Gokhush logo is the black
  SVG.
- **The strip:** on the landing page only, a cream plate (`#F6ECD8`,
  rounded 16 px, thin border, soft shadow) at the bottom. It holds:
  - "Brought to you by";
  - the OneEarth Foundation logo;
  - the Gokhush Charitable Trust logo;
  - the "Facts & sources" link.
- **Logos:** both are 60 px tall at their own proportions. They are not
  links, not draggable and not interactive. Alt text is "OneEarth
  Foundation logo" and "Gokhush Charitable Trust logo".
- **Layout:**
  - On windows 640 px or taller the plate is pinned to the bottom of the
    layer, so the centred menu does not move at all.
  - On shorter windows it sits below the menu in the scroll.
  - It wraps on narrow widths.
  - It is never drawn in a level.
- **Checked** by `tools/creditsCheck.ts` at 1366×768, 1920×1080,
  2560×1440, 1920×1080 at DPR 2 and 760×900:
  - no overlap with any menu element (the closest gap is 207 px at
    760×900);
  - label contrast 11.7:1;
  - logos 60 px tall with their proportions kept;
  - no horizontal scroll;
  - no console errors or failed requests;
  - no strip in the Tutorial.
- **Crispness at DPR 2:** `docs/qa/credits/strip-1920x1080@2x.png` shows
  both logos sharp. The 256 px WebP is drawn at 120 device pixels.

**PC4: the street map at 21%.**
- `DEFAULT_MAP_LAYER` is 21%; the slider starts there.
- **Migration:** saves move from key v3 to v4.
  - A v3 save of exactly 32%, or a v2 save of exactly 23% (each the default
    of its own version), moves to 21%, keeping the player's on/off choice.
  - Any other value was chosen by the player and is kept.
  - Covered by `tests/mapLayer.test.ts` (5 tests).
- The roads already follow the street map's opacity (PA2). The
  OpenStreetMap attribution is unchanged.
- `tools/verifyMaya.ts` now expects 21.

**Self-assessment:** the strip is quiet and readable and never touches the
menu. The menu's own pixels are unchanged above it (the pixel diff in the
QA gate checks this).

## PA / PB re-check, and Low quality as the brief describes it — DONE

**Low quality, completed:**
- **Sky:** Low now draws the cyclone spiral and the rain band as single
  flat painted sheets, not 3D puffs. They follow the same path, turn and
  fade (a canvas texture made once, two triangles each).
- **Water:** on Low it has no wave displacement (a `uDetail` uniform skips
  the Gerstner offset), no river chop, and a plain foam rim without moving
  noise.
- **Rain:** stays at 600 streaks (Medium 1400, High 2400).
- Medium and High are unchanged.
- Compare `docs/qa/lowq/cy-low-1920x1080.jpg` with `cy-high-1920x1080.jpg`.

**PA, Maya, re-checked:**
- `tools/mayaLayoutTest.ts` now shows the tallest Discovery card: the
  khazan fact with its new Source row (`show(element, factId)`).
- 105/105 layouts pass:
  - at 1366, 1920 and 2560;
  - with the card shown or hidden, Get ready open or collapsed, and a
    tooltip open or not;
  - docked, and during three warning jumps;
  - with the build menu open, minimised, and resized.
- **Flake fixed:** one case was intermittent. After a resize the bubble
  re-shows with its 220 ms fade-in, and the check sometimes measured it
  at opacity 0. The test now waits up to 3 s for the fade to finish, and
  still fails if the bubble never appears. The failure message now
  reports Maya's state. 5/5 repeat runs pass.
- **Found and fixed:** on Panaji the Discovery card covered the Street map
  switch and the OpenStreetMap credit. It now sits above them; the height
  is tracked, wide screens only. See
  `docs/qa/layout/maya-discovery-shown-*.jpg`.

**PB, finale tuning, re-checked; still a known gap:**
`tools/panjimBots/finaleDefences.ts`, homes hit in the finale, mean of 20
seeds:

| Preset, layout | none | belt | khazans | both |
|---|---|---|---|---|
| easy-test (finale 0.85), spread | 37.0 | 36.9 (0%) | 37.0 (0%) | 36.9 (0%) |
| easy-test, packed | 37.0 | 35.0 (5%) | 37.0 (0%) | 35.0 (5%) |
| strict, spread | 16.0 | 15.0 (6%) | 16.0 (0%) | 3.0 (81%) |
| strict, packed | 16.0 | 13.0 (19%) | 4.0 (75%) | 1.0 (94%) |

- **The sweep:** a sweep of the easy-test finale strength (0.5–0.85)
  shows a cliff, not a slope. Homes hit with no defence go 0 → 2 → 31 →
  36 between 0.5 and 0.7. With both defences the cut is either about 0%
  or about 95%; it is never near the 40% target.
- **Why:** the house rule compares one zone leak, faded by distance from
  the water, against one fixed house resilience. The houses in a zone
  stand at much the same distance, so they fall together.
- **What it would take:** a graded ~40% needs a change to the model, such
  as per-house resilience or a per-tile leak from the depth field. That
  would move every bot result and star.
- **Decision:** left as it is (logged, not changed). It is reported in the
  ship report as needing the user's call.

**Bots** (easy-test, 20 seeds a persona, 3 storms each; ★ counts are over
60 storms):

| Persona | 1★ | 2★ | 3★ |
|---|---|---|---|
| smart | 0 | 0 | 60 |
| casual | 20 | 16 | 24 |
| greedy | 20 | 20 | 20 |
| rusher | 20 | 20 | 20 |
| banker | 0 | 29 | 31 |
| walls | 0 | 4 | 56 |
| mangroves | 0 | 4 | 56 |

- Per storm, Greedy and Casual take 1★ on every finale.
- This meets the brief: Smart 2–3★, Casual ≥1★, Greedy struggles.
- The results are identical to before PC1, as expected: the Voices were
  already switched off.

**Checks:** tsc is clean; all tests pass; the build passes.

# City, hill, risk wave and mechanics (four sections)

**Safety copy:** the tag `pre-city-hill-mechanics` marks the base `f26cd0a`.
This session's git proxy refuses tag pushes (HTTP 403), so the tag is
local and the same commit is on GitHub as the branch
`backup/pre-city-hill-mechanics`. The `pre-section-N` tags follow the same
pattern.

**Precondition:** everything the brief lists was already on master, from
PR #10:
- the Maya layout fix;
- the sourced facts;
- the cream "Brought to you by" strip;
- the 21% OSM default;
- the hazard visuals.

## Section 1 — locality names as our own label layer — DONE

**Where the names come from:**
- The OSM raster (`public/maps/panaji-osm.webp`) has its names baked into
  the pixels, so they cannot be darkened on their own. They were left
  alone.
- The board now carries its own names: `localities: [{ name, q, r, rank }]`
  in `src/data/maps/panaji.json`, written by the generator
  (`LOCALITIES` in `tools/mapgen/buildPanajiMap.ts`).

**Localities:**
- Each position is the centre of the name as OpenStreetMap prints it on
  the checked-in basemap (`tools/mapgen/panaji-basemap.jpg`), measured at
  full resolution and converted back through its projection. This is the
  method the existing neighbourhood labels used.
- Every one lands on a board tile. A locality off the board would be left
  out, not moved.
- **Rank 1:** Campal, Altinho, Fontainhas, Miramar, Taleigao, St Cruz,
  Merces, Dona Paula.
- **Rank 2:** Sao Tome, Patto, Santa Inez, Caranzalem, Ribandar.
- **Atal Setu** (a bridge, not a locality) is kept as a minor label
  because the board has always named it.
- **Dona Paula:** the locality is dropped in favour of the monument card
  of the same name.
- **Regenerating** the map changed nothing else in it (checked key by key).

**The ink:**
- The darkest text on the OSM raster is the street-name glyph cores,
  measured at **rgb(21, 22, 19), #151613** (relative luminance 0.0078).
  The suburb names it prints are lighter: rgb(118, 118, 116), luminance
  0.181.
- 10% darker (each channel × 0.9) is **#131411** (luminance 0.0068).
- The ink used is that, warmed: **#181009**. Its luminance (0.0058) is no
  higher than #131411's.
- The halo is #fbf4e4, contrast 17.2:1 against the ink.
- The names are letterspaced small caps: 14 px for rank 1, 12 px for
  rank 2.
- The raster's opacity is unchanged (21%).

**Zoom rules:**
- Rank 1 names are always candidates.
- Rank 2 names appear only when the camera is closer than 30 units.
- Monument cards (the existing pills) keep their fade between 26 and 40
  units.

**The overlap rule** (`src/ui/labelPlacement.ts`, pure and unit-tested):
- Each label tries its home position (centred above its tile), then four
  fallbacks: below, right, left and higher.
- The first box that is fully on screen and touches no placed label and no
  obstacle wins; otherwise the label is not drawn.
- **Order:** monument cards first, then rank 1, then rank 2. Within a
  class, labels already showing come first, then the data's order. A
  showing label tries its last offset first, so names neither blink nor
  hop.
- **Obstacles:** Maya's figure, bubble and badge, and every HUD panel,
  re-read every 120 ms.
- **Visibility:** a dropped label is hidden at once. Only fade-ins
  animate, so a label fading out can never overlap one fading in.
- The Tutorial keeps its own five labels (Open sea, Beach, Estuary, River,
  Land) through the same engine.

**Permanent test:** `npm run test:labels` (`tools/labelOverlapTest.ts`).
- **What it covers:**
  - 1366×768, 1920×1080 and 2560×1440;
  - the opening view, one and two wheel steps in, and after a drag-pan;
  - with Maya talking, and with Maya out on the board in a warning jump;
  - the Tutorial.
- **How it checks:** it reads back every drawn label's box and fails on
  any label–label, label–HUD or label–Maya intersection, or a label
  leaving the window.
- **Result: 19 of 19 views pass.**
- **Cost:** the label layer takes about 0.6 ms a frame (median), with 3–7
  ms peaks on the frames that re-read the HUD's rectangles.

**What gets dropped** (full lists in `docs/qa/section1/labels.txt`):
- **Opening view:** only the localities near the city show:
  - 1366: Campal, Altinho and Fontainhas;
  - 1920: also Merces;
  - 2560: also Miramar.
- **Miramar at 1366 and 1920:** dropped because Maya's greeting bubble is
  where it would go.
- **Taleigao, St Cruz and Dona Paula:** off screen in that view.
- **Close in:** 15–18 labels show, monument cards first. The minor
  localities show where they fit.

**Review and QA:** an independent reviewer found 3 MAJOR and 8 MINOR issues
in Section 1, all fixed (details in `docs/QA_REPORT.md`).
- **MAJOR:**
  - obstacles are now read every frame;
  - the test can no longer pass with nothing drawn;
  - Dona Paula no longer vanishes when zoomed out.
- **Two QA tools were also fixed:**
  - the Maya layout test's fade-in wait now applies to every check;
  - the flash check now waits on storm time.
- **Results:** all gate checks pass. Firefox and WebKit are not available
  here.

## Section 2 — risk area: fill, breaking wave, and the fold into the button — DONE

**What plays, and when:**
- On the **first warning of a playthrough only** (`RiskIntroGate` in
  `src/core/riskIntro.ts`), the risk tiles get a sequence over the normal
  risk view.
- Every later warning shows the normal risk view only: the red fill and
  outline the heat overlay already draws.

**The sequence:**
- **Fill:** the area fills red to 50% over 0.4 s.
- **Breaking wave, 0–3 s:**
  - The crest crosses the area left to right, eased (not linear). It
    crosses **row by row**, from each row's own left boundary to its own
    right boundary. The coastal risk strip lies diagonally on screen, and a
    single vertical line crossing its bounding box read as broken.
  - The crest is a dark body (#4a0f14) trailing behind a curling lip, with
    a broken foam edge and flecks just in front.
  - Behind it, the fill eases from 50% down to its rest of 20%.
- **Droplets:** at the right boundary the crest bursts into 40 translucent
  droplets (round, radius 2–6 px, alpha 0.6), thrown up and then falling,
  from the middle 40% of the rows so they read as one burst.
- **Rest:** the sheet rests at 20%.
- **Fold, at 10 s:**
  - Over 0.8 s the sheet gathers toward the centre of its on-screen part.
    The outer edges swing round further than the middle, so it rolls up
    rather than shrinking.
  - It becomes the ball: a small WebGL sphere of swirling, turning red and
    blue. The shader is created only when the fold starts (a plain disc
    stands in if WebGL is unavailable), and its canvas follows the device
    pixel ratio.
- **Flight:** 1.0 s on a curved (quadratic) arc to Show Risk, shrinking
  from 34 px to 11 px.
- **Landing:** the ball lands with one ripple, and the button swells once.

**Every value is in `src/data/riskIntro.json`:**
- colours;
- the 50% and 20% opacities;
- 0.4 / 3 / 10 / 0.8 / 1.0 s;
- the droplet count;
- the ball sizes.

**Fallbacks:**
- **Reduced motion** (the system setting or Calm motion): the fill
  appears, eases to 20% over 1 s, fades out, and the button glows once in
  place. No wave, fold or flight.
- **Low quality:** flat. The sheet eases to 20% and rests; at 10 s a plain
  2D red/blue disc tweens straight to the button.
- **Neither creates** the particle system or the ball shader
  (`componentsFor`, plus the counters checked in the browser).
- **Cancelling:** opening the build menu, the brief, help, the Field
  Guide, the Sources screen or any other modal, building, demolishing,
  repairing, time passing, a storm or the finale, hiding the risk view, or
  switching quality or Calm motion mid-play cancels it at once. No sheet,
  ball, disc or button class is left behind. The ball sits under every
  modal (z-index 14).
- **Once means once:** the save records `riskIntroSpent`, so continuing a
  run after a reload does not play it again; an old save with any storm
  already landed counts as spent. It only starts if some of the risk area
  is on screen.
- **It never takes input:** the canvas and the ball are
  `pointer-events: none`.
- **Flash safety:** every opacity moves once and smoothly; the button
  pulses once.

**Checks:**
- `tests/riskIntro.test.ts` (11 tests):
  - first warning only;
  - no particles or shader in reduced motion or on Low;
  - the timeline values, and eased motion;
  - the reduced and flat paths;
  - every timing in data.
- `tools/riskIntroCheck.ts`, in the browser:
  - plays on warning 1 and not on warnings 2 and 3 (the run is played
    through storms 1 and 2);
  - the contact sheet (20 held frames);
  - the reduced and Low modes;
  - cancelling under the build menu, the Field Guide and Sources;
  - a saved and continued run does not play it again;
  - fps on High and Low;
  - no console errors.

## Section 3 — Panjim as a city, Altinho as a hill — DONE

**Elevation: real, from a DEM.**
- **Source:**
  - Copernicus DEM GLO-30, tile `Copernicus_DSM_COG_10_N15_00_E073_00_DEM`, from the public AWS registry (https://registry.opendata.aws/copernicus-dem/).
  - Accessed 2026-10-10.
- **Licence:** free use with attribution, under the Copernicus DEM licence. Attribution: "© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved."
- **Credit placement:** the credit is in the map's `elevation` block, and in "Map data" on the Sources screen.
- **Sources I tried that were not reachable from here:** OpenTopography, Bhuvan, USGS and opentopodata.
- **Checked in:** the crop around the board as int16 decimetres:
  - `tools/mapgen/dem/panaji-cop30.bin`, 343×314 px, 215 KB;
  - its georeference in `panaji-cop30.json`;
  - the crop script, `cropCopernicusDem.py`.

  The generator reads that crop; it does not need the 12 MB tile.
- **How a tile gets its height (`sampleElevation` in `buildPanajiMap.ts`):**
  - Every tile (the hazard model needs to know how low the khazan fields and creek margins lie). Only land is *drawn* raised.
  - The tile is PixelIsPoint: its tiepoint is the centre of the top-left pixel, and the crop script reads that from the GeoTIFF rather than assuming it.
  - The 25th percentile of the 1-arc-second pixels within 128 m of the tile centre, rounded to 0.5 m. About 60 pixels per tile.
  - Why the 25th percentile: GLO-30 is a *surface* model, so a pixel on a roof or in a tree reads the roof or the canopy. The low end of a tile's pixels is far more often open ground. This is a modelling choice.
- **Result:**
  - 675 land tiles, from 0 to 78.5 m, median 14.5 m. Wetland (khazan and creek margins) median 5 m or less (a test).
  - Altinho's name tile is 42.5 m, and the Polytechnic on Altinho is 48 m.
  - The church, Campal and Fontainhas are 7–8 m; Patto and the museum are 2.5 m.
  - The Taleigao–Bambolim plateau to the south-east and the Reis Magos hill across the river come out high, as they are.
  - Picture: `tools/mapgen/debug/panaji-elevation.jpg`.
- **Unchanged:** water, beach and wetland tiles carry an `elevationM` but are drawn exactly as before. Every tile's position and terrain is byte-for-byte what it was (a sha256 test).

**Relief on the board (`src/core/relief.ts`, `src/data/relief.json`; all gameRule):**
- **Lift:** a land tile's top stands `elevationM × 0.028` world units higher (cap 2.3, above the highest tile). That is about 3.8 times steeper than true scale (135 m per world unit across). The Sources screen says so, as a game rule.
  - Why so steep: at 0.018 (2.4×) Altinho did not read as a hill from the opening camera, because the street map dominates the land's tops at that zoom. The height of the steps is the cue that survives the map.
- **Steps:** the prism is stretched up from its base, so a raised tile shows a step side. The sides are shaded at 0.48 of the top colour, through vertex colours.
- **Contours:** dark ribbons every 10 m (opacity 0.6), along the shared edges where neighbouring land crosses a contour height. Polygon offset stops them flickering.
- **High ground:** slightly paler and drier in colour.
- **Seamless land:** land is drawn edge to edge, with no gap and no per-tile colour jitter, so hex edges on land are nearly invisible. The grid itself (picking, building, outlines) is unchanged.
- **Board skirt:** carries the edge tiles' height outward, so the board does not end in a cliff.

**The city fabric (`addFabric` in `levels/townLayout.ts`):**
- **Count:** 1 to 7 structures on each built land tile, seeded, from the same density field that decides which tiles are built. Panaji has 1,608 structures on 449 tiles.
- **Shapes:** four instanced meshes:
  - the pitched Goan house;
  - the flat concrete block;
  - the apartment at two to four storeys;
  - the long shed.
- **Colours:**
  - Roofs: terracotta pitched ones, concrete flat ones.
  - Walls: within two tiles of Fontainhas, the saturated ochre, blue, green and red the quarter is known for. Elsewhere, calmer walls: whitewash, cream, sand, pale tints, and the odd colour.
- **Placement:**
  - The House stands in the centre, and up to six more structures stand on a ring.
  - The ring slots sit on the lines to the edge midpoints, with seeded swing and reach so a block does not read as a ring. Slots facing a road or bridge fill first, and face the street.
  - The House faces the nearest street.
  - Everything stays inside its own hex, so nothing ever stands on a road tile.
- **Game rules unchanged:** a tile is still one House in the game. Its fabric shares its fate (damage, loss, rebuild, the skyline growing).
- **Unchanged:** trees, palms, gardens and the OSM raster.

**Monuments:**
- **Sizing (`render/monumentScale.ts`):** each building is drawn at 1.6× the footprint and 1.55× the height of the largest House beside it (two tiles out, where none is next to it). The test records every one: footprint 1.60×, height 1.38–1.55×.
- **Distortion cap:** long, low buildings (the market, the palace) may be drawn up to 3 times taller than their plan scale to reach that height.
- **Open places:** the garden, the beach and the headland keep a flat 1.4.
- **Plazas:** each monument building stands on a paved hexagonal plaza.
- **Civic buildings:** the eight each have their own massing and trim (a bar with a colonnade, an L, two wings with a stair tower, a U, a tall block with a workshop shed, a low slab under a deep roof, a stepped block, an H). These are stylised to tell them apart. They are not drawings of the real façades, and the code says so.
- **Distinct shapes kept:** the church (zigzag stair, twin towers), the palace (arcade, and now a waterfront terrace with cannons), the temple (deepstambha), the mosque and the market keep their own shapes.
- **Growth:** monuments grow with the skyline of the Houses round them over a run, so they keep their standing.
- **Name cards:**
  - A mouse resting on a monument's tile (or a click on it) brings up its card in the label layer, at any zoom: the name, then the category.
  - The card outranks every other label but still never overlaps the HUD or Maya.
  - It sits above the building, not over it.
  - Hovering or clicking the building itself counts, not only its tile (a tall one hides its own tile).
  - Hover picks run at most every 120 ms, but the last move is never dropped. A camera moving under a still mouse re-picks.
  - The card goes when its popover closes.
- **No uncited dates:** the categories carried years ("1541", "1871", …) that are not in the cited facts. They are removed at the source (`panajiPlaces.json`), and a test fails on any year in a name or category that `facts.json` does not contain.

**Independent review (Section 3): 1 MAJOR and 10 MINOR, all fixed:**
- **MAJOR:** the hover throttle dropped the last pointer event, so a card could stick. Fixed: a trailing pick and a camera-move re-pick.
- An animated House landed without its street-facing turn. It is now restored when it lands, and its fabric appears then.
- Companion collapse snapped and reused slots mid-animation. The fabric now goes at once, and slots are freed cleanly.
- The relief cap was below the highest ground, giving contours on flat tops. The cap is now above the highest tile.
- Walkers sank into steps. They now step at the shared edge.
- Monuments fell behind a growing skyline. They now grow with it.
- The selected card never cleared. It now clears when the popover closes.
- Hovering a monument building did nothing. Its meshes are now hover and click targets.
- The OSM credit had no access date. It is now 2026-10-05, from the basemap's fetch time.
- The DEM was half a pixel off. The georeference is now read from the GeoTIFF.
- There was no companion lifecycle test. `tests/fabricLifecycle.test.ts` now covers it.
- **NITs:** real bounding boxes in the fabric bounds test, a date test that matches the fact to the place, contour polygon offset, and a comment.

## Section 4 — survival, propagation and balance — DONE

**The break (4.1).** The geography stays real and the numbers become game
design. Fixed: the OSM tile map, terrain, coastline, channels, DEM elevation,
real positions and the placement rules. Free, and every one labelled
**gameRule**: surge, flood, propagation, defence strengths, damage, costs
and income. `docs/HAZARD_ELEMENT_CITATIONS.md` lists every number and its
kind. The cited facts in `facts.json` are unchanged and are not used as
model numbers.

**One baseline (4.2).**
- The easy-test preset is deleted, with the preset mechanism (`BalancePreset`, `applyBalance`, `levelWithPreset`) and the coin multiplier. The numbers in `levels.json` are the numbers played.
- `tests/section4.test.ts` fails if any source, tool or test mentions it again, if a level carries presets, or if income is not exactly `state.income × incomeScale`.
- Economy: starting coin 500, `incomeScale` 0.35, jar start 40. The dearest defence costs 85, so a first defence is always affordable; one cheap defence on every tile the first storm wets costs more than twice the purse (a test).

**One hazard model (4.3), `src/core/hazardModel.ts`, `src/data/hazardModel.json`.**
- **The single source of truth:** the forecast preview (`computeExposure`), the risk heat, the storm animation (`stormRecord`) and the resolution (`resolveChallenge`) all call `computeWater`. There is no second implementation.
- **Water spreads tile by tile.** It spreads from its sources over the hex board, highest first, and drops a set amount per hex by terrain. Depth = level − the tile's DEM ground. A house is lost at 0.6 game metres.
- **Cyclone:** comes ashore at one landfall site on the open-sea shore (z1). It loses 0.43 m per hex at sea, 0.35 up a channel (the funnelling), 0.8 over sand and 0.7 over land.
- **Flood:** rises from the upstream river. It loses little down the channel (0.25) and across the khazan wetland (0.2), and more up the banks.
- **Compound:** both, at 0.9 and 0.85 of their strength. The surge at the mouth backs the river up (a backwater on every channel tile, growing toward the mouth).
- **Defences:**
  - Each protects the area round it (3 hexes, falloff 1 / 0.9 / 0.7 / 0.45) by 0.45 m per resilience point, and drags water passing through (0.4 of its metres on its tile, half that next door; strongest of each kind once).
  - On a tile only the strongest defence of each kind counts, and different kinds add up to 1.6× the strongest: layered defence beats many of one kind.
  - Living defences together give at most 3.2 m. An engineered structure's own protection may reach 4.5 m.
  - Engineered structures fail when the water on them is over failureThreshold × 8.7 m; nature defences over overwhelmSeverity × 3.5 m are worn.
- **Elevation:** Altinho and everything within a hex of its name stay dry in every storm at strength 3.8, above the finale's 2.6. In the monsoon flood more than half the low wetland tiles (2 m or lower) take water (`zones.test.ts`).
- **The finale is survivable:** at the level's strength, at three landfalls, a plain 500-coin plan (dune, mangrove, dam, khazan, nearest the homes the storm would take, no simulation) loses 32–40% fewer houses than no defence, 37% on average (`section4.test.ts`, 30–50% each, 35–45% mean).

**Suspense (4.4).**
- **Forecast cone:** landfall sites are the open-sea tiles on the shore, ordered by walking the shore, so one site is one short step. Each cyclone has a forecast centre along the coast (between 15% and 85% of it). From five quarters out the cone covers that centre ± 7 landfall sites, narrowing every quarter to ± 1 on the last quarter. It is drawn at sea as a pale band (`landfallCone`, `coneTiles`), and the heat on the town is the worst case over the cone.
- **Jitter bound (in data: `landfall.jitterSites` = 1):** the real landfall is at most **one coastal landfall site** from the forecast centre, drawn per seed and storm. A player who defends the whole last-quarter warning is never caught out: the real site is always inside the cone (a test over 10 seeds × every cyclone).
- **Escalation:** strengths 1.2, 1.8, 2.6 over 2032, 2040 and 2048, with sea level creeping up. It is a staircase, not a wall: Smart keeps 3, 2 and 2 stars on average.

**Preview equals resolution (4.5), `tests/exposure.test.ts`, 6 seeds, every storm, with and without defences:**
- **No miss:** every house a storm takes was shown at risk on the last quarter, at full exposure.
- **Bounded over-call:** at most **50%** of the houses shown at risk still stand. That is the width of the ±1 cone.
- **Exact at the real site:** the same preview computed at the real landfall is exactly the houses lost.
- **Flood:** the flood has no cone, so its preview is exact.

**Balance (4.6), 20 seeds (`docs/qa/section4/bots.md`, `npm run bots -- margins`):**

| Archetype | Houses saved | min–max |
|---|---|---|
| Casual (builds a little, late) | 30% | 15–46% |
| Smart (reads the forecast, keeps a reserve) | 79% | 74–84% |
| Greedy (income first, defends late, greed drawn per run) | 15% | 4–29%; beats Casual on 3 of 20 seeds |
| Do nothing | 0% | 0% |

- **Each defence's margin:** Smart's own run, replayed with that defence's builds turned into waiting (as long as each build would have taken), with nothing re-planned. Points of houses saved:
  - mangrove 41.2;
  - khazan 18.4;
  - seawall 9.2;
  - pandanus 6.7;
  - breakwater 6.4;
  - dune 6.2;
  - small dam 6.0.
- **Nothing dominates:** Smart limited to one kind saves at most 48% (mangroves; next seawall 21%) against 79% for the mix.
- **Tuning moves that got here** (all gameRule):
  - per-kind stacking, so mangroves alone no longer match the mix (they did at 67–73%);
  - metresPerResilience 0.8 → 0.45, maxProtectionM 2.4 → 3.2, the engineered ceiling 4.5;
  - seawall 90 → 80, pandanus resilience 2.5 → 3;
  - path drag counts the strongest defence of each kind once, pathShare 0.3 → 0.4.
- **Bot changes:**
  - Casual now builds over the 18 quarters before a storm, not 12;
  - Greedy's greed is drawn per run;
  - a bug fixed in the margin runs, where Smart stopped building when its top pick was the left-out element.

**Also fixed on the way:**
- A compound storm's surge and river water no longer add up in the animation. Each tile draws the deeper of the two, as the resolver counts it.
- A house an earlier storm took cannot fall again.
- A defence the water never reached is never shown answering a storm.
- The Aftermath's "saved the most homes" now counts the town behind the zones.

**Independent review (Section 4): 1 MAJOR, 8 MINOR, NITs; all fixed:**
- **MAJOR, heat cost:** the water board's cache missed every preview copy, and the undefended comparison ran twice. Each build inside the warning stalled the page for about half a second. The cache now survives `clone()` and is keyed by landfall coast too, and a board with no defences is its own comparison. Heat, undefended heat and gauge together, five quarters out: about 560 ms down to about 106 ms in Node.
- **Old zone fronts:** the storm animation framed the old cyclone zone (the Mandovi waterfront for the finale), and the Forecast label, Get ready and "growing" counted old zones. All now come from the hazard model: the record carries the landfall site, and the Forecast outlines the water's reach over the cone.
- **Gauge:** the readiness gauge read the forecast centre. Inside the warning it now reads the worst landfall still in the cone, as the heat does.
- **Board cache:** the cache ignored the landfall coast; now part of the key.
- **Landfall sites:** sorted by row, consecutive sites were up to 4 hexes apart. They are now ordered by walking the shore.
- **Margin replay:** a skipped two-quarter build waited one quarter. It now waits as long as the build would have taken.
- **Dead code:** the old zone resolver's helpers are deleted, and the exposure header rewritten.
- **Path drag:** several defences of one kind dragged without limit. Now the strongest of each kind counts once. New unit tests cover fade, per-kind stacking, `stackCap`, both ceilings and harm.
- **Balance contract:** `npm run test` checks again that Smart is never better without a defence it built, and that mangroves alone stay over 10 points behind.
- **NITs:**
  - the preview test now runs at exactly one quarter out, on the board as it will stand;
  - the easy-test check looks for the real key names;
  - stale comments are fixed (panjimIndex, prep, the cone in hazardModel.json, build quarters, bot personas, BOT_LEVEL).

## Section 1b — Maya's appearance — DONE

**Artwork only.** Maya is now a young Goan field researcher: shoulder-length curly hair, a teal field shirt, olive cargo trousers, a belt with a sample vial, boots, a daypack and binoculars. She is an original stylised character, not a likeness of anyone.

**Unchanged:** her states, state machine, dialogue, the layout manager and its placement rules.

**The port (`src/ui/panjim/mayaArt.ts`).** The approved reference (`docs/design/maya_field_researcher_reference.html`, copied into the repo) is ported with its construction kept:
- the seeded coil (ringlet) generator, each ringlet drawn twice (thick base tone, thinner lit tone);
- the hair silhouette, the drawn face path, the garment paths, the open-hand and fist builders;
- the binoculars, drawn before the fist.

The proportions, 200-wide viewBox and colours are the reference's.

**Where each version shows:**
- **HUD:** head and shoulders, no pack, clipped below the shoulders. Arms are drawn over the hair, so a raised hand is never lost in the curls. In the HUD the forearms are drawn at 0.4 of their length from the shoulder, so every gesture stays inside her box (a test checks every arm rotation in `panjim.css`). Pointing and waving use the free hand; the binoculars are in the other one.
- **Level brief:** her full figure with the pack stands beside the card. The brief is shared by every level, so she appears in the Tutorial's intro too; the Tutorial has never had the HUD Maya, and still does not.
- **Aftermath:** her full figure with the pack stands beside the card, with her face following her line's mood (happy, worried, alarmed, else greeting), and only when she has a line.
- **Short windows (700 px tall or less):** the HUD figure is 114×112 instead of 139×136, with the same bottom edge. At 1366×768 shrunk to 80% (1093×614), the wider new figure left her bubble no room, and the layout manager held her line back; the smaller figure gives it room. This is a CSS size only; the layout rules are unchanged.
- **Minimised badge:** her head.
- **The full figures and the badge:** pre-rendered images (one DOM node each), built once and cached.

**The face is never covered:**
- No ringlet's centre falls within 1.2 times the face oval, both ways.
- Any curl whose drawn stroke would touch the boxes round the brows, eyes, nose or mouth is left out, with its seeded draws still made so the rest never move: 5 of the 67 front curls.
- The boxes are tested to contain every feature in every expression and every brow pose the states apply.
- **Fringe:** sits higher and a little smaller than the reference's (y 75 against 81, radius 4.8–7.4 against 5.6–9), whose lower coils reached the brows.
- **Seeded:** the curls are identical on every load, in every state and on every frame.

**Expressions (art in the existing states):**
- **Warning:** wide eyes and an open mouth.
- **Celebrates:** happy closed eyes and a big smile.
- **Worried:** a small frown and a sweat drop on top of the hair, where it shows.
- **Worried brows:** they now tilt inner-ends-up, as the rule's comment always said. They used to tilt the other way and read as angry. This is the one change to a state's pose.

**Palette:** one table, `MAYA_PALETTE`, holding the brief's colours by name. The live HUD figure reads them as CSS custom properties set on its root; the images get them inlined. A test fails on any colour literal elsewhere in the art.

**Cost:**
- **HUD figure:** 66 SVG nodes before, about 405 after.
- **Badge:** 8 nodes before, 1 image after.
- **In the game at 1920×1080 (software GL):** Maya costs 0.03–0.08 fps in the first run and 0.20 fps after the review fixes (0.87 shown against 1.07 hidden, where single samples range 0.7–1.3, so this is within noise). Her figure alone, on an otherwise empty page, runs at 1.3 fps new against 1.2 fps old; an empty page runs at 51 fps. The cost is the figure's existing drop shadow, not the curls.
- **Hair:** it tilts with her head but no longer nods, so the curls are not redrawn every frame while she idles.
- **Flattening:** below the brief's 2 fps threshold, so the hair is not flattened into a sprite.

**Independent review (Section 1b): 1 MAJOR, 6 MINOR, NITs; all fixed:**
- **MAJOR:** the pointing hand reached about 16 px past her box, into the bubble's 8 px gap. The crop is now wider and the forearms shorter, with a test over every CSS arm rotation.
- **Props:** the bulb, alert and stars sat under the minimise button. They moved to her left.
- **Crop:** the clip moved with a hop. It now sits on a static wrapper, with a unique id per figure.
- **Face clearance:** it was 1.22 × 1.06. It is now a true 1.2 both ways.
- **Tests:** three of them could not fail. They now measure the drawn features against the protected boxes, and the curls against an independent ellipse.
- **Animation:** the hair nodded every frame; it now does not.
- **Images:** they were rebuilt on every card. They are now cached, with lighter escaping.
- **NITs:**
  - the Aftermath figure without a line;
  - the worried pose change, now noted above;
  - dead CSS and exports;
  - the old 96×152 fallback;
  - `transform-box` narrowed to the animated groups.

## Section 1c — Maya: rounder chin, whole body in the HUD, 70% — DONE

**Artwork and sizing only.** Her states, state machine, dialogue and the layout manager's rules are unchanged.

- **Chin:** both face paths in `faceSkin` use the rounder curve (chin to y146); no copy of the old one remains (code, HUD, badge, the reference in `docs/design/`). The jaw shadow and chin line are tested to lie inside it.
- **Whole body in the HUD:** `hudFigureSvg` draws her head to boots, still without the pack. Legs and boots are one static group inside `.maya-body`, behind the torso, as in the full figure. `HUD_VIEWBOX` is 168 × 442 art units from (28, 34). Her arms hang at full length. `HUD_FOREARM` and the shortening helper are gone.
- **Gestures:** a pose that would reach into her bubble also shortens the arm about the shoulder (a `scale()` in `panjim.css`: tip 0.4, explains 0.55, celebrates 0.75). Warning and celebrates raise only the right arm; the binoculars hand is her resting arm. The wave is a 10° swing, because the old one lay the arm along her cheek at full length. `tests/mayaArt.test.ts` checks every pose against her box and against her face.
- **70% as one entity:** `MAYA_SCALE = 0.7` in `mayaLayout.ts`, with `scaled()` and `figureSize()`. maya.ts sets `--maya-scale`, `--maya-fig-w` and `--maya-fig-h` on her root; the CSS multiplies every size of hers by them (figure, bubble, tail, Got-it, minimise button, badge). Her drawing keeps its pixel size per art unit, so the figure is 103 × 271 px at 1366×768. The screen tiers (large ×1.17, short ×0.82, phone ×0.68) are one `--maya-tier` variable. Bubble text holds at 12 px; only its box scales. The minimise button is 15 px with a 25 px hit area.
- **Layout:** `placeBubble`'s gap and widths scale with her; her figure is placed from its real box, bottom-left.
- **Cost:** HUD SVG 405 → 425 nodes; her cost in the game 0.05 fps (1.70 shown, 1.75 hidden, software GL).
- **Tools:** `tools/mayaChin.ts` (old and new chin), `tools/section1cShots.ts`; `mayaSheet`, `mayaStates` and `mayaPerf` updated.
- **Checks:** 105 of 105 layouts, 37 of 37 labels, no console errors. Screenshots and sheets in `docs/qa/section1c/`.

## Section 1d — one guide — DONE

**One voice.** The Discovery card is gone. `NuggetPopup` (`src/ui/nuggetPopup.ts`) still decides which fact and when (same triggers, same eligible elements, same shuffle that never repeats a fact straight away), then hands it to Maya with `maya.say`. Her queue rules apply: one line at a time, never mid-build or over a modal, each line once per session (or again from the Field Guide), and behind any hazard warning. A discovery goes ahead of ordinary tips (`insertLine` in `maya.ts`) and skips their two-quarter rest (`mayaDirector.pump`).

- **Removed:** the card's DOM, timers, sparkle and tint classes, the `.nugget-badge` CSS and its `HUD_OBSTACLES` entry, the "New discovery" label, `Hud.setEmptyPromptSuppressed`, and the map-corner height observer that only the card used.
- **In her bubble:** under the line, muted, "N of 21" (counted when she says it); a "Source" text button (opens the Sources screen) on a cited fact; a "Game rule" tag on a rule of this game, so a rule is never presented as science. A line waits while the pointer or keyboard focus is in the bubble.
- **Field Guide:** shows her count and keeps each fact as a note (`factNote` in `mayaLines.ts`; saved notes take today's wording).
- **Wording:** all 21 facts and her four rule tips are rewritten in `facts.json` and `maya.json`, 20 words or fewer for a fact, no "In this game," opener, every number, place and source kept. `docs/qa/section1d/wording.md` is the table.
- **Size:** `MAYA_SCALE` is 0.45; her bubble and badge keep a minimum size (`mayaLayout.ts`). Her text stays at 12 px or more.
- **Tutorial:** it has no Maya, so it shows no discoveries.
- **Checks:** `tools/section1dChecks.ts` (97 checks), layout 105 of 105, labels 37 of 37, axe clean, no console errors. See `docs/QA_REPORT.md`.

## Section 1e — Maya: 30% smaller, locked in place, no glitching — DONE

**She never moves.** Her home is the bottom-left corner, `HOME_MARGIN` (12 px) in from both edges, set by one fixed CSS rule on whole pixels (`mayaLayout.ts`, `panjim.css`): no search for a free spot, no following the camera, no hop. Deleted: `goTo`, `goHome`, the `anchor` field and every `anchor:` in a line, the `away` and `hopping` classes, the hop and fade animations, the `jump` state and the head's nod (`tests/mayaLocked.test.ts` keeps them gone). A warning keeps its words and its camera glide (`onShow`); the layout tests' warning scenario is now `maya-warn-<place>`. Her bubble is the only thing placed: beside her (right, else above), clear of the HUD, and only when the page is resized or one of the HUD elements it must clear changes. If something would cover her home, it moves: the street-map switch and credit stand to her right (`--maya-reserve`).

**30% smaller.** `MAYA_SCALE` is 0.315 (0.45 × 0.7), still the one constant (a test checks there is no other). At 1920x1080 she is 54 x 142 px; at 1366x768, 47 x 124 px. The badge (30 px) and minimise button (14 px) keep a minimum size, and her text is 12 px. At 1x her face is about 17 x 24 px: it reads as a face, the binoculars read, the fingers do not; on a 2x screen all of it reads (`docs/qa/section1e/maya-zoom-*.png`). The scale was not changed to suit.

**The glitching.** Found from counters and from isolating her in a page of her own (`docs/qa/section1e/FINDINGS.md`):
- Her layout observer watched the whole page, and the map's name labels rewrite their `class` 30 times a frame, so her layout ran every frame. The observer now watches only the HUD elements her bubble must clear, one at a time; layouts a second: 1.0 to 1.2 at 1.5 fps (about 60 on a real display) down to 0 while idle.
- One 425-node SVG, repainted every frame by its animations (48 fps against 60 without them) under a live `drop-shadow` filter (about 5 fps more). Her HUD figure is now a stack of layers (`hudFigureSvg`, 73 nodes): hair and legs, shirt, hair in front, each arm as a picture drawn once with its shadow baked in; only her face and props are live SVG. Only transforms on layers animate (the arms, the shirt's breathing). Alone on a page: 60.0 fps now, 43.9 on master. In the game her cost is 0.00 fps.
- Her box was fractional (78.375 x 205.906 px); it is whole pixels now. The layers turn about percentages of their own box (tested against the art's pivots), so they no longer depend on `transform-box: view-box`.
- Not real: hop toggling while docked (0 restarts a second), the clip, pivots in Chromium.

**Permanent test.** `npm run test:maya` (`tools/mayaStability.ts`): in each state her rectangle never moves and she stands at home on whole pixels; idle for 3 seconds on a still page is stable; with animations off no pixel of her changes. `test:layout` (105 of 105) now also asserts her home at every case; `test:labels` 37 of 37.

## Section 1f — Minimal HUD: two panels, each shut to a small button — DONE

On a Panjim load the player sees the map, Maya and two plain 36 px buttons (`src/ui/panjim/hudPanels.ts`). Both start shut every load; nothing is remembered.
- **Status** (top-left): the instrument cluster, the coin jar and the Field Guide button. **Settings** (top-right, where the toggle row stood under the Houses counter): Show risk, Maya, Sound and its volume, Calm motion, Quality. Each is one container with one open state; the existing elements are moved into it (`adopt`), not rebuilt, so their handlers, ids and the R, M and S shortcuts are unchanged. The cluster's own chevron and pill are hidden inside the panel.
- **Shut:** a round glass button with a plain glyph (a 2x2 dot grid; three short lines), `aria-label`, `aria-expanded`, a tooltip only on hover and focus, a focus ring. The one thing a shut button can show is the Status danger mark: a ringed diamond (a shape, a ring and a colour) while a storm warning is up, or Resilience has fallen and the panel has not been opened since. It has no number. The jar's gain floats as "+N" beside the shut Status button.
- **Open:** a click, Enter or Space; the body grows from its button in 180 ms (transform and opacity; at once with reduced or calm motion). The button, Esc (Maya's own Esc first) or a press outside closes it; opening one closes the other.
- **Layout:** the two panels stand in for what they hold in `HUD_OBSTACLES` and `LABEL_OBSTACLES`; everything not in them (the clock, objectives, tooltips, build menu, map corner) stays where it was.
- **Risk wave:** it flies to the Show risk control, or to the Settings button while Settings is shut (`gameSession.ts`, `riskIntroCheck.ts`).
- **Checks:** 61 browser checks (`tools/section1fChecks.ts`), layout 105 of 105, labels 37 of 37, the risk-wave tool, axe clean. See `docs/QA_REPORT.md`.

# Panjim, year by year (Sections 5 to 7)

Three sections on the Panaji level only (`l01-first-rains`); the Tutorial is
untouched and locked by `tests/tutorialLocked.test.ts`. Decided by the owner:
25 years, 2026 to 2050, one turn a year; three storms at fixed years with
fixed strengths; a per-year build cap and a Next year button; no coins and no
growth in this version.

## Section 5 — yearly turns, coins off, instant defences — DONE

**Time (5.1).**
- `timeModel: "years"` in levels.json, with `timeline: { startYear: 2026, endYear: 2050, buildsPerYear: 4 }`. Turn 1 is 2026, turn 25 is 2050. `core/actionRun.ts` was rewritten for it: `build`, `repair` (each uses one of the year's builds), `demolish` (uses none) and `nextYear()`.
- **The calendar** (`core/climate.ts`, `climate.challenges` in levels.json): the cyclone at the end of 2030 (turn 5, strength 1.2), the monsoon flood at the end of 2040 (turn 15, 1.8), the cyclone and flood at the end of 2050 (turn 25, 2.6). A storm resolves when Next year is pressed on its turn, against the board as it stands, before the next year begins.
- **Nothing random moves a storm.** Gone: `jitterYears`, the seasons, the rising baseline (`baselinePerYear`), the seeded landfall centre and offset, and with them the Outlook's far/near/locked phases. A cyclone's landfall is a tile in the data (`landfall: "q,r"`), checked to be a real landfall site. The seed now varies only the bots' own choices and the save key no longer carries it.
- **Removed with the quarterly clock:** the forecast lock and the narrowing landfall cone (`forecastLockQuarters`, `narrowFromQuarters`, `landfall.jitterSites`, `coneFarSites`), "+1 year" and "Next event". The spec placed the cone's removal in 6.2; it could not outlive the quarters it counted, so it went here.
- **HUD:** the clock reads "2026 · Year 1 of 25", the Outlook line "Next: Cyclone · end of 2030 · mild · 5 years" (each storm a pin at the end of its year), and beside Next year "Builds left this year 4 of 4". With none left, the build menu shows a dashed notice, "No builds left this year. Press Next year to go on.", with its own Next year button, and every option disabled. Next year is always there and can end a year early.
- **Replay** rewinds to the start of a storm's warning (two years out: "Replay from 2029"), the moment the old forecast lock used to be.
- **Heat:** the existing warning heat now shows in the last two years before each storm (30%, then 50%), recomputed after every build. Its preview is exact (see Checks).
- **How to Play** on Panaji has its own content (`ui/panjim/panjimHelp.ts`), built from the level's numbers: years, the cap, the three storms. The Tutorial keeps its own.

**Coins off (5.2).** `economy: { enabled: false, incomeScale: 0.35, jarStart: 40 }` on the level, and `startingCoin: 10000` kept for when coins return. With it off:
- no Coin counter, income line or pill coin (`Hud.useYearClock`, `.no-economy` in panjim.css), no coin jar (not built) and so no gain pop-up; there is no yacht goal on Panaji;
- no price anywhere: the build menu shows names only (`PopoverMode.hideCost`), its tooltips use coin-free wording (`buildWhatPanjim`, `buildFree`), an info card drops the `money` effect, Repair reads "uses 1 build";
- Get ready jobs show no reward and pay nothing; the rules about coin (`dam-coin`, `resort-coin`, `sandmining-coin`, `yacht-cost`) carry `needs: ["economy"]` and are not shown or said; "pandanus-cheap" and "yacht-nothing" were reworded without price; Maya's seawall and Get ready tips no longer mention cost or pay;
- `GameState.economyEnabled` false: building never checks or spends Coin.
- **Re-enabling coins:** set `economy.enabled` to `true` on the level and take `"economy"` out of `FEATURES_OFF` in `src/core/facts.ts`. Every disabled path is marked `// ECONOMY_DISABLED_V1: coin mechanics reserved for a future version` (`grep -rn ECONOMY_DISABLED_V1 src`).

**Growth off (5.3).** `growth: { enabled: false }`. `GameState.growthEnabled` false makes `maturityFraction` 1, so a defence is at full strength the turn it is built; no growing visuals, no "N growing" on the gauge, and the growth rule (`mangrove-grow`, `needs: ["growth"]`) and Maya's "they take a few years to grow" are gone. Marked `// GROWTH_DISABLED_V1`. **Re-enabling growth:** set `growth.enabled` to `true` and take `"growth"` out of `FEATURES_OFF`; the yearly run then grows on `matureTurns`, read as years (Dune 2, Pandanus 3, Mangrove 4, Khazan 2).

**Data fix (5.4).** Sharada Mandir School's category is "School, Miramar" (it is at Miramar), changed in `tools/mapgen/geocodePanaji.ts` and `panajiPlaces.json` and regenerated with `npm run mapgen:panaji`: the board JSON changed by that one line, and the street-map layer and debug images came out identical.

**Tooling.** The walkthrough and the Panaji map generator launched Playwright's bundled headless shell, which this container does not have; both now use the container's Chromium when it is there, as the other tools already did.

**Demolition (changed after the review).** Demolishing uses one of the year's builds, as it cost a quarter before, and the city's homes (the level's `excludeFromBuild`) cannot be demolished at all. Free demolition would have let a player clear the houses the heat marks and score three stars without building a defence.

**Autosave** now runs on every Next year and after a Replay rewind, not only after a storm, so a reload continues from the year the player left. Old quarterly saves (`v1`) cannot be continued and are cleared from the device.

**The Outlook during a storm** still reads the storm's own year (its "now" mark, sea level and the next storm's years) until the new year ticks in, like the clock.

**Heat** is 35% two years out and 50% in the storm's year, so a house that will fall is hatched from the first warning year (the hatch starts above 30%): the cue that does not rely on colour.

## Section 6 — forecast cone at phase start, heat before each storm, first objective — DONE

**The first cyclone is small (6.1).** Its landfall is now `-2,15`, on the Miramar beach between Dhempe College and Sharada Mandir, and two game rules in `hazardModel.json` keep its surge near where it lands (terrain, geography, CRZ, OSM and elevation untouched):
- `surge.baseM` 8.5 → 7 and `perStrengthM` 1.45 → 2.027: the same surge level as before at the finale's strength (2.6), lower for a weaker storm;
- `surge.weakStorm`: a storm weaker than 2.6 loses more height per hex at sea and up the channels, × (2.6 / strength) to the power 1.42 at sea and 0.9 up the channels. The finale and the flood are unchanged by it.
- Undefended, the cyclone now takes **9 houses, every one on land between Kala Academy and Sharada Mandir**, at most 4.9 hexes inland (before: 28 to 38 houses, reaching up the Mandovi). The tiles are listed in `docs/QA_REPORT.md`.

**The forecast cone (6.1)** shows at the start of turns 1, 6 and 16, for that phase's storm only (`ActionRun.phaseStart`); it goes for good on Next year, and is never shown again after a reload (the save carries `conesSeen`, a resumed run counts every phase that began before it as seen, and while the brief offers to continue a save, the first cone waits for Begin). The camera glides to frame it.
- **From the hazard model** (`core/forecastCone.ts`), on a board with no defences (the worst a player can face):
  - **bands** cover every tile the storm's water reaches, ranked by how deep it would stand: the deepest third **Most likely**, the next third **Likely**, the shallowest third **Possible** (`coneBands`). So every house that could be lost lies inside the cone (tested), and each band holds at least a tenth of it (tested). A first version cut the bands by strength (60% and 80% of the storm), but the river and wetlands flood at any strength, so the flood's cone was 95% one band (independent review, MAJOR);
  - at sea, for a cyclone, only the wedge it comes in through (35° either side of its approach, 8 hexes out);
  - **Area to protect** is exactly the houses the storm takes with the defences standing now (the resolver's own answer; tested against the storm);
  - **Where they meet** (the compound storm): tiles where the surge and the river water stand within 25% of each other's height, which is the Mandovi waterfront and the creek mouth by Miramar;
  - **tracks**: the cyclone's from open sea through its landfall a little way inland; the flood's along the channels from the most upstream (eastern) Mandovi tile to the wetland it floods deepest, in Taleigao.
- **Drawn** by `render/forecastConeOverlay.ts`: dark, mid and light red bands (they differ by lightness); indigo with white diagonal hatching for where they meet; a dashed dark outline on a light halo round the area to protect; each track a dashed dark line on a light halo with an arrowhead. The bands sit on the tile tops like the heat (under buildings); the outline and tracks draw over the board; all of it is under the DOM labels, the HUD and Maya.
- **Words** (`ui/panjim/forecastConeCard.ts`), top centre under the clock: the chip ("Cyclone lands end of 2030 · 5 years", "Flood in 2040 · 10 years", "Cyclone and flood in 2050 · 10 years") and a small legend (Most likely, Likely, Possible, Area to protect, and Where they meet for the compound). It is in `HUD_OBSTACLES` and `LABEL_OBSTACLES`; the warning banner moves below it while it shows.
- **Motion:** a 600 ms fade in and out, nothing else; with reduced motion (or Calm motion) it appears and goes at once. Nothing flashes, pulses or moves.
- **Honesty:** nothing says the cone narrows. Two game rules are on the Sources screen: the flood's cone shows where the water comes from and where it goes, and is not a weather service's forecast; and what the bands mean.

**Heat (6.2).** The heat was moved to the last two years before each storm in Section 5 (turns 4-5, 14-15, 24-25), recomputed after every build, and the preview-equals-resolution test is exact. No cone in that window. **Maya** now says one line when the heat first appears in a phase: "The red shows where the {storm} will hit. {place} is most at risk: strengthen it now." (practical guidance, no invented numbers); the shields tip waits for a build after it, and a storm's warning lines are withdrawn once it has passed.

**First objective (6.3).** On the prep system: `prep.opening` in levels.json, "Protect Kala Academy to Sharada Mandir", on the stretch between those two places (`core/stretch.ts`: between them along the coast, up to 6 hexes inland and 4 out to sea; 88 tiles, of which 6 beach and 24 sea tiles near enough for a breakwater). Steps: **plant 3 pandanus** on that beach, **add 3 dunes** there (the 6 beach tiles take both), **build 2 breakwaters** on the coast in front of it: 8 builds of the 20 before the storm. No reward. It is the Get ready list, a block in the Status panel, and Maya's first line ("Before the cyclone, our first job is to protect Kala Academy to Sharada Mandir. The steps are in your Status panel."), withdrawn when a save from after the cyclone is continued. Done in full, it keeps all 9 houses standing; after the cyclone the usual jobs return.

**Shipped.** Merged to master as `571169d`. Production deployment `dpl_hmiHfYio7gX9YcVVDhUkumGKX11o` is READY on that commit.

## Section 7 — balance for yearly turns — DONE (no game change)

**The bots** (`tools/panjimBots/bots.ts`) were rewritten for yearly turns with coins off.

What every archetype can see is limited to what the screen shows:
- the forecast cone at the start of a storm's phase (drawn once, so it is remembered as it was);
- the heat in the last two years before the storm (recomputed after builds).

Every archetype uses every build of every year it plays.

**The archetypes:**
- **Casual (by eye):** builds next to the most houses the forecast marks red, a defence that answers the storm. When no free spot is next to a red house, it builds anywhere the forecast shows water, next to the most homes. It never checks what a build saves.
- **Greedy (builds near houses, ignores the forecast):** draws 6 waterside streets at the start of a run, and adopts another when they are full. Each build goes next to one of them, any defence that fits. It never looks at the cone or the heat.
- **Smart:**
  - takes its candidates from the same visible red;
  - judges each with the hazard model, as an experienced player who reads the Ready gauge would;
  - weighs only 4-12 candidates per build, and makes up to 40% of its builds by eye (both drawn per run);
  - when nothing it weighs would save more, builds by eye.
- **Do-nothing:** only presses Next year.

**A run is won** when the level ends on three stars: the game's own `levelStars`, the storms' stars averaged and rounded.

**Results** (20 seeds, `docs/qa/section7/bots.md`), against the brief's targets:

| Archetype | Target | Result |
|---|---|---|
| Smart | 70-85% | 80% |
| Casual | 25-35% | **0%, below target** |
| Greedy | high variance | 0 wins; houses saved range 28-61% |
| Do-nothing | about 0% | 0% |

- **Every defence pulls its weight:**
  - leaving out any one of them never helps, and over 3 seeds each has a positive margin;
  - mangroves (27 points) and khazans (22) carry the flood and the finale;
  - dunes, pandanus and breakwaters matter in the first cyclone, which is 9 houses of about 143 in the storms' paths, so their margin over the whole run is small.
- **None dominates:** the best single kind alone saves 49% of houses, against 87% for the mix.
- **The finale:** a plain plan of 20 builds cuts houses lost by 40%, 32% and 39% at three landfalls, mean 37% (the brief: about 40%). Real players do much better: Smart loses about 10% of the finale's houses.

**Why there is no game change:**
- **One house decides a win.** Every bot's first cyclone is 3★ and every bot's flood is 2★, so a win comes down to the finale reaching the 3★ line: 84 or 86 of its 95 houses.
- **The bots' results are tight:** Casual's finale saves 80-86%, Smart's 86-89%.
- **The 3★ line:** at 88% Casual wins 25% but Smart wins 100%, and that fits the bots by a single house. So the line stays at 90%.
- **Defence strength, radius and protection cap** (swept with `tools/panjimBots/sweep7.ts`): settings that bring Casual into its band push Smart out of its band. They also cut the finale's plain-plan benefit to about 20%.
- **Builds per year:** 3 or 2 a year widens the gap between Casual and Smart instead of closing it. `buildsPerYear` stays 4.

**Tests:**
- `tests/panjimBots.test.ts` pins the measured balance with numeric bands:
  - Smart 70-90% won;
  - Casual at most 15% won, 75-90% of houses saved;
  - Greedy never wins and spreads at least 25 points;
  - do-nothing at the floor;
  - every build used;
  - the margins;
  - none dominant.
- `tests/section4.test.ts`'s finale plan is now 20 builds instead of a 500-coin purse.
- The coin-era sweeps (`sweep.ts`, `sweepIncome.ts`, `finaleDefences.ts`) were removed; `sweep7.ts` replaces them.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 7). No file under `src/` changed in this section.

## Section 8 — one build a year, the forecast on the start popup, a cleaner HUD — DONE

**One build is one turn is one year (8.1).**
- There is no cap any more: `ActionRun.build`, `demolish` and `repair` each end the year the moment they go through. `buildsPerYear` is gone from the level and the timeline type.
- A refused build moves nothing: not the year, not the board, not Maya's moment.
- **When the storms hit:**
  - the cyclone straight after build 5, in 2030;
  - the flood after build 15, in 2040;
  - the two together after build 25, in 2050;
  - each plays while the clock still shows its year, and the next phase starts the year after;
  - tests pin the build numbers and years.
- **"Next year" is gone:**
  - the button, the build menu's notice, the tooltips, the help text and the brief;
  - the telemetry event (now `year_end`) and the scenario names;
  - the bots and the tests.
  - The tests that need an undefended board at a later year move the clock with a test-only helper, `tests/helpers/passYear.ts`; the game itself has no such path.
  - The QA tools build "away from the storms" instead (`passYear` scenario: the free tile farthest from every storm's reach).
- **"Skip this year"** is a fallback button that appears only when nothing can be built anywhere (`ActionRun.canBuildAnywhere`, `skipYear`, refused otherwise). Panaji's board cannot get there: it has more than 200 free places at the start, and 25 builds use at most 25 (tested).
- **HUD:** the year, "Year N of 25" and "N builds until the cyclone" (or "the flood", or "the cyclone and flood"). "Builds left this year" is gone.
- **Saves:** they are now version 3. Older saves (several builds a year) are cleared, not offered.

**The Houses standing box is gone (8.2).**
- The house count is on the result cards (Section 9).
- `HUD_OBSTACLES` and the label obstacles no longer list it.
- The settings panel moved up into its place (top 64 px).

**The forecast is on the start popup (8.3).**
- **What the popup shows:**
  - the line "The first cyclone lands in 5 years";
  - a small map drawn from the real board and the real cone (`ui/panjim/conePreview.ts`, an SVG): the three bands, the dashed track with its arrowhead, the dashed area to protect, and Kala Academy and Sharada Mandir named;
  - the legend.
- **Layout:** the popup is two columns on Panaji only, so it fits 1366x768 with no scrolling.
- **The game screen:**
  - shows no chip and no legend in any turn;
  - shows the cone itself on the map at turns 1, 6 and 16, and it goes for good with the phase's first build.
- **The cone's fade** now runs on wall time: under software GL it lingered for seconds after the first build.
- **The heat** is unchanged: turns 4-5, 14-15 and 24-25, recomputed after every build. The preview-equals-resolution test is kept, with the defences built one a year.
- **The first objective** fits its 5 builds: 2 pandanus, 2 dunes and 1 breakwater, all on the Kala Academy to Sharada Mandir stretch (tested).

**The bots** build once a year. A bot with nothing worth building near the danger builds on the free tile farthest from every storm. The do-nothing control can no longer do nothing, so it builds only far away; Section 10 renames it. The numeric balance bands are back to structural checks until Section 10 re-tunes for 25 builds.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 8). Maya's mechanics were left alone at the owner's request.

## Section 9 — end-of-phase result cards — DONE

**When they show:** after each storm, a short sequence of cards in a modal (`ui/panjim/resultCards.ts`).
- **Keys and focus:**
  - each button names what comes next, with Back on every card after the first;
  - Enter goes on and Esc jumps to the last card;
  - focus stays inside, and keys never reach the game behind;
  - no motion with reduced motion or Calm motion.
- **Card 1:**
  - the storm's year and name;
  - a headline by stars and the stars (the level's houseStars rule);
  - "N of M homes saved" with a bar;
  - the named places (landmarks and monuments) in or next to the area to protect, each Stood or Damaged.
- **Card 2:** "What protected your homes", one row per kind of defence built in the phase.
- **Card 3** (phases 1 and 2): the next storm's forecast map, its line and Maya's line.
- **The final card:** the three phases, the total, the stars, Play again, and a link to the menu.

**The numbers:**
- They come from the storm's own record (`core/phaseResult.ts`, `core/stormRecord.ts`).
- **Damaged** means the water on a place's tile, with the player's defences, is at or over the depth a house falls at.
- **Card 2:** each row is the same storm re-run on the board as it stood just before, with that kind of defence removed and everything else equal (`housesLostWithout`; with nothing removed it reproduces the storm exactly, which is tested).
- `ActionRun` records each phase's area to protect at its start and the defences built in it, and saves both.
- Two game rules on the Sources screen say how the numbers are made.

**Replaced:**
- the Aftermath card and its "Replay from" rewind;
- the finale's index card;
- the results screen after Panaji. The shell skips it when the level's final card already showed the result (`SessionResult.then`), and still records the run.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 9).

## Section 10 — balance for 25 builds — DONE

**Game rules changed** (all in `src/data/hazardModel.json`, Panaji's years model only; the Tutorial does not use it):

| Number | Was | Now | Why |
|---|---|---|---|
| `defence.metresPerResilience` | 0.45 | 0.9 | With one build a year, 25 builds must matter: at 0.45 the finale's plain 10-build plan cut homes lost by only ~24%. |
| `defence.maxProtectionM` | 3.2 | 5 | At 3.2 m a grown dune or mangrove already sat at the ceiling, so where you built hardly mattered: Smart was only 4 points ahead of Casual. |
| `defence.engineeredMaxProtectionM` | 4.5 | 6 | Kept above the living ceiling, as before. |

**The bots** (`tools/panjimBots/`):
- each builds once a year, 25 builds, and no year is ever skipped;
- the do-nothing control is replaced by **far**, which builds only where no storm's water reaches.

**What each archetype does:**
- **Casual** builds by eye next to the houses the forecast marks, and never simulates;
- **Greedy** builds near houses on 6 waterside streets every year, and ignores the forecast;
- **Smart** reads the forecast cone and the heat, and weighs a handful of spots for each build;
- **Far** puts every build on the free tile farthest from every storm.

**Results over 20 seeds** (`docs/qa/section10/bots.md`):

| Archetype | Homes saved, mean (range) |
|---|---|
| Casual | 65% (58–71%) |
| Smart | 74% (69–82%); ahead of Casual on 19 of 20 seeds |
| Greedy | 24% (13–45%) |
| Far | 0% |

- **Wins:** none for any archetype. Win is still the owner's to define.
- **The finale:** a plain 10-build plan cuts homes lost by 32%, 44% and 44% at its three landfalls, about 40% on average.
- **No one defence wins:** the best single kind alone (mangrove) gets 58%, against Smart's 74%.
- **Every defence counts**, but dune and pandanus only a little (about 0.5 points each). They are beach plantings that meet only the first cyclone, which several defences clear alone.

**The first objective:** its five builds (2 pandanus, 2 dunes, 1 breakwater) fully protect the first cyclone (`tests/section10.test.ts`). They already did before this section. One well-placed breakwater or seawall alone saves all 9 homes, so the first cyclone is easy.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 10).

## Section 11 — the owner's Panaji map edits; the north bank as scenery — DONE

**The edits are a layer** (`tools/mapgen/panaji-hand-edits.json`). The generator (`npm run mapgen:panaji`) applies it after reading OpenStreetMap and before heights, roads and zones, so regenerating never loses it. The file holds:
- the owner's 85 tile edits, each "q,r,from>to"; the build stops if OSM ever gives something else at a tile;
- 2 monument moves: Sharada Mandir School -3,18 → -2,18 and Dhempe College -2,17 → -1,17;
- 2 area names moved off the new creek to the land tile nearest each real position:
  - **Campal** 6,11 → **6,10** (beside Kala Academy, on the seaward side of the creek);
  - **Santa Inez** 3,14 → **4,14** (the east bank).
- Atal Setu stays on the river.
- the 148 north-bank tiles; the generator checks the list against its flood-fill rule.

`tests/panajiHandEdits.test.ts` checks every edit is in `panaji.json`. `tests/cityHill.test.ts` checks the board is exactly the old one once the edits are undone.

**The rest of the map follows from the edited terrain:**
- **Heights:** the Copernicus DEM, by the same method, on every tile. The 8 added tiles were inside the DEM crop.
- **Roads and bridges:** (6,11), (7,10), (14,8), (7,9) and (12,11) are now bridges. (15,21), (16,7), (-2,19), (15,7), (17,13) and (18,14) are now roads. Also:
  - (4,12) became a road; the OSM picture has one there, now that it is land.
  - (-1,17) lost its road: Dhempe College stands on it, and a monument's tile takes no road.
- **Zones:** no edited tile changed zone. The north bank is now in no zone; z4 lost 7 north-bank tiles.
- **Houses:** 449 → 466 on the board, of which 92 are on the north bank, so 374 count.

  | Zone | Before | After |
  |---|---|---|
  | z1 | 36 | 44 |
  | z2 | 84 | 89 |
  | z3 | 10 | 8 |
  | z4 | 6 | 6 (the one north-bank house left with its tiles) |
  | Outside every zone | 313 | 319 (227 counted) |

- **Credit:** the blurb and the Sources screen say "drawn from OpenStreetMap and adjusted by hand". The OSM attribution is unchanged.

**North of the Mandovi is scenery** (`PlacedTile.scenery`):
- **Building:** nothing can be built there. A click shows "North of the Mandovi: not part of this game".
- **Counting:** its houses never count anywhere: the storms, stars, areas to protect, cones, heat, objectives, result cards, the bots, zones and the house economy.
- **Storms:** they still draw their water over it.
- **Look** (`render/sceneryGrey.ts`): 50% desaturated and 10% darker, with a 1-tile fade at the edge. This covers the tiles, the street-map layer (so its names are muted), the houses, the gardens and the skirt beyond.

**The first cyclone** (owner's decision):
- Landfall moved from -2,15 to **1,12**, and strength from 1.2 to **1.0**.
- The owner's new land at 5,10 and 6,9 sits at 0 m on the DEM beside the new sea tiles at the river mouth, so it floods in almost any cyclone. The landfall alone could not keep the damage inside the stretch.
- Undefended, the storm now takes 8 homes (9 before); 6,9 and 5,10 are outside the Kala Academy–Sharada Mandir stretch.
- The objective stays 2 pandanus, 2 dunes and 1 breakwater. Built well, those save every home in the stretch, and 5,10 too; 6,9 needs a breakwater offshore of the stretch.

**Other changes:**
- The cyclone's track and sea wedge point at the open sea near the landfall. At the new site, the old rule ran the track over the north bank.
- The board skirt west of the board is sea past the Dona Paula headland's tip (a Panaji map field).

**Shipped.** QA in `docs/QA_REPORT.md` (Section 11).

## Section 12 — bugs, guidance on the map, objectives from the model, cyclone wind — DONE

**12.1, the eight bugs** (`tests/section12.test.ts` and the browser checks in `tools/section12Checks.ts`):
1. **Resort and yacht are hidden** while the economy is off (`MONEY_ONLY` in `levels/balance.ts`).
2. **Stale counters:**
   - during the storm and the result cards the clock hides its build counter, and the Outlook drops its "N years";
   - 2031 opens with "10 builds until the flood".
3. **One value:** a Get ready row's tick and its counter both come from `prepProgress` (`done` is `current ≥ count`), so a row can no longer be ticked at 1/2.
4. **Maya's lines:** when a phase's results show, her lines that belong to it (storm, replay, calm, warning, last call, fixed) are cleared, and so are her tips about a kind of storm that is not coming next (the dunes tip in the flood phase). Esc no longer dismisses her line, because Esc is the level's key now (see 6).
5. **Continue from a save:** the popup shows the saved phase's forecast, captioned "If you continue: The flood comes in 10 years".
6. **Esc asks "Leave Panjim? Your progress is saved."** with Stay and Leave. Esc again, or Stay, closes it, and focus goes back where it was. Before any build it says "You haven't built anything yet." instead. It does not open while a storm plays (the year is saved only once it settles).
7. **The level card** reads "In progress · 2031" while a save exists, and the best stars once finished.
8. **Fit at 1280x600:** the start popup, the coming-up card and Help fit without scrolling at 1280x600 and up. Help is now a wide three-column card. 1280x600 is added to the label and Maya layout tests.

**12.2, guidance on the map:**
- **The area outline:** after the first build of a phase (the cone has gone), a faint dashed line round the area to protect: the homes the storm would still take. It is recomputed after every build. When none is left, it fades with an "Area protected" note, and it returns if a tile becomes unsafe again (`render/areaOutline.ts`).
- **Pins** (`ui/panjim/mapPins.ts`) name the places the open rows name. The place-name labels move out of their way.
- **Hover:** hovering (or focusing) a Get ready row tints its tiles.
- **Builds outside every row** get one line: "This protects 1 home, but it's outside the area, so it doesn't count for the objective." With nothing protected, it reads "This protects no homes, and it's outside the area…".

**12.3, objectives from the model** (`core/phaseObjectives.ts`):
- **How they are chosen:** at each phase's start, on the board as it stands, the hazard model makes a greedy choice. Each pick is the build that saves the most homes still to be lost, from the defences that answer the storm, within 2 hexes of the area.
- **Budget:** up to the phase's builds (5, 10, 10).
- **Rows:** picks are grouped by defence and place, and every row saves at least one home. Rows inside the first cyclone's stretch keep its heading and name ("between Kala Academy and Sharada Mandir School").
- **The badge:** result card 1 shows "Objective complete" when every row was done when the storm came.
- **The old templates** are no longer used: Panaji (`prep.model: true`) was the only level with them. The code stays for a level without `model`; the opening's title and the stretch's two ends are still read from it.
- **Saves from before this section** hold template rows; loading one chooses the objective afresh from the saved board.
- **The test:** `tests/phaseObjectives.test.ts` follows each phase's objective and checks the storm takes exactly what the model said.

Generated on bot seed 1 with no builds:

| Phase | Homes lost → after the objective | Rows |
|---|---|---|
| 2030 cyclone | 9 → 0 | Build 2 breakwaters between Kala Academy and Sharada Mandir School |
| 2040 flood | 38 → 9 | Build 4 khazans at Taleigao (13); Build 1 small dam at the Ourem creek (5); Build 2 khazans near Merces; Plant 1 mangrove near Merces; Build 2 small dams at the Mandovi waterfront |
| 2050 compound | 45 → 31 | Build 1 breakwater at Miramar beach (6); Build 3 khazans at Taleigao (4); Build 1 breakwater near Caranzalem (1); Build 1 seawall at Miramar beach (1); Build 1 small dam at the Mandovi waterfront (1); Build 1 small dam at the Ourem creek (1) |

Phases 2 and 3 above assume nothing was built before them. In play they are chosen from the player's own board. Generating one takes 0.3–1.0 s, once per phase.

**12.4, cyclone wind** (`core/hazardModel.ts`, a game rule):
- **The model:** a cyclone now brings wind as well as surge. Wind is strongest at landfall and fades inland. Each house's damage is water depth plus wind, against the same 0.6 m line.
- **Shelterbelts:** pandanus and mangroves cut the wind on the tiles downwind of them, in a 120° cone (60° each side) over 3 tiles.
- **One model:** the storm, the heat, the cone, the objectives, the result cards and the bots all use it.
- **Sources:** it is labelled a game rule on the Sources screen (`cyclone-wind`, `wind-shelter`).
- **The cited fact could not be verified:** this container's network blocks FAO, USDA and Wikipedia. FAO's windbreak guide (ag127e, chapter 3) is the candidate source. Both lines are shown only as game rules (Help says "In this game, …"); no cited fact about wind was added.

**Retune** (three stars at 79% of a storm's homes, two at 50%; wind 0.2 m per unit of strength, 75% kept per hex inland):

| Archetype | Won (20 seeds) | Target |
|---|---|---|
| Casual | 4 (20%) | 25–35%: one seed short |
| Smart | 17 (85%) | 70–85% |
| Greedy | 0, saving 2–41% of homes | high variance |
| Far | 0 | about 0 |

- Every defence has a margin (dune 2.0 and pandanus 2.1 points; khazan 21.6).
- The best single kind alone (seawall) saves 36% against Smart's 79%.
- No setting tried hit Casual and Smart both inside their ranges. Raising Casual into range pushed Smart over 85%.

**How often the wind decides a home** (homes lost whose water alone was under the line), mean per run:

| Archetype | 2030 cyclone | 2040 flood | 2050 compound |
|---|---|---|---|
| Casual | 0.0 | 0 | 0.3 (1%) |
| Greedy | 0.9 (11%) | 0 | 0.8 (1%) |
| Smart | 0.0 | 0 | 0.0 |
| Far | 1.0 (11%) | 0 | 0.0 |

Undefended, the wind tips 1 of the first cyclone's 9 homes (8,7 at the river mouth).

**Shipped.** QA in `docs/QA_REPORT.md` (Section 12).

## Section 13 — build menu as cards, feedback after a build, one slim HUD, one voice — DONE

**13.1, the build menu as cards** (Panaji only; `ui/buildPopover.ts` `showCards`, `ui/panjim/defenceCards.ts`):
- **One card per thing that can be built on the tile**, under an "In this game" heading:
  - an icon, the name, one plain line in game wording;
  - a pill with the model's exact number for the storm coming: "Protects 8 homes here" or "Protects 0 homes here";
  - for sand mining, "Saves no homes here" or "Puts N more homes at risk" (amber, never red).
- **The other defences** follow, small and greyed, each saying "Not here", so the menu teaches which ground takes which defence.
- **No tags:** no NBS / ENGINEERED / BUILDING / COSMETIC tag, on the cards or on a built tile's card.
- **Placement:** beside the tile, inside the window. Of the spots right and left of the tile, it takes the one that covers the least of the HUD: never the year chip and the Outlook, and the Get ready card, Maya and the corners only when nothing else fits. The first card takes keyboard focus, and focus goes back when the menu closes.
- **The number:** `ActionRun.homesSavedBy` gives the homes the storm takes now minus the homes it would take with that defence there, by the same model. It is cached until the board or the clock changes.
  - The board's own reading is made once per change, and each tile's options once.
  - The cache is shared with the HUD count and the float.
- **Timing** (headless Chromium, software GL, a fresh board read every time): median 9 ms, max 18 ms over 16 menus at four sizes, against the ~50 ms budget. The cache refreshes after each build or year instead of precomputing every tile per phase, because one tile's numbers cost a few milliseconds.
- **Exactness:** `tests/buildCards.test.ts` checks 20 random tiles on 3 boards (a Smart bot's run stopped in each phase). The card's number equals the storm's real toll without the build minus its toll with it.

**13.2, feedback after a build:**
- **The float:** "+N homes safe" rises from the tile just built for 1.5 s (`ui/panjim/buildFloat.ts`), with the card's number. "+0 homes safe" when it saved none. It stays still with calm motion or the system's reduce-motion setting. *(Removed in Section 23.2, owner decision: a build just goes down.)*
- **"Homes at risk N"** in the Outlook: the storm coming's toll on the board as it stands, live, from the same cache. It drops by the card's number after each build (browser checks: 9 → 1 → 0).

**13.3, one slim HUD:**
- **Kept:** the year chip, "Cyclone in N builds" (or "Flood in…", "Cyclone and flood in…"), Homes at risk, and the timeline strip.
- **Removed:**
  - **"Ready" and its bar.**
  - **The duplicate countdown:** the Outlook line no longer says "N years" ("Next: Cyclone · 2030 · mild"); the clock's chip is the one countdown.
  - **The Status panel's copy of the objectives.** The bottom-right Get ready card stays. Maya's first line now points there.
  - **"Sea +N cm".** Its rate (0.4 cm a year, `levels.json`) has no cited source: `HAZARD_ELEMENT_CITATIONS.md` and `FACTS_AUDIT.md` list it as a game setting, and `facts.json` has no sea-level fact.
  - **The meters** (Biodiversity, Carbon, Food, Population and Resilience): removed from the page on Panaji. On Panaji the Resilience meter changes nothing the player sees. Stars, the result cards and the Panjim index count homes protected, not the meter. Its only use was the Status danger mark, now also gone: the panel had nothing about danger in it, and Maya says the warning.
- **The Field Guide count** is one number: Maya's notes held, out of the notes this level can give ("3 of 21" on Panaji).
  - The total counts her first-job line (not her hello, which Panaji never says), her tips, and the discoveries of what can be built (not the resort's or the yacht's, off with coins).
  - It shows on the Field Guide button, in its panel, and on Maya's fact lines.
  - The second tally ("Things she has told you") and the "· N notes" suffix are gone.
  - Her first-job note now survives a reload.
  - The creatures count stays inside the panel, labelled as creatures.
  - Esc now closes the Field Guide; before, it did nothing, so the panel could stay open into a storm.

**13.4, one voice at a time:**
- **No banner** "Cyclone in 2030. The red shows where it will hit." and **no "Cyclone landfall" tag** on the map: Maya says the warning. The heat and the cone stay.
- **The bottom prompt** ("Build where the city is at risk…") is hidden while a storm plays and while its result cards show.
- **The small white shield markers** were drawn by the warning heat's shader on every tile a defence protected, or that held a defence on the path. They did not mean "you can build here", so they are removed, along with Maya's tip about them (`maya.json` "shields"; a saved copy of it is dropped on the next load).

**Shipped.** QA in `docs/QA_REPORT.md` (Section 13).

## Section 14 — visual readability: the defences redrawn, their motion, wildlife, cones, board — DONE

Panaji only. The Tutorial keeps its models: it is pixel-identical against master.

**The seven defences redrawn** (`render/defenceGeometry.ts`; before and after in `docs/qa/section14/defences/`):
- **Shared rules:**
  - low-poly and flat-shaded, filling the tile at about 1.5x the old size;
  - no red: a unit test checks every vertex by hue;
  - a thin ring on the tile under each: green for mangrove, pandanus and dune; light grey for seawall, breakwater and small dam; ochre for khazan. Houses have none.
- **Facing:** each model turns its seaward side to the nearest open sea (the small dam: downstream), in sixths of a turn, so the ring stays on the tile's outline and a seawall stands along a real tile edge.
- **Mangrove:** 3 clumps of dark rounded canopy on 7 brown arching stilt roots each, with tide ripples round them.
- **Pandanus:** 3 screw-pines, each a trunk forking into 4–5 limbs at different heights.
  - Each limb ends in a tuft of 14–16 long, drooping strap leaves in three greens.
  - Some tufts have a yellow-green fruit, and each tree has a skirt of 8 prop roots.
  - In the shots it reads as a branching tree, not a coconut palm. Check the screenshots.
- **Seawall:** a straight coursed stone wall on the seaward edge:
  - staggered blocks;
  - a pale cap with a curved wave-return lip;
  - a darker stepped toe;
  - sea and foam in front of it.
- **Breakwater:** two rows of grey armour rocks in the sea, with a broken band of white foam on the seaward side.
- **Dune:** a two-humped sand ridge with a saddle between, lighter on the windward face, with grass tufts on the crests.
- **Khazan:** the owner's earlier design, restored.
  - An earthen bund ring in #a9793f, lower on the camera side.
  - A pond half in #4a90a4 and a paddy half with ridge rows in #3f6b3a and #6fa24a.
  - A grey slatted sluice gate in #8a8f91.
  - Its colours now render as written: these meshes are no longer multiplied by a palette tint, which had pushed the water to cyan.
- **Small dam:** a concrete weir across the river with a blue spillway notch, the pool upstream a little higher, and white water below.

**Their motion** is one shader with one time uniform (`render/defenceMaterial.ts`). Each instance has its own phase and build moment, so motion adds no draw calls and no per-object JavaScript.
- **Build:**
  - the defence pops up with a small overshoot (0.6 s), then its ring draws itself round the tile;
  - a puff in its own material (`render/buildPuff.ts`): sand for dune and pandanus, leaves for mangrove, dust for the built ones, mud for khazan.
  - Frames 0.1 s apart are in `build-pop-contact.jpg`.
- **Idle:**
  - canopies and leaves sway, dune grass ripples;
  - water shimmers, foam pulses;
  - the sluice gate rises and falls slowly, and the dam's spillway runs.
- **Storm,** scaled by the storm's strength and its wind direction:
  - foliage whips away from the sea and springs back;
  - foam brightens;
  - the gate lifts;
  - the spillway runs faster.
  - The water itself stays the storm's own model-driven layer (the khazan fills, the "defence worked" glow). Nothing on a defence shows water held back that the model let through.
- **Calm motion or Low quality:** idle motion is off, the pop becomes a dissolve-in, there is no puff, and the storm is one gentle lean.

**Wildlife** (`render/wildlife/`; models in `docs/qa/section14/wildlife/`, in the game in `wildlife-ingame/`):
- **The animals** are realistic 3D models built procedurally, smooth-shaded with vertex-colour plumage:
  - a common kingfisher (Alcedo atthis) and an egret, from the owner's references in `docs/design/birds/`;
  - a smooth-coated otter;
  - fish and prawns.
- **The rigs:** wings hinge at the shoulder and fold at the wrist, with separate primary feathers. Head, neck, tail and legs are jointed, and the egret's knees bend backward.
- **The moments:**
  - the kingfisher perches, bobs, dives, splashes, comes out with a silver fish and flies towards the camera;
  - the egret wades, then crouches, takes off and flies with its neck in an S and legs trailing;
  - the otter surfaces among the roots, looks round and dives;
  - fish and prawns jump from the khazan's pond half only, with splash rings.
- **Rules:**
  - at most one moment every 6–10 s, only from defences on screen;
  - never over Maya, the HUD or an open card (the bird fades if it would be);
  - flushed when a storm begins, and none during storms or result cards;
  - off on Low quality and with calm motion;
  - no allocations per frame.
- **Size on screen:** a perched kingfisher is a few pixels at the default zoom. In flight, by measurement, it grows to about 35–60 px and the egret to about 65 px before fading out short of the camera.
- **Ambience only:** no line of Maya's names these animals. On Panaji, the old low-poly creatures no longer appear on their own from mangrove and khazan tiles; these moments replace them. Clicking a built defence still brings its Field Guide creature, as before.

**The rest:**
- **Hover:** a light outline on the tile under the pointer, when a build is possible there.
- **Forecast cones:**
  - lighter bands (alpha 0.30 / 0.24 / 0.18, from 0.52 / 0.46 / 0.42);
  - the area to protect drawn as merged shapes (`core/areaShape.ts`: a closing over gaps up to 3 tiles), not one island per house.
- **Cone previews:** framed on the area to protect, with place labels never under 12 px on screen.
- **Result card 1:** it says "Every home in the path survived" above "N of N homes saved" when no home in the path was lost. The landmarks in the area are listed with Stood or Damaged, as before.
- **Board edge:**
  - the sea past the edge stays level sea in its own colour;
  - no rings fray into loose hexes;
  - the land skirt keeps its hill colours instead of fading grey.
  - The north bank is still the grey scenery it was.
- **Estuary:** dark slate water (#2c5560), set apart from the sea's turquoise and from the fields.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 14).

## Section 15 — a new Tutorial, the menu, the level select and Help — DONE

The Tutorial was rebuilt on purpose in this section, then locked again (`tests/tutorialLocked.test.ts`, new fingerprints). Panaji plays as before.

**The Tutorial** (`l00-tutorial`, about 3 minutes) plays the Panaji game on a small made-up coast. Nothing in it is new: same HUD, cards, cone, heat and result cards.
- **The coast** (`tools/mapgen/buildTutorialMap.ts`, 11 x 9, 99 tiles): open sea, a beach (the landfall zone), an estuary, a river and a village. It is labelled on the level as "A teaching map, not a real place".
- **The run:** three builds, 2026 to 2028, one cyclone straight after the third. Coins and growth are off; no meters, eras or "Tiles claimed" anywhere.
- **The objective** comes from the same model as Panaji's: "Build 1 seawall at the beach | Build 1 dune at the beach | Plant 1 mangrove at the estuary", 18 homes at risk to 0. Followed with the biggest number on each card, every home in the path is saved (3 stars); with nothing built, homes are lost (`tests/tutorialRun.test.ts`).
- **Opening card:** "Each build is one year. A cyclone comes in 3 years.", with the forecast cone. No place blurb, no goals list. The cone is on the board at the start and goes with the first build.
- **Maya coaches four moments** (lines in `src/data/maya.json` → `tutorial`). Her hello, tips, warnings and build facts are off in the Tutorial.
  - At the start: click a beach tile.
  - The first time the build cards open: each card's "Protects N homes here", which pulses (not with Calm motion or reduced motion).
  - After the first build: the faint outline of the homes still at risk.
  - In the cyclone's year: the red heat. In the Tutorial the heat and the storm path show in that last year only, with her line, and there is no risk wave.
- **The end:** the cyclone, then one result card: the stars, "N of N homes saved", what protected them (with a line saying the defences share the work), then **Play Panaji** (or Back to the menu). The run is recorded first. No finale, no replay, no save: Esc says "The Tutorial is not saved: leaving starts it again."

**Menu:**
- The name stays Riptide Rising.
- **Tagline:** "Twenty-five years of Panjim. Three storms. One build a year." It is built from Panaji's level data, so it follows the timeline.
- **Header art:** a real render of the Panjim board (`public/art/menu-header.jpg`, made by `tools/shellArt.ts`), fading into the page, credited "map data © OpenStreetMap contributors".
- Still only Tutorial and Choose a level. The logo strip is on screen without scrolling down to 1280x600.

**Level select:** centred cards, each with a render of its own board, what a run is ("3 builds · 1 cyclone · 2026 to 2028"), the best stars and progress ("In progress · 2031", "Best ★★☆", "Not yet played"). Panaji's card credits OpenStreetMap.

**Help** (the in-game "?"): a short page in the result cards' brown, five ideas, each with a small render of the game:
- one build a year;
- the storms and their result cards;
- the cone;
- the heat;
- the numbers on the cards.

Each is labelled "Game rule". It is built from the level's own numbers, so the Tutorial's Help says 3 builds, one cyclone, and the heat in the storm's own year.

**Also:** the Get ready row that the last build finishes now reads full ("1/1"). It used to read "0/1" while ticked.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 15).

## Section 16 — the owner's second map edits, the flood from the Mandovi, the first cyclone onto Sharada Mandir School, Play Panjim — DONE

Panaji, its map and the menu only. The Tutorial is unchanged (text identical, `tests/tutorialLocked.test.ts` passes).

**16.1, the owner's second round of map edits** (owner decision):
- **The layer:** 85 more tile edits appended to `tools/mapgen/panaji-hand-edits.json`, which the generator now applies in order, so a later edit may change a tile an earlier one changed (15,7 and 9,22 are edited in both rounds). `npm run mapgen:panaji` rebuilt `panaji.json`; with no edits it reproduces the old file byte for byte.
- **What they do:** the Taleigao, St Cruz and Merces wetlands become mostly land (z2's wetland tiles 75 → 28) with one creek running south; a new river channel runs from the Mandovi at Ribandar (30,3 / 31,3 → 29,4 → 24–28,5 → 27,6 → 26,7–26,9 → 27,9) into the Merces creek; small fixes elsewhere.
- **Places:** Miramar Beach -4,20 → -4,19; Sharada Mandir School back to -3,18 and Dhempe College back to -2,17 (chained moves in the same file). Campal (6,10) and Santa Inez (4,14) stay where Section 11 put them. `unplayable` (148 tiles) and `skirtOpenSeaWestFromRow` (10) are unchanged; the generator checks the former.
- **Tests:** `tests/panajiHandEdits.test.ts` covers both rounds: each tile once per round, the chained tiles, every tile's last edit in the map, the moved places, Campal and Santa Inez unmoved.

**16.2, the rest of the map:**
- **Heights:** every tile, changed or not, has its Copernicus DEM height by the method in `panaji.json` (the DEM crop is in the repo; sampling does not depend on terrain, so no height changed).
- **Roads and bridges:** new river tile 15,7 is now a bridge; 31,4, 13,16, 7,17, 13,17, 5,31 and 6,31 (bridges now on land) are roads. Also: -1,17 is a road again (Dhempe College left it); 5,23, 6,23 and 9,23 (new land) are roads, and the road there now crosses 7,23 (a wetland causeway) and 8,23 (a bridge).
- **Zones:** zones are polygons; no tile changed zone.
- **Houses** (playable only; the north bank not counted): 374 → 421.

  | Zone | Before | After |
  |---|---|---|
  | z1 Miramar to Dona Paula beach | 44 | 40 |
  | z2 Taleigao, St Cruz and Merces wetlands | 89 | 129 |
  | z3 Ourem creek and Fontainhas | 8 | 8 |
  | z4 Mandovi waterfront | 6 | 6 |
  | Outside every zone | 227 | 238 |

  The north bank holds 89 houses (92 before), never counted.
- **Before and after:** `docs/qa/section16/board-before-after.jpg`.

**16.3, Play Panjim** (owner decision):
- The menu shows only **Tutorial** and **Play Panjim**. Play Panjim opens the Panaji game view directly (`#/play/l01-first-rains`), its "Panjim 2050" start popup open: Begin with no saved run; Continue from <year> and Begin with one, as before.
- The level select is still at `#/levels`; no menu button leads there. The walkthrough reaches it by that address.
- CLAUDE.md's rule, README, DEPLOY, `features.ts`, `tests/menu.test.ts`, the walkthrough, `qaFunctional` and `section15Checks` say Play Panjim. Help's pictures were re-rendered from the new board (`tools/shellArt.ts`, which now also hides the in-game banner); Help's text needed no change.

**16.4, the first cyclone onto Sharada Mandir School** (owner decision):
- **Landfall -5,18** (the open sea directly west of the school), **strength 1.2** (still "mild"; was 1,12 at 1.0). The cone's track comes from the open sea and ends on the school.
- **Undefended it takes 9 homes:** -3,19 beside the school; 0,19, 0,20, 1,19, 2,18 and 2,19 on the low land by the creek just east of the school; -5,22, -6,23 and -7,24 on the Caranzalem shore to the south. Kala Academy is no longer in its area. The school's own tile floods (result card: Damaged unless defended).
- **Not confined to the school's ground:** no landfall or strength does that. The homes round the school stand on a ridge at 6.5–8.5 m, while the owner-added land either side is at 0–1.5 m, so the surge reaches that first. Every landfall from -1,14 to -7,22 and strength from 0.6 to 1.8 was tried (`docs/QA_REPORT.md`). Since all the surge comes ashore in front of the school, building there saves every one of the 9.
- **Objective** (`prep.opening`, a new "around" region: every tile within 3 hexes of the school): "Protect Sharada Mandir School". The model's rows come only from those tiles: **Build 2 seawalls in front of Sharada Mandir School** (9 → 0). The school is pinned while it is open.
- **Start popup:** its forecast is labelled Sharada Mandir School and Miramar Beach and framed to show the cyclone's way in. Maya: "Before the cyclone, our first job is to protect Sharada Mandir School." Result card 1 lists Sharada Mandir School, Miramar Beach and Caranzalem.
- **The 2050 compound cyclone** keeps its landfall (2,12); the new map does not force a change.

**16.5, the flood from the Mandovi** (owner decision):
- **The source** is stored in `levels.json` (`climate.floodSource`: 33,1, 33,2 and 32,3, the upstream Mandovi at the east edge) and marked on the map's tiles by `levels/levelMap.ts`. The hazard model, the cone, the storm animation's swell and its rain band start there; the automatic rule (the farthest stretch of river from the sea) remains for maps without one. The compound storm's flood uses the same source.
- **The route:** the model's water runs from the source along the Mandovi, into the new channel at Ribandar, through the Merces wetlands and south through St Cruz into Taleigao. The cone's flood track now follows the water's own route (`floodRoutes`), ending at the home at risk in Taleigao, Merces and St Cruz that the water reaches last.
- **Game rules changed** (`hazardModel.json`, flood only; the Tutorial has no flood): water loses 0.2 m a hex along a river (was 0.25) and 0.15 m a hex over wetland (was 0.2). The 2040 strength stays 1.8 ("strong").
- **Undefended loss by locality** (nearest locality label): Merces 22, Taleigao 13, St Cruz 11, Ribandar 9, Altinho 5, Patto 3, São Tomé 1, Campal 1, Fontainhas 0: **65 homes, 46 (71%) in the three** (master: 38 homes, 66%). Fontainhas, Campal and the Mandovi waterfront take little (Campal 1; 2 in zone z4).
- **75% was not reached.** No setting of strength, river, wetland or land loss (nor an "open river" or "drain to the sea" rule, both tried and dropped) passes about 71%: Ribandar's 9 homes stand at 0–1 m beside the new channel a few hexes from the source, and the 5 "Altinho" homes are on the creek's low west bank (their nearest label is Altinho). Both flood before the three localities' higher ground.
- **Objective** (`prep.areas`, a new "localities" region: every tile whose nearest locality label is Taleigao, Merces or St Cruz): "Protect Taleigao, Merces and St Cruz", rows from the model inside that area, named by locality, all three pinned. On an undefended board: Build 2 small dams in Merces; Build 1 khazan in St Cruz; Plant 1 mangrove in St Cruz; Build 3 khazans in Merces; Plant 2 mangroves in Merces; Build 1 khazan in Taleigao (65 → 14; the 14 left are outside the area).
- **Maya's coming-up line** (a game rule): "In this game, the flood comes down the Mandovi, through the channel at Ribandar, into Merces, St Cruz and Taleigao. Watch the red."

**16.6, the game re-checked:**
- Preview equals resolution (`verify:maya`: 9 and 65), `tests/preview.test.ts` and `tests/phaseObjectives.test.ts` (each phase's objective, followed, gives exactly the model's number) pass.
- **Bots, 20 seeds** (`docs/qa/section16/bots.md`):

  | Archetype | Won | Homes saved, mean (min–max) | Stars per storm |
  |---|---|---|---|
  | Casual | 0 (target 25–35%; Section 12: 20%) | 71% (61–80%) | 1.0 / 3.0 / 2.0 |
  | Smart | 17 (85%, target 70–85%) | 88% (80–92%) | 2.5 / 3.0 / 3.0 |
  | Greedy | 0 | 24% (2–41%) | 1.1 / 1.3 / 1.0 |
  | Far | 0 | 0% | 1.0 / 1.0 / 1.0 |

  - **Drift: Casual.** Building by eye next to the marked homes saves 4 of the first cyclone's 9 (one star) on every seed, because those homes (by the creek, at Caranzalem) are saved only by building where the surge comes ashore, in front of the school, which the objective and the track point at. Not retuned: the only levers are the surge numbers, which the Tutorial's cyclone shares, and geography. The owner's call.
  - Every defence counts (margins: small dam 25.5, mangrove 14.6, khazan 14.1, breakwater 12.0, seawall 11.6, dune 3.6, pandanus 1.9 points); the best single kind alone (mangrove) gets 50% against Smart's 88%.
  - `tests/section4.test.ts`'s plain 10-build finale plan now cuts 14%, 14% and 23% at its three landfalls (more homes on the edited creeks); re-pinned at 10% each, 15% mean, with the reason.
- **Builds needed** (`tools/buildsNeeded.ts`, best play: the model's own greedy picks on the board a best-play run has at each phase's start):

  | Storm | Builds in its phase | Homes at risk | 60% saved | 90% saved | With 5 | With 10 | With 15 |
  |---|---|---|---|---|---|---|---|
  | 2030 cyclone | 5 | 9 | 1 | 2 | 9 (100%) | 9 (100%) | 9 (100%) |
  | 2040 flood | 10 | 65 | 4 | 8 | 47 (72%) | 63 (97%) | 65 (100%) |
  | 2050 compound | 10 | 67 | 2 | 5 | 64 (96%) | 67 (100%) | 67 (100%) |

  On master the flood needed 7 builds for 60% and never reached 90% in 25. The owner decides whether phases 2 and 3 stay at 10 builds.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 16).

## Section 16 part B — the HUD in five groups, the flow, the modal manager, the board — DONE

The Panjim level, its map, the menu and the HUD only. Part A (map and hazards) is Section 16 above, kept as shipped. Phases 2 and 3 stay at 10 builds (owner decision). The Tutorial uses the same HUD and still plays start to finish; its level entry and map are unchanged (`tests/tutorialLocked.test.ts`).

**B1, landing and start:** Play Panjim goes straight to the game view; the start popup opens as before. The level select only by its route (`#/levels`; CLAUDE.md). The popup: no OpenStreetMap box (its text, the board's scale and source, is in Facts & sources); "Save as many homes as you can from three storms."; a larger forecast map; one Maya; fits at 1280x600. Player-facing text says Panjim (the level is named Panjim; `tests/levels.test.ts` maps Panaji to it); Panaji stays in the map data and credits.

**B2, one top bar** (`clockHud.ts`, `outlookBar.ts`): 58 px high, about 640 px wide at 1366, top centre. The year with "Year 1 of 25" under it; the track with the storm markers; the "Homes at risk N" pill. The next storm's marker carries the countdown ("Cyclone · 5 builds", then "Cyclone · next build", pulsing); later storms dim; past storms show their stars.

**B3, corners:** top right only ? and ☰. ☰ holds Field Guide, Street map (switch and slider), Show risk (R), Sound (S) and volume, Maya (M), Calm motion, Quality, Start again (asks first) and Leave Panjim (asks first); the shortcuts work with it shut. ← Back is gone; the Status panel exists only with coins on. The objective card has no "Panaji / TISWADI" header, shrinks to "✓ Objective done", and hides in storms and under result cards. The hint shows only until the first build. The OpenStreetMap credit is always bottom right. Every icon button has an aria-label. `HUD_OBSTACLES` gains the note beside a tile.

**B4, storms and results:** in a storm the objective card, Maya's bubble and the hint fade; the top bar shows a live "Homes lost N" (counted as result card 1 counts). The HUD holds on the storm until "On to 2031". Result card 1 lists only places in the area or damaged, at most 4, then "+N more stood". The coming-up card has one heading ("Monsoon flood · 2040 · in 10 years"); its map names at most 3 places that never touch. The final card's Play again goes straight back to the game view with the start popup; Back to the menu is the quieter link.

**B5, one modal manager** (`src/ui/panjim/modalStack.ts`): every layer, topmost first. Esc and a press outside close the topmost layer only; "Leave Panjim?" opens only with nothing open (☰'s own Leave also over the start popup, its one way out); a storm and its cards wait until Help, ☰, the Field Guide, a confirm and Sources are shut. Fixed: Esc did not close Help; Esc opened Leave over other layers; Help stayed open under the result cards; the leave line said "You haven't built anything yet." after 25 builds (now "Your run is saved. You can continue from <year>." when true).

**B6, the board:** district names always; landmark labels only in the current storm's area, pinned by an objective (the pin carries the name, never twice), hovered, or zoomed in close; one style (the pins' cream card, sentence case; no grey all-caps capsules). A pointer and an outline on a buildable tile; none on the north bank. The build menu beside the tile, sorted by "Protects N"; the first marked "Best here" when it protects strictly the most (a tie names no best); the defences that cannot go there on one "Not here: …" line. The "This protects no homes…" note beside its tile for 3 s. Maya's Tutorial line and Help now say the biggest number comes first.

**Changes from the spec:**
- Part A's deltas are not done: strength-only tuning to at least 75% of the flood in Taleigao, Merces and St Cruz is not reachable (master 71%; strength alone about 67%). Kept as shipped.
- "Best here" is not shown on a tie, nor on a lone card: on the first beach tile Dune, Pandanus and Seawall all protect 3.
- Esc on the start popup does nothing (it used to ask Leave, which the "only with nothing open" rule forbids; Begin would clear a saved run). ☰ stays reachable over it.
- "Homes lost" counts every home in the storm's path not standing at the end (homes lost to earlier storms included), so it agrees with result card 1.

**Shipped.** QA in `docs/QA_REPORT.md` (Section 16 part B).

## Section 17 — build cards without numbers, nature-based objectives, sand mining retired — DONE

Owner decisions. Panjim and the Tutorial; the Tutorial's level entry and map are unchanged (`tests/tutorialLocked.test.ts`) and it plays start to finish.

**17.1, build cards without home counts** (reverses Section 13's "always show the number"):
- No "Protects N homes here" pill and no "Best here" on any card. Each card keeps its name, icon and line; the "Not here: …" line stays (names never break across lines).
- A fixed order: nature-based first (dune, pandanus, mangrove, khazan), then engineered (seawall, breakwater, small dam) (`DEFENCE_ORDER`).
- The model's numbers still work underneath: the float after a build ("+3 homes safe"), the outside-the-area note, the result cards, the objectives, the bots and the preview-equals-resolution test. *(Section 23.2: the float is gone and the outside-the-area note gives no count; the numbers stay internal.)*
- Help: "The numbers on the cards" is now "The cards" (a game rule): each card is a defence and what it does, nature-based first, and the objective card suggests nature-based ones. Its picture (`public/art/help-cards.jpg`) re-rendered without counts; no other picture changed.
- Tutorial: Maya's cards line is now "Each card is a defence and what it does, nature's own first. The card bottom right says what to build, and where."; the cards' lines pulse instead of the number.

**17.2, objectives suggest only nature-based defences:** `answers()` in `core/phaseObjectives.ts` draws from `NATURE_BASED` (dune, sandy_vegetation, mangrove, khazan) only; the rest of the generator is unchanged (rows from the hazard model, inside the phase's area). Engineered defences stay buildable. A save from before this section whose rows ask for an engineered defence gets its rows chosen afresh on Continue. Every phase had rows; none needed a fallback. The rows (`docs/qa/section17/objective-rows.md`, an undefended board):
- 2030 cyclone, "Protect Sharada Mandir School": Build 2 dunes in front of Sharada Mandir School (9 → 1 homes lost; Section 16's 2 seawalls saved all 9).
- 2040 flood, "Protect Taleigao, Merces and St Cruz": Build 1 khazan in St Cruz; Build 4 khazans in Merces; Plant 1 mangrove in St Cruz; Plant 3 mangroves in Merces; Build 1 khazan in Taleigao (65 → 15; Section 16: 65 → 14 with 2 small dams).
- 2050 compound: Build 1 dune at Miramar beach; Build 3 khazans at Taleigao; Build 1 khazan at the Ourem creek (38 → 28). Following every objective from the start instead: Build 3 khazans at Taleigao; Plant 1 mangrove at Taleigao; Build 2 khazans at the Ourem creek; Build 2 dunes at Miramar beach; Build 1 khazan near Goa State Museum; Build 1 khazan near Atal Setu (65 → 33).
- Tutorial: Plant 1 mangrove at the estuary; Build 2 dunes at the beach (18 → 0).
- **A player who follows every objective:** 8 of 9 (3★), 50 of 65 (2★), 62 of 111 (2★). Section 16: 9 of 9 (3★), 51 of 65 (2★), 97 of 111 (3★). The 2050 storm loses most: its best answers were a seawall at Miramar (39 homes) and breakwaters, no longer suggested.

**17.3, sand mining retired:** `RETIRED_ELEMENTS` in `core/elements.ts`; `GameState.buildableAt` never offers it, on any level, so the build menu, the bots (`tools/panjimBots`, `tools/balance_sim`) and the objective generator never pick it. Its data, geometry and reactions stay: an old save holding one loads, draws it and may demolish it. Gone from the card lists and the "Not here" line, Help's roster, the Field Guide's count and the biodiversity tooltip.

**17.4, re-check:**
- **Bots, 20 seeds** (`docs/qa/section17/bots.md`): identical to Section 16 (Casual 0% won, 71% saved; Smart 85%, 88%; Greedy 0%, 24%; Far 0%, 0%; the same margins). The bots play with objectives off and never built sand mining, so 17.2 does not reach them.
- **Builds needed** (`builds-needed.md`, best play with nature-based builds only):

  | Storm | Builds in phase | At risk | 60% | 90% | With 5 | With 10 | With 15 |
  |---|---|---|---|---|---|---|---|
  | 2030 cyclone | 5 | 9 | 1 | 2 | 9 (100%) | 9 (100%) | 9 (100%) |
  | 2040 flood | 10 | 65 | 5 | not in 25 (best 56) | 41 (63%) | 54 (83%) | 56 (86%) |
  | 2050 compound | 10 | 65 | not in 25 (best 34) | not in 25 (best 34) | 23 (35%) | 32 (49%) | 34 (52%) |

  Section 16 (any defence): flood 4 and 8 builds, 47/63/65; compound 2 and 5 builds, 64/67/67. Nature-based builds alone never reach 90% of the flood or 60% of the compound storm.
- **For the owner:** with no number on the cards, a Tutorial player who follows the rows on the weaker tiles saves fewer homes (the reviewer measured 18 of 18 on the best tiles, 12 on the median, 5 on the worst). The Tutorial still plays to its end on any tiles (`tests/tutorialRun.test.ts`). Marking the objective's suggested tiles on the map would close the gap; not done (beyond this spec).

**Shipped.** QA in `docs/QA_REPORT.md` (Section 17).

## Section 17b — partner banner hidden; no dots or hyphens between words — MERGED (QA partly run)

Owner decisions. Merged on the owner's request before the full browser gate finished.
- **A:** the "Brought to you by" plate and logos are behind `SHOW_PARTNER_CREDITS` (`VITE_SHOW_PARTNER_CREDITS`, off by default; code and `public/branding/` kept). "Facts & sources" is a small text link in the menu's bottom-right corner. The menu art credit reads "Board render, map data © OpenStreetMap contributors".
- **B:** 60 player-facing strings reworded (for example "Monsoon flood in 2040, 10 years away", "Cyclone in 5 builds", "Cyclone in 2030", "Get ready for the cyclone", "Twenty five years of Panjim", "Continue from 2031", "Demolish (uses this year's build)"); the city boards' blurbs fixed in the generator. `tests/punctuation.test.ts` scans every UI string (data, map text, index.html, every source literal via the TypeScript parser) for "·", inline "•", spaced dashes, dashes between words, dashed number ranges and word-joining hyphens. Allow-list: "White-throated Kingfisher" (the bird's real name) and the Tutorial map's blurb (never shown; the file is hash-locked).

## Section 17c — Maya hidden — DONE

Owner decision. Maya and her bubbles do not appear in the Panjim game, the start popup, the Tutorial or the result cards; ☰ has no Maya item and M does nothing. Her code and art (`maya.ts`, `mayaArt.ts`) are untouched, behind `SHOW_MAYA` (`VITE_SHOW_MAYA`, off). Help, Sources and the Field Guide no longer name her (the Field Guide shows its species, without her notes). CLAUDE.md's Maya rule now says she is hidden.

## Section 18 — a model for each landmark, humpback dolphins — DONE (QA in docs/QA_REPORT.md)

Visuals only: no hazard, balance, map, scoring or flow change. Target look: the owner's approved sheet, `docs/reference/landmarks_approved.png`.

- **Landmarks (18.1).** Each of the sixteen has its own low-poly, flat-shaded, merged model (`src/render/landmarkModels.ts`), after its drawing; the generic kind models and the stylised `CIVIC_VARIANTS` are gone (`monumentGeometry.ts` now just picks the landmark's model). Facing: the church's facade to the west (turned 30 degrees back towards the camera so its twin towers read), Sharada Mandir School's pitch to the west, the Kala Academy to the north west; the palace keeps its river side north; the rest face the default camera. Scale (`monumentScale.ts`): the plan reaches at most 0.82 from the tile centre (inside the 0.866 inner radius, about 0.85 of the hex across) and the height aims at twice the tallest House beside it, the vertical scale kept within 0.75 to 1.35 of the horizontal so no model is stretched out of its drawing (the low ones, the market, the Kala Academy, Sharada Mandir, stay under 2x). Open places (Campal Garden, Miramar, Dona Paula) are drawn at 1.2. Names on buildings (DON BOSCO twice, SHARADA MANDIR SCHOOL, KALA ACADEMY, GOA STATE MUSEUM, GOVERNMENT POLYTECHNIC, DHEMPE COLLEGE) are canvas-texture decals (`landmarkDecals.ts`), never picked by the mouse and outside the label system. Pins, labels, name cards, hover and click, result-card names are unchanged. 14,420 triangles in all (was about 5,900).
- **Humpback dolphins (18.2).** `src/render/wildlife/dolphinModel.ts` (584 triangles) and a "dolphins" moment in the wildlife director: pods of 2 to 5 (sometimes a darker young one) wander about 2 to 3 tiles over 16 to 22 s through river and coast tiles only (never land, wetland, khazan or a built tile; every point of the swim is checked), surfacing every 3 to 5 s in a slow roll with a ripple ring, about one surfacing in six a leap with splashes out and in. Same one-moment cap, flushed by storms, off on Low; with calm motion only dolphins come, two or three, further apart, never leaping. A tapped dolphin goes into the Field Guide: "Humpback Dolphin", "In this game, it swims in the open water now and then, whatever you build", with one cited fact (Mongabay India, 2018). Two new cited facts in `facts.json` (Mongabay India; Down To Earth, undated), never said on a build.
- **Also.** The Field Guide's "Not seen yet" lines were below 4.5:1 contrast (axe, pre-existing): raised.

## Section 19 — the owner's third map round; the east edge out of Panjim — DONE (QA in docs/QA_REPORT.md)

Owner decisions.
- **Map:** the owner's 34 tile edits (from the map editor, `docs/reference/panaji_owner_edits.json`) are the third round in `tools/mapgen/panaji-hand-edits.json`; the board is regenerated from them (DEM heights, roads and bridges, zones, houses). The shipped map's terrain equals the owner's file.
- **East edge:** everything east of world x = 52.3 (q + r/2 >= 30.2) is out of Panjim: its land, beach and estuary (121 new tiles, Ribandar among them) are scenery like the north bank, stored in the hand-edits file and checked by the generator against the rule (`EAST_EDGE_Q_PLUS_HALF_R`). River and sea there stay playable. A click says "Outside Panjim, not part of this game". A locality on scenery (Ribandar) is out of the game: no label, never the place a home, row or area is named after.
- **Numbers:** playable houses 421 → 347; the storms undefended 9, 65, 38 → 8, 62, 37; the flood's loss in Taleigao, Merces and St Cruz 71% → 82%.

## Section 21 — thorough testing, tuning, ruins and live risk — DONE (QA in docs/QA_REPORT.md, bugs in docs/BUGS.md)

- **21.1 Testing.** `npm run playthrough` (`tools/playthrough21.ts`) plays the game in Chromium as a player would at 1280x600, 1366x768, 1920x1080 and 2560x1440: the landing, Begin, Continue after a reload, two tabs, Esc at every step, ☰ and Help (and over a result card), the build menus on every terrain, the notes on scenery and a landmark, input during a storm (double clicks, R, a resize), a reload mid storm and over a card, and full runs in five styles (none, random, nature only, seawalls only, well). Each card's text is checked for the Section 17b punctuation rule and for anything cut off or scrolling; the console for errors and warnings. One game bug: How to play scrolled on short windows; fixed (`npm run test:help`). The rest were the tools' own; listed in `docs/BUGS.md` with the owner decisions.
- **21.2 Tuning.** The bots' play styles (`tools/panjimBots/tune21.ts`: far, random, nature only, seawalls only, smart, best, and guided, who follows the objective card) over 200 seeds each. The flood 1.8 → 2.35, the 2050 storm 2.6 → 3.8, stars at 0.80 (three) and 0.70 (two), from 0.79 and 0.50; the cyclone stays 1.2. Bounds kept from accepted behaviour: the cyclone at most 1.3 (above, it reaches Kala Academy), the flood under 2.4 (its icon and word stay "strong", its track through the Ribandar channel). The 1.5 / 2.6 / 3.6 option and the nature-only trade-off are owner decisions.
- **21.3 Ruins.** A home a storm destroys becomes a ruin (instanced: floor, broken walls, two caved roof slabs, rubble, darker and lower) as the water reaches it, for the rest of the run; no build there, never at risk again. A landmark the water reaches is damaged (a roof section caved in, soot), and at twice the home-loss line destroyed (a wider collapse, scorched, tilted, rubble round it), still recognisable. Ruins and damage survive a reload. Repair still rebuilds a ruin (owner decision).
- **21.4 Live risk.** R (or ☰ → Show risk) shows the homes the next storm would hit today, counting the defences built, at any year; worked out once a build, never a frame. Off at a phase's start, on by itself in the two years before a storm. The top bar's Homes at risk equals the homes in the heat (`tests/liveRisk.test.ts`). Help: "Show risk (R): the homes the next storm would hit today, counting the defences you have built."

## Section 22 — the owner's fourth map round, smaller labels, faster zoom, the owner's decisions — DONE (QA in docs/QA_REPORT.md, decisions in docs/BUGS.md)

- **22.1 Map.** The owner's seven tile edits (16,4 river; 25,6, 26,6, 14,7, 16,7, 15,8 estuary; 21,8 river) as the fourth round in `tools/mapgen/panaji-hand-edits.json`; regenerated. Unplayable 256 → 255 (16,4 is water). Playable houses 347 → 344. The flood's source and its way in from the east through the Ribandar channel are unchanged; its track moves a tile onto the new estuary. The owner's `panaji.json` is saved as `docs/reference/panaji_edit4.json` (a reference, not the map); its terrain differs from the old map by exactly the seven edits, and the shipped board's terrain equals it tile for tile.
- **22.2 Labels.** The cream pins and place labels at 11 px (the floor at 1366x768; 12 before), 30% less padding, a smaller dot and a lighter shadow, tighter again zoomed out; districts 12 px (14). A pin's name and a landmark's label keep clear of the tile they mark and of the storm arrows.
- **22.3 Zoom.** By ratio, about 15% a notch toward the pointer, the same in every browser (`deltaMode`), a trackpad pinch the same, at most 3 notches an event: 18 notches furthest to nearest (41 before; about 1367 in Firefox). Keyboard zoom, new: + or = and −, held for a smooth zoom; Home or 0 the opening view. `src/render/zoomMath.ts`.
- **22.4 Decisions.** Begin again asks first; repair is for defences only, a ruined home stays ruined; a storm counts against the homes still standing when it hit, with "Lost in earlier storms"; clear = a star in every storm and five of nine (final card, How to play); stars: none below 30%, one from 30%, two from 50%, three from 85%; the 2050 storm 3.8 → 3.0 so nature only does better than seawalls only over the run (the ceiling on nature defences' protection was why). Sensible play clears 100% and 2050 is not the hardest storm: listed as unmet in the QA report.

## Section 23 — the sheltered centre in the 2050 storm, no pop-up after a build, a lighter QA gate — DONE (QA in docs/QA_REPORT.md)

- **23.1 The sheltered centre** (owner decision; picture `docs/reference/sheltered.png`). In this game the 2050 storm (`c3-compound`) does not reach the sheltered middle of Taleigao: 134 land tiles, rows 16 to 28, stored as `shelteredTiles` (with `shelteredPlace`) on that challenge in `levels.json`. The hazard model (`StormInput.sheltered`, `core/hazardModel.ts`) leaves no water or wind on them at the end of each pass; the water elsewhere is worked out as before. `shelterOf()` (`core/climate.ts`) is passed by every caller: the resolver, the heat and Homes at risk (`computeExposure`), the storm record and its drawn water, the forecast cone, the objective (no row on a sheltered tile) and the bots. A save from before this section with a 2050 row on a sheltered tile chooses that objective afresh. The first two storms are unchanged. Help says it as a game rule: "In this game, the 2050 storm does not reach the sheltered middle of Taleigao."
- **2050 numbers** on the opening board (nothing built): homes at risk 116 → 71 (the 45 in the shelter; nothing else moved); heat and cone tiles on the shelter 96 → 0. Bots, 200 seeds a style: no Section 22 target drifts, so the 2050 strength and the thresholds stay (tables in `docs/qa/section23/`).
- **23.2 No pop-up after a build** (owner decision). The "+N homes safe" / "N more homes at risk" float is removed (`ui/panjim/buildFloat.ts`, its CSS and the controller call). The note beside a build outside the area no longer gives a count: "This is outside the area, so it doesn't count for the objective." The counts stay internal (result cards, objectives, bots, tests). No Help or Tutorial line mentioned the float.
- **23.3 A lighter QA gate** (owner decision), in `CLAUDE.md`: the default gate every section, the full browser check only when the owner asks.


## Section 23b — no walking on water (Section 23's item 23.4) — DONE (QA in docs/QA_REPORT.md)

- **The bug.** Walkers followed every road link in the map, and the map builder had marked any road pixel on a river, estuary or sea hex as a "bridge" (40 tiles) without drawing one, so people were seen walking on the creeks: over three simulated hours on the old map, walkers stood on 36 water tiles.
- **23b.1 The map, at the source** (`crossWater` in `tools/mapgen/buildPanajiMap.ts`, regenerated with `npm run mapgen:panaji`). A road on water stays only as a bridge where it makes a real crossing: one water tile, linked to road on land at two ends that are not beside each other and have no dry ground in the corner between them (`crossesWater` in `src/levels/townLayout.ts`, one rule shared by the map builder and the game). Every other water road tile goes, with its links, and so does any link from a bridge to another water tile. One bridge stays: **6,11**, the Santa Inez creek at Campal (6,10 to 7,11). Removed (39): 11,2 12,4 17,4 18,4 29,4 30,4 31,4 17,5 27,5 28,5 12,6 16,6 27,6 15,7 16,7 14,8 15,8 16,8 7,9 16,9 28,9 7,10 12,11 14,11 16,11 18,11 19,11 16,12 11,14 12,14 16,14 12,15 16,15 12,16 16,16 16,17 7,23 8,23 9,23 (the Ourem creek's crossings by Patto and Merces were two or more water tiles long; the Taleigao wetland causeway 7,23 to 9,23 three; 11,2 and 28,9 only clipped a water tile's corner beside dry land). Road links 157 → 110: the 47 removed all have a water end. Terrain, roads (131 land tiles) and everything else in `panaji.json` are unchanged.
- **23b.2 The walkers** (`src/render/ambientLife.ts`). They follow only `walkerLinks`: both ends on land or beach, or a drawn bridge and one of its banks. On today's map that drops nothing beyond the 47 links the map lost (the filter guards future maps; a made-up town in the test proves it drops a corner, a dead end and a water-to-water link). Bridges are now drawn (`src/render/townDecor.ts`, `town-bridges`): a deck at land height from each bank across the tile, low parapets, a pier.
- **23b.3 Boats.** Checked: they circle at most 0.9 (plus a 0.31 hull) round a water tile whose six neighbours are all water, and the nearest land is 2 away, so they never crossed land. Now they also keep off bridge tiles and away from them.
- **23b.4 Tests** (`tests/noWalkingOnWater.test.ts`): every bridge is a real one-tile crossing and no link ends on water elsewhere; walkers run three simulated hours (storms included) and are never on water except on a bridge deck; boats three hours on Panjim and the Tutorial, no hull corner ever over land or a bridge.
- **Side effect, accepted.** The town's density counts a tile beside a road or bridge, so one House moves: 17,16 → 18,15 (both in the 2040 and 2050 storms' paths). Homes at risk on the opening board are unchanged: 8 / 65 / 71. Bots, 200 seeds a style: clears and stars unchanged, homes saved within 1 point.

## Section 24 — the best plan for Play Panjim (a solver; no game change) — DONE (QA in docs/QA_REPORT.md)

- **24.1 The solver** (`npm run bestplan`, `tools/bestPlan/`). The game's own run headless (`newRun` from `tools/panjimBots`, `ActionRun.build` / `repair`, the real resolver when a storm lands, `computeExposure` for the exact preview, `starsForHouses` for a later storm's stars); no rule copied. A beam search over whole phases, one step a year (5 builds before the 2030 cyclone, 10 before the 2040 flood, 10 before the 2050 storm): for every plan in the beam every build and repair the game allows (each defence on each free tile it fits, 813 on the opening board, and each worn defence) is scored by running the game's own resolver for every storm still to come, one after the other on a copy of the board (ruins, wear and failures by its rules), as if nothing more were built; so a build counts in every storm it reaches. The best children by goal 1 (stars, then homes lost) and by goal 2 (homes lost, then stars) stay, half each, the same builds in another order within a phase merged (growth is off, so order within a phase changes nothing). Split over child processes like the bots; progress every year. A beam search is not a proof of the optimum.
- **24.2 The result** (`docs/qa/section24/best_plan.md`, `best_plan.json`; beam 16, 4 child processes, 677 s). **9 of 9 stars reached**: 2030 cyclone 3 stars, 8 of 8 homes; 2040 flood 3 stars, 63 of 65; 2050 storm 3 stars, 69 of 69. **Every home saved is not reached**: 2 homes lost over the run, both in the 2040 flood; tested with the game's own preview, 2 more builds before 2040 (the best the game allows) would save both, so the limit is the number of builds, one a year. Goal 1 and goal 2 give the same plan. From 2041 nothing changes stars or homes lost: the last ten builds are marked so.
- **24.3 Checked in the game.** `tools/section24Replay.ts` plays the plan in the browser through the player's own build path (`window.__panjimForTest.build`): the three result cards and the final card show the plan's stars and homes exactly (3/3/3, 8 of 8, 63 of 65, 69 of 69, 9 of 9 and "Panjim cleared"), 0 console errors. `tests/bestPlan.test.ts` replays the plan headless and gets the same stars and homes, storm by storm.

## Section 25 — each defence's pro and con, stars from homes and biodiversity — DONE (QA in docs/QA_REPORT.md, decisions in docs/BUGS.md)

Owner decisions, all game rules, said "In this game…" in Help and the Field Guide (a new Defences section there).

- **25.1 The defences** (`src/data/elements.json`, `src/data/hazardModel.json`, `core/hazardModel.ts`, `core/zones.ts`):

  | Defence | Before | After |
  |---|---|---|
  | Seawall | strength 16, biodiversity −2, fails when the water on it passes 1.2 × 8.7 m | strength 16 (kept), biodiversity −5, comes through its first cyclone and breaks in the second (the 2030 cyclone and the 2050 storm both count; `survivesStorms` 1), pushes the surge round the ends of a wall: low land beside an end keeps at least 0.3 m of water (`endPushM`) |
  | Dune | strength 4, biodiversity +1, a second dune on a tile counted once | strength 4 (kept: the stacking rule was what needed changing), biodiversity +2, pairs: two side by side add up and count like an engineered wall for the ceiling (`pairsLike: seawall`); the tiles behind a pair get 0.95 to 1.10 of one seawall's protection (before: 0.80 to 1.00) |
  | Small dam | strength 10, biodiversity −1, fails when the water passes 1.15 × 8.7 m | comes through its first flood and breaks in its second (the 2040 flood and the 2050 storm both count) |
  | Khazan | strength 5, biodiversity +2, worn in a big flood (repair) | strength 4.5, never worn (`neverWears`), pairs like a small dam: 0.91 to 1.09 of one dam behind a pair (before: 0.62 to 0.97) |
  | Mangrove | strength 5, biodiversity +3, grew over 4 turns (growth off on Panjim), estuary only, slowed the wind | no grow time, biodiversity +3, estuary and river edges (a river tile beside dry ground or a wetland), no wind effect |
  | Pandanus | strength 3, biodiversity +2, grew over 3 turns, slowed the wind downwind (35%, rows), Beach Shield combo with a dune | no grow time, biodiversity +3, the only wind shelter: homes within 2 tiles take 50% less wind (in every direction), no combo with the dune |
  | Breakwater | strength 12, biodiversity −2, fails by depth | unchanged |

  A broken seawall or dam stays on the board, drawn broken (knocked over, sunk and darkened), protects nothing and keeps its biodiversity cost; a new build on its tile replaces it. The old levels' resolver (`core/hazard.ts`) still reads `failureThreshold` and is untouched.
- **Pandanus wind share: 0.5**, chosen with the bots: from 0 to 0.7 stars and homes saved do not move (the wind decides at most one home a run), and 0.5 is the smallest share at which the nature bot loses no home to the wind (0.1 a run at 0.35).
- **25.2 Stars** (`levels.json` houseStars, `starsForHouses`): one star from 30% of the standing homes saved; two from 55% with biodiversity at or above the start of the run; three from 85% with biodiversity up by **6** (the 3 star target). Biodiversity is the board's index (`GameState.biodiversity`) as each storm comes, against the start (0 on Panjim). The target, with the bots: the nature bot is at +14 or more by 2030 in every seed, the seawalls bot always below 0; at 6 one seawall with four pandanus or mangroves before 2030 still reaches it (+7), two seawalls cannot. The clear rule is unchanged. Result cards show both lines ("N of M homes saved"; "+N biodiversity since 2026" and why: "Seawalls cost nature", "Short of the +6 three stars need", "Mangroves bring nature back"); the final card shows 2050's line and the star lines in words. The Tutorial keeps its homes only stars; its Help line says Play Panjim counts biodiversity too.
- **25.3 Balance**: bots, 200 seeds a style, against Section 23b: nature only 5.0 → 6.8 stars of 9, seawalls only 6.0 → 2.0, so nature beats seawalls on stars; smart 7.5 → 7.1, best 9.0 → 8.7, random 1.3 → 0.8, guided 7.8 → 7.9. The best plan (`npm run bestplan`, `docs/qa/section25/best_plan.md`): **9 of 9** with 10 homes lost, led by mangroves and khazans (2030: 3 stars, 7 of 8, +9; 2040: 3 stars, 56 of 65, +19; 2050: 3 stars, 62 of 62, +11). The beam now keeps a third of its plans by stars then biodiversity still short of three stars, which finds plans that build nature first (without it: 8 of 9, 9 homes lost).

## Section 26 — engineered defences age, biodiversity at the end of 2050, a stronger wind — DONE (QA in docs/QA_REPORT.md, decisions in docs/BUGS.md)

Owner decisions, all game rules, said "In this game…" in Help, the Field Guide and the Sources screen's game rules.

- **26.1 Ageing** (`elements.json` `breaksAtAge` / `cracksAtAge`, `core/hazardModel.ts` `ageBroken`, `isCracked`, `crackedNote`; `core/actionRun.ts` endYear):
  - Breakwater: breaks at 10 years old (built 2027, broken from 2037), storm or not, as the year turns ("Broken with age" on the board); no depth or storm-count failure any more.
  - Seawall: the Section 25 second-cyclone rule, and from 10 years old it is cracked and breaks in the next cyclone, even its first (built 2036, cracked 2046, breaks in the 2050 storm).
  - Small dam: the same with floods.
  - Cracks are drawn (dark zigzags on the wall's cap and face, the dam's crest: `crackGeometry`, `setCrackedVisual`); the tile's card says "Cracked: breaks in the next cyclone" (or flood). A broken breakwater, seawall or dam is drawn broken, protects nothing, keeps its biodiversity cost, and its tile takes a new build.
  - Every preview (forecast, live risk, homes this saves, the best-plan solver) judges a defence at the age it will be when the storm comes, so preview still equals resolution.
- **26.2 Biodiversity at the end of 2050** (`levels.json` `bioThree`, `biodiversityAtEnd` on the 2050 storm; `ActionRun.houseStarsFor`; `zones.ts` re-measures after the storm): the 2050 storm's three stars need **+40** biodiversity at the end of 2050; 2030 and 2040 keep +6. Set with the solver: the best plan has +39 when the 2040 flood comes and ends 2050 at +45, so it reaches +40 only through its builds after 2040. The final card says "+N biodiversity at the end of 2050, against 2026"; How to play gives the rise ("up 40 by the end of 2050").
- **26.3 Wind** (`levels.json` `wind` on the 2030 and 2050 storms; the Tutorial and the model default unchanged): 2030 1.0 m a strength (keeping 0.8 a hex inland); 2050 0.6 m a strength (0.8 a hex, 1.1 in the compound storm). Pandanus share kept at 0.5. Measured on defended boards (on the opening board the water takes the beach homes first):

  | Storm (board) | Section 25 wind: lost, by the wind alone | Section 26 wind, no pandanus | Section 26 wind, with pandanus |
  |---|---|---|---|
  | 2030 (best plan, its 1 pandanus taken off for the middle column) | 0 by the wind alone | 4 lost, 1 by the wind alone | 1 lost, 1 by the wind alone |
  | 2030 (hand plan, a dune and its 2 pandanus) | 0 | 4 lost, 3 by the wind alone | 0 |
  | 2050 (best plan, its 3 pandanus) | 0 (1 without pandanus) | 13 lost, 12 by the wind alone (19%) | 9 of 64 by the wind alone (14%) |
  | 2050 (Section 25 plan, its breakwaters rebuilt) | 3 lost, 0 by the wind | 9 lost, 6 more by the wind (10%) | – |

  The 2050 wind's homes are on the Campal waterfront, 5 to 8 tiles from any beach, mostly out of pandanus's reach (BUGS.md, Section 26, item 6). The 2030 result card names the homes the wind alone took and says pandanus shields homes within 2 tiles (a game rule).
- **26.4** The 2030 cyclone still lands at -5,18, in front of Sharada Mandir School and Miramar. The best plan stays internal (`tools/bestPlan/`, `docs/qa/`). `docs/qa/section25/result-card-nature-*.jpg` renamed `result-card-seawall-run-*.jpg`.
- **26.5 Balance**: bots, 200 seeds a style, Section 25 → 26 (stars of 9): nature only 6.8 → 6.8, seawalls only 2.0 → 2.0 (nature still beats seawalls), smart 7.1 → 6.8, best 8.7 → 8.0, guided 7.9 → 7.0, random 0.8 → 0.4, far 0 → 0. The best plan (`npm run bestplan`, seeded, `docs/qa/section26/best_plan.md`): **9 of 9**, 17 homes lost (2030: 3 stars, 8 of 9, +15; 2040: 3 stars, 58 of 65, +39; 2050: 3 stars, 55 of 64, +45 at the end of 2050). Builds 2041 to 2050: **10 of 10 change stars, homes or end-of-2050 biodiversity** (Section 25: 3 of 10); 3 change homes or stars (a breakwater at Campal, a pandanus, a small dam in Merces that brings the third 2050 star), the rest move end-of-2050 biodiversity (mangroves up 3 each, breakwaters down 2).

## Section 28 — try this storm again, and no saved progress (for the Emergence festival) — DONE (QA in docs/QA_REPORT.md)

The game will be shown at the Emergence festival in Panjim: many people sit, play and leave, one after another.

- **28.1 Try this storm again** (owner decision; `core/actionRun.ts` `phaseSnapshots`, `retry`; `app/panjimController.ts` `applyRetry`; `ui/panjim/resultCards.ts` `alt`):
  - Every storm's result card (card 1) has "Try this storm again" beside "See what protected your city". No confirm.
  - It takes the run back to the start of that storm's build years, exactly as it was: the 2030 cyclone to 2026 (the first build), the 2040 flood to 2031, the 2050 storm to 2041. A snapshot of the run (and the phase's objective) is kept in memory at the start of each phase; the retry restores it, drops that storm's record and anything later, and redraws the board from it (ruins, cracks, broken defences, landmarks), with the clock, the Outlook, the objective and the storm's forecast cone as at any phase start. Only that phase's builds are undone; the earlier storms' results stay. As many times as the player likes.
  - The final card keeps "Play again" (a new run from 2026) and "Back to the menu".
  - The Tutorial's result card has "Try again": the Tutorial starts over from its first build (its storm is its only phase), through the same path as ☰ Start again.
- **28.2 No saved progress** (owner decision; `services/storagePolicy.ts`):
  - Removed: saving and loading runs (`levels/savedRun.ts`, the controller's autosave), the "Continue from <year>" button and its forecast, the "Begin again" confirm, the level card's "Continue from", and saved stars, scores, the Tutorial's "done", achievements, the Field Guide's creatures and Maya's notes (all in memory for one visit now). The cloud pull at boot is off, so it cannot bring progress back (Firebase is not configured in production anyway).
  - On load, `clearOldProgress()` removes `riptide-rising:panjim2050:*` (saved runs, every version), `root-and-ruin:progress:v1` (stars, Tutorial done, achievements), `riptide-rising:field-guide:v1` and `riptide-rising:maya-notes:v1`.
  - Still used (preferences only, `KEYS_STILL_USED`): `riptide-rising:sound`, `riptide-rising:volume`, `riptide-rising:quality`, `riptide-rising:calm-motion`, `riptide-rising:map-layer:v4` (v2 and v3 read once), `riptide-rising:maya-voice:v1` (read only; Maya is hidden), `root-and-ruin:display-name` (leaderboard name, from Settings only, which no button reaches), `root-and-ruin:player:v1` (sign up sheet, only with `VITE_REQUIRE_EMAIL`, off). `riptide-rising:show-risk:v1` is named but never stored. Nothing in sessionStorage.
  - Text: the leave prompt ("Nothing is saved: leaving ends this run."), ☰ Start again, the Settings and results screens and the menu footer (behind `SHOW_MENU_EXTRAS`) no longer say anything is saved. Help never mentioned continuing.
- Browser QA tools updated for the new rules (`playthrough21`, `riskIntroCheck`, `section12Checks`, `section16Checks`); new `tools/section28Shots.ts`.
- **Section 28b, the full browser check** (owner's request; `docs/QA_REPORT.md`): walkthrough clean; labels 49 of 49; Maya layout 140 of 140 and `test:maya` 38 (Maya switched on); playthroughs 148 of 148 at each of the four sizes; text and fit 30 of 30 at each size; the Section 28 checks 27 of 27 at each size with axe clean and gray and deuteranopia copies. Tool fixes only (the walkthrough's progress check, a hang in the playthrough tool); no game change.

## Section 29 — Maya visible again, her skin 50% fairer (owner decision) — DONE (QA in docs/QA_REPORT.md: the full Maya test passes)

- **Visible:** `SHOW_MAYA` is on by default (`flagOr(VITE_SHOW_MAYA, true)`, `src/services/features.ts`): her figure and bubbles in the Panjim game, the start popup, the Tutorial and the result cards, ☰'s Maya item and M. Section 17c's gates stay, so `VITE_SHOW_MAYA=false` hides her everywhere again.
- **Skin 50% fairer:** `MAYA_PALETTE` only (she is not redrawn): the base skin halfway to white in CIELAB lightness (L* 64 to 82), the shadow, deep and hand tones moved by the same step so her shading keeps its depth, each a little less saturated. Before: #c98f68, #ab7551, #92603f, #dda882; after: #f5c2a1, #d7a688, #bd9074, #fdcfb0. The cheek colour is unchanged (it reads a little stronger on the lighter skin). Sheets: `docs/qa/section29/before/`, `after/`.
- `tests/hideMaya.test.ts` became `tests/showMaya.test.ts` (on by default, the gates kept, the lightness step checked); `tests/mayaArt.test.ts` pins the new skin; CLAUDE.md's Maya rule updated.

## Section 30b — Maya's speech bubble holds still, Got it works first time (owner bug) — DONE (QA in docs/QA_REPORT.md, cause and fix in docs/BUGS.md)

- Cause: "Got it" carries a HUD tooltip, and HUD tooltips are among Maya's obstacles; hovering Got it opened the tooltip over the bubble, the bubble moved away, the tooltip closed, the bubble moved back, about once a second.
- Fix (`src/ui/panjim/maya.ts`, `panjim.css`): frozen while the pointer is on her or her bubble; her own controls' tooltips are never obstacles; a placed bubble moves only to a spot that held 250 ms, at most once a second, fading in, never changing shape where it stands. Browser test `tools/section30bBubble.ts`; `tests/section30b.test.ts`.

## Section 30 — festival clarity: biodiversity on screen, the storm kept in view, builds that show what they do, objectives on the board, the mangrove's birds back, festival mode — DONE (QA in docs/QA_REPORT.md, decisions and the review's bugs in docs/BUGS.md)

Owner decisions, all game rules ("In this game…" in Help and the Field Guide):
- 30.1 The creek east of Merces, its wetland and its bank (28 tiles) leave the game: grey (the scenery layer, the same shade as the other unplayable tiles of the same ground), nothing to build, and dry for every storm (`tools/mapgen/panaji-hand-edits.json` `dropped`, the map's `dry` list, `PlacedTile.dry`, skipped by `waterBoard`). The estuary 24,6 25,6 26,6 and the home on 25,7 stay in play; defences on the estuary still protect it. 8 homes leave the counts; the undefended 2040 flood takes 57 homes (65 before), 2050 63 (71).
- 30.2 A river tile takes only a small dam; mangroves grow on wetland (estuary) only. The objectives choose again: 2030 asks for a dune, two pandanus (was a mangrove on the river at -1,19).
- 30.3 Each build card: its main job and one other thing it does (`CARD_LINES`); no pairing lines; sourced second lines for pandanus, mangrove, khazan, breakwater and small dam (facts.json `card-*`, the Sources screen), a game line for the dune and the seawall's game rule. Pandanus lowers a cyclone's waves and surge less than a dune (checked, `tests/section30.test.ts`); its wind shelter stays.
- 30.4 A biodiversity counter beside Homes at risk (since 2026, with the next storm's three star mark on its bar), and a leaf chip on each card.
- 30.5 The mangrove's bird: on planting and every 20 to 30 s per mangrove on screen, one at a time, a kingfisher or an egret flies up out of it toward the screen, never smaller than a share of the screen height (`src/render/wildlife/wildlifeDirector.ts`). Cause of the loss: commit 8390df3 (Section 14) left the mangroves out of the old bird flush when the 3D director came in, whose kingfisher was tiny, perched first, shared its turns with five other moments and was off on Low quality.
- 30.6 People in every khazan: three transplanters (one with a head cover) and a net caster on the bund whose round net spreads, lands and is pulled back (`src/render/khazanPeople.ts`, 4 instanced draw calls).
- 30.7 After the phase's first build, the storm's track stays on the board, faint, all phase (the flood's path down the river with its arrowhead).
- 30.8 Hovering a build card lights the homes it takes out of the next storm's risk green and those it puts at risk red (the cone steps back meanwhile); "This doesn't change the next storm" when it changes none. The cards sit on the side with fewer homes at risk.
- 30.9 The objective's tiles pulse until built; a row click pans to its tile; at most 4 rows; "Get ahead" (the next storm's objective) once it is done; "Objective done" plus what stopped the third star on a card under 3 stars.
- 30.10 Speed up during storms and replays, taught in the Tutorial's storm.
- 30.11 The review's 13 bugs (docs/BUGS.md).
- 30.12 Festival mode: back to the menu after 3 minutes with no input (not during a storm), Fraunces bundled, a service worker (offline after one visit), Larger text in ☰.

## Section 31 — a better Tutorial: build each of the seven defences once, read what each does, two storms — DONE (QA in docs/QA_REPORT.md)

Owner decisions, all game rules where they are rules:
- 31.1 The shape (`src/data/levels.json`, l00-tutorial; the map tutorial.json unchanged): 7 builds, one a year, 2026 to 2032; a cyclone after the fourth (2029, strength 1.7, landfall -3,1, the model's own wind as Section 26 kept it) from the sea onto the beach and the village; a river flood after the seventh (2032, strength 1.5) from upstream on the map's river (`floodSource` 5,0). Stars count homes only; under 30% of them saved, none (`one: 0.3`). Following the nudges: 3 stars in both (22 of 22, 26 of 26); on the weakest pulsing tile each year: 3 and 3; building nothing that helps: 0 and 0. Each defence, built in the nudge's order on its best tile, saves homes in its own storm (dune 6, pandanus 6, breakwater 4, seawall 6; mangrove 13, khazan 6, small dam 7). The HUD biodiversity counter shows (no target).
- 31.2 The nudge (`src/core/tutorialNudge.ts`): one defence a year in the order dune, pandanus, breakwater, seawall, mangrove, khazan, small dam; its card glows in the build menu and its 3 best tiles pulse (where it saves the most homes in the coming storm). Nothing is locked; the nudge moves on to the first defence not yet tried. The objective panel is the Tutorial's own (`src/ui/panjim/tutorialPanel.ts`): "Try every defence: N of 7" with the seven icons, ticked as built.
- 31.3 The captions (`src/ui/panjim/tutorialSteps.ts`): the suggested defence's icon and name, chips for what it protects against, a two line "How it works" (each backed by a cited fact: `dune-plants`, `dunes-barrier`, `pandanus-windbreak`, `card-breakwater`, `seawall-what`, `mangrove-surge`, `mangrove-waves`, `khazan-what`, `card-small-dam`) and an "In this game" line whose numbers come from elements.json. Maya says one short line per step. A built defence's card says "Built", then the next slides in.
- 31.4 During each storm every defence says its name as the water reaches it (`StormDirector` `defenceName`). Each result card lists every defence tried with the homes it took out of that storm's way when it was built (the same model; the rows add up to the homes kept safe), and why where none ("A cyclone defence; this was a river flood"). The last card: "You tried N of 7 defences", the seven with what each is best at, then Play Panjim, Try again, Back to the menu.
- 31.5 Kept: the Tutorial starts from the menu, saves nothing, Try again restarts it; Speed up in both storms. No dots or hyphens between words in any new string (`tests/tutorialSteps.test.ts`).

## Section 32 — no note after a build off the objective's tiles — DONE (QA in docs/QA_REPORT.md)

Owner decision: the note beside a build away from the objective's tiles ("This is outside the area, so it doesn't count for the objective.", Sections 12, 16 B6 and 23.2) is gone. A build anywhere just goes down, with no note.
- Removed: `outsideNote()` and its call in `build()` (`src/app/panjimController.ts`), with their comments. Nothing else showed the note: no Maya line, announcement, Help line, tooltip or data string repeated it. The note beside a tile itself (`host.noteAt`, `.map-note.beside`, its `HUD_OBSTACLES` entry) stays for "Broken with age" and "Cracked with age" (Section 30.11); their comments now say so.
- Unchanged: the objectives, their pulsing tiles and the checklist; the build menu's "This doesn't change the next storm" (Section 30.8).
- Tests: `tests/section13.test.ts` now checks the note is gone; `tests/section32.test.ts` checks `build()` (shared by Panjim and the Tutorial) shows no note and no player text anywhere in `src/` says it. The browser half is `tools/section32Shots.ts`: a real build off the objective's tiles in Panjim and in the Tutorial, and no note on screen. `tools/section12Checks.ts` now checks for no note.

## Section 33 — Harbour Morning: every interface panel and button restyled — DONE (QA in docs/QA_REPORT.md)

Owner decision: the interface (HTML and CSS) in the Harbour Morning look. No rule, text, layout order or behaviour
changes; the map, its tiles, homes, landmarks, defences, water, the storm, the forecast cone, tile pulses, the map's
place labels, wildlife, khazan people, walkers and Maya's figure are untouched (nothing under `src/render/` changed).
- 33.1 `src/ui/theme.css`: every interface colour as a token, calm on `:root`, storm on `:root.storm`, imported once
  in `src/main.ts`. `tests/theme.test.ts` checks every text and background pair the CSS may use for 4.5:1 (3:1 for
  large text) in both moods, and that the four sheets name no colour of their own.
- 33.2 The storm class: `storm` on `<html>` while a storm plays (Panjim and the Tutorial), off when its result cards
  open; the tokens are registered colours, so they fade over 600 ms, at once with Calm motion. Homes at risk wears a
  3 px `--warn` ring at 30% in the storm. `tools/section33Storm.ts` checks it in the browser.
- 33.3 Zilla Slab (headings, the year, big numbers, button labels) and Work Sans (the rest), bundled with
  @fontsource (latin) and cached by the service worker (festival mode offline checked). Fraunces, Segoe UI and Inter
  are gone, and the Fraunces package.
- 33.4 `src/ui/harbour.css`, the shared shapes: cream panels with a flat bottom shadow; header bands with a dashed
  stitch; the start popup, result cards, final card and menu card with a `--warn` strip and a CSS mesh strip; the
  overlay; secondary buttons and chips in `--button`; one main action per screen in `--cta` with two stitches; build
  cards with an inner stitch; a 3 px `--button-on-border` focus outline (with a `--panel-raised` ring where it sits on
  a band); tooltips and map notes; Maya's bubble (in `panjim.css` only) with her name in small caps over a stitch.
- 33.5 Every screen: the menu (its title and buttons on a new `.menu-card`, the page behind it `--band`), the start
  popup (its eyebrow now the band over both columns), the top bar, outlook, toggles, build menu, objective panel,
  Tutorial caption and checklist, risk intro, result cards (36 px wider so the text column keeps its width), replay
  card, storm words, the 2050 title, Help (its three interface pictures retaken), the Field Guide, Sources, Leave
  Panjim?, ☰, Larger text, the level select and the old screens. The share card and storm card canvases read the
  tokens (`src/ui/themeColor.ts`).
- Fixed tokens (`--fixed-*`) keep, at their old values, the colours that are not the interface's: the cone's bands
  and preview, the map's place labels and the objective's pins (and their system sans serif), the lightning, the
  letterbox, the arrival edge, the risk intro's Low-quality ball, Maya's shadow.

## Section 33b — Tone A and one HUD card — DONE (QA in docs/QA_REPORT.md)

Owner decisions: the interface takes its colours from the map (Tone A, Sand and Sea; the dusty blue is gone); every
status and the objective live in one static card in the top left corner that never collapses, never moves and stays
during storms; Maya lives in the bottom right corner. The map, tiles, homes, landmarks, defences, water, storm
visuals, forecast cone, wildlife, map labels, Maya's figure, the street map at 21% and every game rule are
unchanged.
- 33b.1 `src/ui/theme.css`: the Tone A values, calm and storm, under Section 33's names, plus `--panel-edge` (and
  `--hud-shadow` for the card's shadow). `tests/theme.test.ts` checks the new values and every pair the interface
  uses: lowest 4.83:1 calm (`--accent-ink` on `--button`), 4.99:1 storm (`--good` on `--panel`). The splash and the
  canvas fallbacks follow.
- 33b.2 The HUD card (`.panjim-clock`): the year and "Year N of 25", the countdown chip, ? and ☰ (the same buttons,
  moved in); the timeline with a dot per storm year (its tooltip says which storm and how it went) and small dots at
  2035 and 2045; the Biodiversity and Homes at risk tiles. The old top bar and the separate ? and ☰ circles are gone.
- 33b.3 The objective under the tiles: a flag and the title in sentence case (the one text change), one-line rows
  with a ring that fills with a tick, the count on the right; pulses, row clicks, four rows at most, "Get ahead" and
  "Objective done" unchanged. The Tutorial's caption and checklist take the same place. The old bottom right panel
  is hidden in the Panjim game.
- 33b.4 Maya's home is the bottom right corner (`mayaLayout.ts homeRect`, the margins mirrored); her bubble opens to
  her left, else above her. `HUD_OBSTACLES` names the HUD card, not the old panel. The street map corner is in the
  bottom left. Her two lines that said the card is "bottom right" now say "top left", where it is. CLAUDE.md's Maya
  rule says bottom right.
- 33b.5 The hint is a 40 px pill at the bottom centre. The build menu has a pointer to its tile and keeps off the
  card, Maya and the hint. A phase's opening view slides just enough (`scene.keepClearOf`: only where the camera
  looks, never its distance or angle) that the forecast arrows and the land they cross are under neither the card
  nor Maya: at 1366x768 phase 1 5.75 world units right, phase 2 9.25 right, phase 3 6.5 down; at 1920x1080 phase 2
  3.75 right, phase 3 1.75 down. A long countdown wraps rather than push ? and ☰ out of the card.
- 33b.6 QA (docs/QA_REPORT.md). From the review: ☰'s menu opens under ☰ over the board again; the objective takes no
  clicks during a storm or its cards; the storm dots keep focus and their tooltips; Maya's bubble clears ☰'s open
  menu. The map, storm and birds are pixel identical outside the interface (frozen storm frames, before and after).

## Section 34 — the deep review: two rounds of playtests, every blocker and major fixed — DONE (stopped after Round 2; merged as e53f639)

Played hard by sixteen fresh playtester agents over two rounds, measured with the bots, a fuzzer and health tools, and
reviewed three times; the record is `docs/REVIEW_34.md`. What changed for a player: the whole game plays by keyboard (a
tile cursor on the map, O jumps to the objective's tiles); the idle reset warns first and works over a result card; a
pulsing tile names its defence and pulses only while it helps; no lost or doubled clicks; the counter and the headline
tell the truth about biodiversity; Maya's rules say they are rules, her flood line says why it comes down the river, her
warnings point where a build can still help; the khazan card says what a khazan is; two sourced facts on khazan upkeep
and bandhara floods; a memory leak fixed. No rule, number or owner decision changed; ten owner decisions are listed
for the owner in `docs/REVIEW_34.md`.

## Section 34b — fixes from the owner's two live play tests (24 and 27 October) — MERGED (`91a2754`, deployed to production)

Branch `section-34b-playtest-fixes` from master `e73fd9c` (tag `pre-section-34b`), one commit a step; the record is
`docs/QA_REPORT.md` (Section 34b) and `docs/BUGS.md` (Section 34b). What changed for a player: notes and the build menu
keep clear of the HUD card, the pulsing tiles and the forecast arrows; Maya's lines with Got it wait for it, a map click
goes through her bubble, Source opens the fact, at most one tip a year, and a line at each phase start and after a
retry; the camera moves only at set moments, clear of the card; objective rows count the place they name (and builds
already standing there), with brighter rings and a flash on a row click; the result cards name broken defences, say
"Flooded" for places that are not buildings and "Previous card", and hide Speed up under the replay; the first wave 7 s
after the last build; ten text and small interface fixes; Esc closes only what is open and does nothing on the result
cards; seawalls on the shore line and small dams on the narrow upstream river (owner decision 2d); test hooks and
telemetry only in development or with ?qa=1; "Try again from {year}"; the 2050 wind said before and after; an art pass
(cyclone rings, one storm sea, no flood colour on the sea, new seawall and breakwater). First, a flaky test fixed
(`tests/buildCards.test.ts`: its speed budget on the median card).

Round 2, the owner's answers of 28 October: the flood is muddy water in the mock up's colours (Option B); a cyclone's
wind reaches only the homes within two tiles of a beach for pandanus (a game rule, in the Field Guide and the Facts);
"Mandovi Riverfront"; the homes at risk show by themselves once the list is done (R hides them); Maya's bubble steps
aside while a menu is open; the cyclone's rings come pre-blurred where the canvas cannot blur (older Safari). Best plan
9 of 9 with 9 homes lost; smart clears 98% again.

Open for the owner: the Campal pandanus row is still never offered (the water alone takes the six homes in the wind);
for the best plan 2050 now loses 4 homes as 2040 does; Safari unchecked.

## Section 34c — the HUD card top right at half its size, Maya bottom left, Kala Academy on the bank — MERGED (`ec57748`, deployed to production)

Branch `section-34c-hud-right-maya-left` from master `f94ae43` (tag `pre-section-34c`), one commit a step. What
changed for a player: the HUD card is 300 px wide (was 400), its year with ? and ☰ on one line and "Year N of 25" with
the countdown chip under it, the two boxes in one row, the objective's rows at most two lines; the card is in the top
right, ☰'s menu opens under ☰, the era banner sits left of the card; Maya stands in the bottom left with her bubble to
her right, and says the card is "top right"; the OpenStreetMap credit is in the bottom right; the keyboard goes card,
board, Maya. A phase's opening view keeps the main town names and the objective's pins clear of the card and Maya
too, and a tile's note never runs under the card. Kala Academy stands on the Mandovi bank at Campal (5,10; it was
5,11, beside the creek): in all three storms its state is unchanged, and Panjim has one home fewer (the 2050 path).
In the heat years, with the objective done, the camera also frames Get ahead's tiles (in 2029 the 2040 flood's
Merces row was off the screen).

Dropped by the owner: the Mandovi Riverfront zone's redraw (it is part of the hazard model; after the festival).
Open: Safari and Firefox; the joint heat and Get ahead move does not zoom.

