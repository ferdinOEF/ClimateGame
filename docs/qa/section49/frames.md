# Section 49.7: frame times

**No real GPU was available.** This machine is a cloud container with no graphics card: Chromium draws with
SwiftShader, a software renderer on the CPU. The numbers below show the relative cost of each setting and moment,
not what a player sees. They cannot answer the goal (30 fps at medium on Iris Xe); that needs the owner's machine.

Measured with `tools/panjim48/shots.ts` and `tools/section49/frames.json`, from the main screen via Let's play,
on the local dev build of commit 295ea064 (49.6): the board for 4 s, then while dredging for 3 s, then a storm
(2030 cyclone, record time 10 s) for 4 s. Raw output: `frames_raw.txt`. Zero console errors in every run.

Frame time in ms, mean / p95.

| Size | Quality | Board | Dredging | Storm |
| --- | --- | --- | --- | --- |
| 1920x1080 | low | 190.5 / 216.7 | 195.6 / 216.7 | 242.2 / 283.3 |
| 1920x1080 | medium | 389.3 / 449.9 | 398.2 / 466.7 | 462.9 / 550.0 |
| 1920x1080 | high | 408.7 / 483.3 | 419.3 / 500.0 | 487.0 / 583.4 |
| 1366x768 | low | 123.2 / 133.5 | 123.0 / 133.4 | 146.9 / 166.7 |
| 1366x768 | medium | 276.8 / 333.3 | 269.0 / 316.7 | 299.6 / 366.6 |
| 1366x768 | high | 292.4 / 350.0 | 274.0 / 316.7 | 311.4 / 350.1 |

What it shows, on software rendering: medium costs about twice low (the shadow map and the full pixel ratio);
high adds little over medium; a storm costs 10 to 25% more than the board; dredging costs the same as the board.

## For the owner, on a real GPU (Iris Xe or other)

1. Open the preview with `?fps=1` at the end of the address (for example `…vercel.app/?fps=1`).
2. Play Panjim, then in ☰ press the Quality button until it reads Low, then Medium, then High (it starts on Auto).
3. For each: read the readout in the bottom right (mean and p95 over the last 2 s) on the board, while dredging
   St Inez creek, and while the 2030 cyclone plays. 30 fps is 33.3 ms; the goal is a mean at or under that at
   medium.
4. Do it at 1920x1080 and at 1366x768 (a browser window of that size is enough).
