// What follows the native splash. The launch story itself (the sack falls, leans on the staff
// and becomes the "b") is the splash icon, a native animated vector on Android 12 and later
// (android/app/src/main/res/drawable-v31/splash_mark.xml), so nothing heavy runs here while the
// WebView starts. This module:
//   - tells MainActivity once Home is drawn, so the splash can go (shellReady(), at most 3 s);
//   - on a cold start that opens Home with motion allowed, takes over from the splash's "b" and
//     adds the name: a still copy of the "b" waits under the splash exactly where its icon ends
//     (MainActivity reports the icon's place when it starts to fade out), so the splash fades
//     out over the same picture; "Belun Tools" fades in and rises under it (RISE_MS), then the
//     "b" and the name fly into Home's bar, onto the mark and the title (FLY_MS), while Home's
//     first cards rise and the tagline fades in (styles.css, "intro"). Transform and opacity
//     only, played by the compositor (Web Animations, no SMIL). A tap skips it; a watchdog ends
//     it whatever happens. A reload (the language switch), another screen at the start or
//     reduced motion show Home as it is.
import { t } from "../i18n";
import { launchMarkLayers } from "./brand";
import { type Handover, shellReady } from "./shell";
import { el } from "./ui";

/** Once per WebView session: a reload or a return from the background is not a launch. */
const FLAG = "belun.launched";
/**
 * The splash icon is a 288 dp canvas holding the mark's 512 grid scaled by 0.34 around its middle
 * (res/drawable/splash_mark.xml and its drawable-v31 version), centred on the icon view: the
 * grid's side in dp.
 */
const GRID_DP = 512 * 0.34;
/** The bottom of the "b" below the grid's middle, as a share of the grid (y 424 of 512). */
const GLYPH_BOTTOM = (424 - 256) / 512;
/** The name under the "b": its size, and the space between the two. */
const WORD_PX = 28;
const WORD_GAP = 20;
/** "Belun Tools" fades in and rises under the "b" as the splash fades out. */
const RISE_MS = 250;
/** Then the "b" and the name fly into Home's bar. */
const FLY_MS = 300;
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const EASE_MOVE = "cubic-bezier(0.4, 0, 0.2, 1)";
/**
 * From the handover, when every intro animation is over (the last card and the tagline end at
 * about 600 ms, styles.css) and the classes can go.
 */
const END_MS = 700;
/** The same without the name (the plain intro: title fade 240 ms, last card at 290 ms). */
const PLAIN_END_MS = 450;
/** The longest the intro waits for the splash to answer (shellReady() gives up after 2 s). */
const WAIT_CAP_MS = 4000;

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

/** The overlay that carries the "b" and the name from the splash into Home's bar. */
interface Flight {
  overlay: HTMLElement;
  /** Moves the "b" (grid side `size`, centre `cx`, `cy`) and the name under it. CSS px. */
  place(cx: number, cy: number, size: number): void;
  /** The current place: the grid's top left corner and side, and the name's top left corner. */
  at: { x: number; y: number; size: number; wordX: number; wordY: number };
  mark: HTMLElement;
  tile: SVGSVGElement;
  word: HTMLElement;
  wordIn: HTMLElement;
}

/**
 * Builds the overlay over Home, before the first paint, with the "b" in the middle of the window
 * (where the splash centres its icon). Null when Home has no bar mark to land on.
 */
function buildFlight(): Flight | null {
  if (!document.querySelector(".brand > .belun-mark") || !document.querySelector(".brand h1")) return null;
  const { glyph, tile } = launchMarkLayers();
  const mark = el("div", { class: "launch-mark" });
  mark.append(glyph, tile);
  const wordIn = el("span", { class: "launch-word-in" }, t("app.title"));
  const word = el("div", { class: "launch-word" }, wordIn);
  const overlay = el("div", { class: "launch", "aria-hidden": "true" }, mark, word);
  document.body.append(overlay);
  // read once, before anything is placed: the name's width at WORD_PX
  const wordW = word.offsetWidth;

  const flight: Flight = {
    overlay,
    mark,
    tile,
    word,
    wordIn,
    at: { x: 0, y: 0, size: 0, wordX: 0, wordY: 0 },
    place(cx, cy, size) {
      const at = {
        x: cx - size / 2,
        y: cy - size / 2,
        size,
        wordX: cx - wordW / 2,
        wordY: cy + GLYPH_BOTTOM * size + WORD_GAP,
      };
      flight.at = at;
      mark.style.cssText = `left:${at.x}px;top:${at.y}px;width:${size}px;height:${size}px`;
      word.style.cssText = `left:${at.wordX}px;top:${at.wordY}px`;
    },
  };
  flight.place(window.innerWidth / 2, window.innerHeight / 2, GRID_DP);
  return flight;
}

