// Section 33.3: Harbour Morning's two fonts, bundled (latin) so festival mode works offline (Section 30.12): Zilla Slab
// for headings, the year, big numbers and button labels; Work Sans for everything else.
import "@fontsource/zilla-slab/latin-600.css";
import "@fontsource/zilla-slab/latin-700.css";
import "@fontsource/work-sans/latin-400.css";
import "@fontsource/work-sans/latin-500.css";
import "@fontsource/work-sans/latin-600.css";
import "@fontsource/work-sans/latin-700.css";
// Section 33.1: Harbour Morning's colour tokens, before the sheets that use them.
import "@ui/theme.css";
import "@ui/hud.css";
import "@ui/screens/screens.css";
import "@ui/panjim/panjim.css";
// Section 33.4: Harbour Morning's shared shapes, after the sheets they restyle.
import "@ui/harbour.css";
// Section 40: the five colours on the static screens, after everything they restyle.
import "@ui/fiveColours.css";
import { AppShell } from "@app/appShell";
import { clearOldProgress } from "@services/storagePolicy";

/**
 * Application entry point.
 *
 * Deliberately tiny. This file used to BE the game — 1100 lines that built
 * a scene at import time and ran one endless sandbox run. That logic now
 * lives in `@app/gameSession`, parameterised by a level and disposable, and
 * `@app/appShell` decides which screen is showing and when a session
 * starts or stops.
 *
 * All this does is mount the shell and get out of the way.
 *
 * Stylesheets are imported here rather than linked from index.html so Vite
 * fingerprints and inlines them through the normal asset pipeline — a
 * `<link>` to a `/src/...` path works in dev and breaks in a production
 * build, which is exactly the class of bug that only shows up after deploy.
 */
const root = document.getElementById("app");

if (!root) {
  // Nothing sensible to recover to: the single mount point the whole app
  // hangs off is missing, which means index.html and this bundle disagree.
  throw new Error("Riptide Rising: #app mount point not found in index.html");
}

// Section 42: the Festa do Povo edition has its own code and its own route, #/festa (no button anywhere leads to it).
// Its code loads only on that route; every other address mounts Panjim exactly as before.
const isFesta = (hash: string): boolean => /^#\/festa(?:[/?]|$)/.test(hash);
if (isFesta(location.hash)) {
  void import("./festa/app").then((m) => m.startFesta(root));
} else {
  // Section 28.2: nothing about progress is saved; what an older version saved is cleared before anything reads it.
  clearOldProgress();
  new AppShell(root);
}
// Moving between Panjim and the Festa edition by address reloads the page, so the two never share one.
const startedFesta = isFesta(location.hash);
window.addEventListener("hashchange", () => {
  if (isFesta(location.hash) !== startedFesta) location.reload();
});

// The boot splash in index.html covers the gap between first paint and the
// bundle being ready. Removing it here — after the shell has rendered its
// first screen — means a slow connection shows the splash rather than a
// blank page, and it never lingers over a live menu.
document.getElementById("boot-splash")?.remove();

// Section 30.12 (festival mode): after one visit the game works offline (the service worker, vite.config.ts).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  });
}
