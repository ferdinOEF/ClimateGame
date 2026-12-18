# Section 49.1: the way into the game

## Machine

No real GPU was available. This session runs in a cloud container with no GPU, and the owner's computer could not be
attached (remote computer use is off for this account). Every number below is headless Chromium 1243 with SwiftShader
(software Vulkan through ANGLE), 4 CPU cores. SwiftShader has no `KHR_parallel_shader_compile`, so its program links
block the page, and it rasterises on the CPU, so a frame there costs 200 to 2,000 ms that a GPU does not pay.

## The cause (found in the profile, not confirmed on the owner's laptop)

`tools/section49/profileEntry.ts` profiles the click on Play Panjim to 3 s on the board. The heaviest piece of the
page's own work was `getProgramInfoLog`: three.js, with `renderer.debug.checkShaderErrors` on (its default), reads
each new shader program's log on its first use, and that read makes the page wait until the driver has finished
compiling the program. The first frame of a session drew about 61 programs that way (93 with the hidden meshes).
On Chrome for Windows, ANGLE turns every WebGL shader into HLSL and compiles it with Direct3D 11's compiler, which is
far slower than SwiftShader's, and on an Intel Iris Xe a program with soft shadows and the golden hour lights can take
a long time. Sixty of them in a row, all on the page's thread, is a frozen tab with nothing in the console. Chrome
keeps compiled programs in its GPU disk cache, which fits what the owner saw: the first way in froze, and a direct link
opened afterwards loaded at 46 fps. Auto quality made it worse on a slow machine: stepping from Medium to Low turned
shadows off, which marks every material for recompiling, and every program was compiled again inside one frame.

The main screen has no live board: its header is a still picture (`public/art/menu-header.jpg`), so there was never a
second WebGL board alive beside the game's. What could linger was the game's own context after going back to the main
screen: `renderer.dispose()` does not release a WebGL context, the browser does that only when the canvas is
collected.

## The fix

- `renderer.debug.checkShaderErrors` only in a development build (render/scene.ts).
- `prepare()` (render/scene.ts): every material in the scene is compiled before the board's first frame, one mesh at a
  time, handing the page back every 24 ms; then, where the browser compiles in parallel (Chrome on Direct3D 11 does),
  it waits for the driver without blocking. Frames are held meanwhile; the name card and How to play stay live above.
- "Getting Panjim ready" (ui/panjim/gettingReady.ts) shows over the board if the player reaches it before the compile
  is done (it fades in after 0.4 s, so a fast computer never sees it).
- Auto stepping to or from Low compiles the same way, with the board held still, never inside one frame.
- `renderer.forceContextLoss()` on dispose: the game's context goes back to the browser at once.
- `preserveDrawingBuffer` only with the QA hooks on (`?qa=1`): it costs a copy of the whole canvas every frame.
- The buildable overlay recomputes only when the board changes (`boardSignature`, core/buildableTiles.ts), not every
  400 ms.
- Auto's first look: over the first 2 s on the board, below 20 fps Auto goes straight to Low, and ☰ says "Auto chose
  Low: the board ran slowly at first on this computer."

## Five times in and out (`tools/section49/freezeTrace.ts`)

Main screen, Play Panjim, the name card's Play without a name, How to play's "Let's Play!", 4 s on the board, Back to
the main screen; five times. Software GL, so the frame numbers are not a GPU's.

| Size | Build | Longest task (ms), 5 rounds | Worst frame gap (ms) | Programs | Board mean / p95 (ms) |
| --- | --- | --- | --- | --- | --- |
| 1366x768 | Section 48 `ec3d96e` | 2014, 1959, 2024, 1718, 1868 | 2283 to 2817 | 61 to 63, on first draw | 237 to 251 / 317 to 367 |
| 1366x768 | Section 49.1 | 1777, 1818, 1910, 1911, 1983 | 1800 to 2017 | 93, before the first draw | 181 to 194 / 350 |
| 1920x1080 | Section 48 `ec3d96e` | 2131, 2016, 1981, 2010, 2001 | 2533 to 2967 | 62, on first draw | 328 to 340 / 583 to 617 |
| 1920x1080 | Section 49.1 | 1835, 1919, 1890, 1921, 1930 | 1900 to 1950 | 93, before the first draw | 257 to 266 / 617 to 917 |

What the longest task is here: the board's first drawn frame, about 1.8 s, nearly all SwiftShader rasterising the
board, its shadows and its textures on the CPU (the frame's own JavaScript and draw calls are 4 ms and 400 ms; the
frames after it take 3 to 16 ms of JavaScript and about 300 ms of software raster each). The click itself is now a
0.55 to 0.8 s task (building the board, of which the water surface's colour texture is the largest share); the compile
runs in slices of 24 ms to about 100 ms (one SwiftShader link). Board ready (telemetry `board_ready`) about 0.65 to
1.1 s after the click. Zero console errors apart from the preview server's `/api` 404 (no API there).

Not proven: the owner's steps (five times in and out on the preview in a real Chrome on a GPU, no stall over 1 s).
With `?fps=1` (Section 49.6) the owner can read the frame time on the stall laptop; the steps are in
docs/qa/section49/frame_times.md.
