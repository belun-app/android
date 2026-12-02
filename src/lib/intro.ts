// What follows the native splash. The launch story itself (the sack falls, leans on the staff
// and becomes the "b") is the splash icon, a native animated vector on Android 12 and later
// (android/app/src/main/res/drawable-v31/splash_mark.xml), so nothing heavy runs here while the
// WebView starts. This module only:
//   - tells MainActivity once Home is drawn, so the splash can go (shellReady(), at most 3 s);
//   - on a cold start that opens Home with motion allowed, fades Home's title and tagline in and
//     lets the first cards rise, from the moment the splash starts to fade out (styles.css,
//     "intro"; under 300 ms). A reload (the language switch), another screen at the start or
//     reduced motion show Home as it is.
import { shellReady } from "./shell";

/** Once per WebView session: a reload or a return from the background is not a launch. */
const FLAG = "belun.launched";
/** The intro's longest animation (the last card), and a margin, before its classes go. */
const INTRO_MS = 400;

function firstLaunch(): boolean {
  try {
    if (sessionStorage.getItem(FLAG)) return false;
    sessionStorage.setItem(FLAG, "1");
  } catch {
    // no storage: the intro may play again after a reload, which is harmless
  }
  return true;
}

/**
 * Runs `fn` once a frame is on screen: after two animation frames, or after 250 ms if frames do
 * not come.
 */
function afterPaint(fn: () => void): void {
  let done = false;
  const run = (): void => {
    if (done) return;
    done = true;
    fn();
  };
  requestAnimationFrame(() => requestAnimationFrame(run));
  setTimeout(run, 250);
}

/** Call once, right after the first screen is rendered (before the browser paints it). */
export function intro(onHome: boolean): void {
  const root = document.documentElement;
  const play = firstLaunch() && onHome && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Home's title and cards wait on their first frame (opacity 0) under the splash
  if (play) root.classList.add("intro", "intro-wait");
  const end = (): void => {
    root.classList.remove("intro-wait");
    window.setTimeout(() => root.classList.remove("intro"), INTRO_MS);
  };
  afterPaint(() => {
    void shellReady().then(() => {
      if (play) end();
    });
  });
}
