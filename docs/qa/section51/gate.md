# Section 51.3: the gate

Branch `section-51-hotfix` at `6252e28e` (51.2). Vercel preview `dpl_8a1c3hkTsfMqqRR99x1kxeN6GrEr`, READY:
https://climate-game-git-section-51-hotfix-ferdin-5189s-projects.vercel.app/

## Command line

- `npx tsc --noEmit`: clean. `npm run build`: clean. `npm run build:api`: clean (api/_lib/server.mjs, 404 KB).
- `npm run test`: 129 files, 1114 passed, 6 skipped, 0 failed (the best plan test included).
- Bots over 20 seeds: `bots51.md` (against `../section50/bots50.md`; see `north_bank.md`). Median stars unchanged for
  every strategy; the far player saves no home.

## On the preview (Chromium with SwiftShader, the only browser here; no real GPU)

`tools/section50/previewGate.ts`, by real clicks, at 1366x768 and 1920x1080: the main screen shows only Play Panjim;
Play Panjim to a fresh board in 2026; the guided start by its own clicks; two builds by click (mangrove 16,17, khazan
8,18); the dredge by a click on the creek and on its card; the 2030 cyclone and its result cards; then ☰, Leave Panjim,
Leave and back in by Play Panjim three more times (four times in all). Every check passed at both sizes; zero console
errors. Screenshots: `preview/`.

## The way in (`tools/section51/wayIn.ts`, 3 rounds a size; `way_in_preview_1366.json`, `way_in_preview_1920.json`)

| | 1366x768 | 1920x1080 |
| --- | --- | --- |
| "Getting Panjim ready" painted after the click | 42, 52, 38 ms | 53, 40, 50 ms |
| `/api/board` sent after the click | 39, 44, 32 ms | 50, 31, 46 ms |
| Longest main thread task, click to playable board | 315, 199, 165 ms | 326, 186, 137 ms |
| Quality on the board | Low | Low |
| Board frame time on Low (mean, p95, worst) | 81, 83, 100 ms | 122, 133, 134 ms |

- The first round's longest task (315 and 326 ms) is over the 200 ms goal; the later rounds are under it. On
  SwiftShader a shader program's first draw is a slow CPU compile; the warm-up draws each mesh alone so that cost is
  split, but the largest single program still costs about 300 ms in software the first time. Whether a real GPU is
  under 200 ms here could not be measured: there is no GPU in this environment.
- The frame times are software rendering on the CPU (about 12 and 8 frames a second) and say nothing about a laptop's
  GPU. They show the board keeps drawing at Low without growing frames.
- One WebGL context at a time: a round makes one (the tool's count is cumulative: 2, 3, 4 with its own probe), and the
  page holds two canvases, the board's (webgl2) and the risk intro's particles (2d) (`tools/section51/canvases.ts`).

## Not run

- Chrome, Edge, Firefox or Safari on a real GPU, and the owner's Intel Iris Xe laptop: that is 51.4, the owner's check.