/** Call once, right after the first screen is rendered (before the browser paints it). */
export function intro(onHome: boolean): void {
  const root = document.documentElement;
  const play = firstLaunch() && onHome && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!play) {
    afterPaint(() => void shellReady());
    return;
  }

  // Home's title and cards wait on their first frame (opacity 0) under the splash; with the
  // flight, Home's mark and title stay hidden until the copies land on them
  root.classList.add("intro", "intro-wait");
  let flight: Flight | null = null;
  try {
    flight = buildFlight();
  } catch {
    flight = null;
  }
  if (flight) root.classList.add("intro-fly", "fly-hold");

  let over = false;
  let landed = false;
  const timers: number[] = [];
  const later = (fn: () => void, ms: number): void => {
    timers.push(window.setTimeout(fn, ms));
  };

  /** The copies are on Home's mark and title: Home's own take their place in the same frame. */
  const land = (): void => {
    if (landed) return;
    landed = true;
    root.classList.remove("fly-hold");
    flight?.overlay.remove();
  };

  /** Everything as Home is after the intro, at once (a tap, a watchdog, or the end). */
  const finish = (): void => {
    if (over) return;
    over = true;
    for (const id of timers) clearTimeout(id);
    land();
    root.classList.remove("intro", "intro-wait", "intro-fly", "fly-hold");
  };
  later(finish, WAIT_CAP_MS);

  if (flight) {
    // a tap skips the intro; the empty overlay stays until the tap is over, so it does not
    // fall through to a card that is still rising
    const overlay = flight.overlay;
    overlay.addEventListener(
      "pointerdown",
      () => {
        landed = true;
        overlay.replaceChildren();
        finish();
        const drop = (): void => overlay.remove();
        overlay.addEventListener("click", drop, { once: true });
        overlay.addEventListener("pointercancel", drop, { once: true });
        window.setTimeout(drop, 600);
      },
      { once: true },
    );
  }

  afterPaint(() => {
    void shellReady().then((handover) => {
      if (over) return;
      if (flight) {
        try {
          fly(flight, handover);
        } catch {
          finish();
          return;
        }
        root.classList.remove("intro-wait");
        later(land, RISE_MS + FLY_MS + 400);
        later(finish, END_MS);
      } else {
        root.classList.remove("intro-wait");
        later(finish, PLAIN_END_MS);
      }
    });
  });

  /**
   * Starts the flight at the handover: the copy of the "b" goes where the splash icon is (it is
   * there already when the icon is in the middle of the window), the name rises, then both fly
   * onto Home's mark and title. Reads every rect first, then writes.
   */
  function fly(f: Flight, handover: Handover): void {
    const homeMark = document.querySelector(".brand > .belun-mark") as Element;
    const title = document.querySelector(".brand h1") as HTMLElement;
    const markTo = homeMark.getBoundingClientRect();
    const titleTo = title.getBoundingClientRect();
    const titlePx = Number.parseFloat(getComputedStyle(title).fontSize) || 19;

    if (handover.splash && handover.cx !== undefined && handover.cy !== undefined) {
      const dpr = window.devicePixelRatio || 1;
      const size = GRID_DP * ((handover.density ?? dpr) / dpr);
      f.place(handover.cx / dpr, handover.cy / dpr, size);
    }
    const at = f.at;

    const fill = "both" as const;
    f.wordIn.animate(
      [
        { opacity: 0, transform: "translate3d(0, 10px, 0)" },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      { duration: RISE_MS, easing: EASE, fill },
    );
    const moved = f.mark.animate(
      [
        { transform: "translate3d(0, 0, 0) scale(1)" },
        {
          transform: `translate3d(${markTo.left - at.x}px, ${markTo.top - at.y}px, 0) scale(${markTo.width / at.size})`,
        },
      ],
      { duration: FLY_MS, delay: RISE_MS, easing: EASE_MOVE, fill },
    );
    f.word.animate(
      [
        { transform: "translate3d(0, 0, 0) scale(1)" },
        {
          transform: `translate3d(${titleTo.left - at.wordX}px, ${titleTo.top - at.wordY}px, 0) scale(${titlePx / WORD_PX})`,
        },
      ],
      { duration: FLY_MS, delay: RISE_MS, easing: EASE_MOVE, fill },
    );
    // the tile of Home's mark comes in over the "b" during the second half of the flight
    f.tile.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: FLY_MS * 0.6,
      delay: RISE_MS + FLY_MS * 0.4,
      easing: "linear",
      fill,
    });
    moved.finished.then(land, () => {});
  }
}
