// The launch story (docs/spec-v0.2.md, section 1): the sack falls, leans on the staff and
// becomes the "b", the word "Belun Tools" comes up under it, then both travel into Home's app
// bar while Home's cards rise. Once per cold start, Home only.
//
// The overlay's first state (frame 0 of the mark, the same picture as the native splash) is in
// index.html, so it is on screen with the page's first frame. Home is rendered under it from the
// start: nothing waits for the story, and a tap anywhere skips it. public/launch-gate.js hides
// the overlay before the first paint after a reload (the language switch), on any screen but
// Home and with reduced motion; then, or if SMIL is missing, it is removed at once.
//
// The story must play where the user can see it, after the native splash has gone. The
// animated mark is put in paused on its first frame (the same picture again); the splash is
// removed (shellReady() resolves once it is off the screen); then the mark's clock is set to 0
// and every animation is started. If its clock does not move, a fresh mark is put in and
// started; if that one's clock does not move either, the overlay goes. A watchdog removes the
// overlay whatever happens, so it can never stick.
//
// Timeline (ms from the start of the story, the first frame without the native splash):
//   0          the mark starts (brand.ts timeline at 1.1 s)
//   700-950    the word fades in and rises 8 px
//   1100-1400  handover: mark and word move to the bar, the background fades out (200 ms),
//              Home's cards start their stagger
//   1400       overlay removed; the bar shows its own mark and title
import { brandMark } from "./brand";
import { shellOffset, shellReady } from "./shell";

/** Also read by public/launch-gate.js: keep the two in step. */
const FLAG = "belun.launched";
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const STORY = 1100;
const WORD_AT = 700;
const WORD_FOR = 250;
const HANDOVER = 300;
/** The overlay goes after this long, from the launch and again from the start of the story. */
const WATCHDOG = 2500;
/** When the mark's clock is checked after the start. */
const CLOCK_CHECK = 150;

/** True the first time in this WebView: a reload or a return from the background is not a launch. */
function firstLaunch(): boolean {
  try {
    if (sessionStorage.getItem(FLAG)) return false;
    sessionStorage.setItem(FLAG, "1");
  } catch {
    // no storage: the story may play again after a reload, which is harmless
  }
  return true;
}

/**
 * Runs `fn` once a frame is on screen: after two animation frames, or after 250 ms if frames do
 * not come (the native splash may be holding the drawing).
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

/**
 * Resolves after the page's load event (at most 800 ms from now). Chromium starts the SMIL
 * clock of an inline SVG at the load event if the SVG was put in before it, and at once if it
 * is put in after; an SVG put in during the load event itself can be left with a clock that
 * never runs. The mark goes in after the load event, so its clock starts with it.
 */
function loaded(): Promise<void> {
  return new Promise((resolve) => {
    const next = (): void => {
      setTimeout(resolve, 0);
    };
    if (document.readyState === "complete") next();
    else {
      window.addEventListener("load", next, { once: true });
      setTimeout(resolve, 800);
    }
  });
}

/** Every animation of a mark, to start them by hand. */
const animations = (svg: SVGSVGElement): SVGAnimationElement[] => [
  ...svg.querySelectorAll<SVGAnimationElement>("animate, animateTransform"),
];

/** Plays the story over Home, or takes the overlay away. Call after Home is rendered. */
export function launch(onHome: boolean): void {
  const overlay = document.getElementById("launch");
  const root = document.documentElement;
  const first = firstLaunch();
  const gated = root.classList.contains("no-launch");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!overlay || gated || !first || !onHome || still || !("SVGAnimateElement" in window)) {
    overlay?.remove();
    afterPaint(() => void shellReady());
    return;
  }

  const bg = overlay.querySelector<HTMLElement>(".launch-bg");
  const stage = overlay.querySelector<HTMLElement>(".launch-stage");
  const box = overlay.querySelector<HTMLElement>(".launch-mark");
  const word = overlay.querySelector<HTMLElement>(".launch-word span");
  if (!bg || !stage || !box || !word) {
    overlay.remove();
    afterPaint(() => void shellReady());
    return;
  }

  // the bar's own mark and title wait under the overlay; Home's cards wait for the handover
  root.classList.add("launch-brand", "launch-cards");
  let timer = 0;
  let watchdog = 0;
  let over = false;
  let svg: SVGSVGElement | null = null;
  let wordAnim: Animation | null = null;

  const end = (): void => {
    over = true;
    clearTimeout(timer);
    clearTimeout(watchdog);
    overlay.remove();
    root.classList.remove("launch-brand", "launch-cards");
    void shellReady();
  };
  const arm = (ms: number): void => {
    clearTimeout(watchdog);
    watchdog = window.setTimeout(end, ms);
  };
  arm(WATCHDOG);

  const skip = (): void => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    root.classList.remove("launch-brand", "launch-cards");
    overlay.style.pointerEvents = "none";
    try {
      overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "linear", fill: "forwards" });
    } catch {
      // no Web Animations: it just goes
    }
    timer = window.setTimeout(end, 120);
    arm(400);
    void shellReady();
  };
  overlay.addEventListener("pointerdown", skip, { once: true });

  const handover = (): void => {
    root.classList.remove("launch-cards");
    const mark = document.querySelector<SVGSVGElement>(".appbar .brand .belun-mark");
    const title = document.querySelector<HTMLElement>(".appbar .brand h1");
    if (!mark || !title) {
      end();
      return;
    }
    const timing: KeyframeAnimationOptions = { duration: HANDOVER, easing: EASE, fill: "forwards" };

    const from = box.getBoundingClientRect();
    const to = mark.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    box.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${to.width / from.width})` }], timing);

    // the word scales from its left edge, so its left edge and middle land on the title's
    const w = word.getBoundingClientRect();
    const t = title.getBoundingClientRect();
    const scale = parseFloat(getComputedStyle(title).fontSize) / parseFloat(getComputedStyle(word).fontSize);
    const wx = t.left - w.left;
    const wy = t.top + t.height / 2 - (w.top + w.height / 2);
    word.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 1, transform: `translate(${wx}px, ${wy}px) scale(${scale})` },
      ],
      timing,
    );

    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "linear", fill: "forwards" });
    timer = window.setTimeout(end, HANDOVER);
  };

  /** A new animated mark in the box, on its first frame and paused. */
  const mount = (): SVGSVGElement => {
    const fresh = brandMark(120, "manual", "belunLaunchHit", STORY / 1000);
    fresh.pauseAnimations();
    box.replaceChildren(fresh);
    fresh.pauseAnimations();
    fresh.setCurrentTime(0);
    return fresh;
  };

  /** Starts the mark's story from 0, the word after it and the handover at the end. */
  const begin = (mark: SVGSVGElement): void => {
    mark.setCurrentTime(0);
    mark.unpauseAnimations();
    for (const a of animations(mark)) a.beginElement();
    wordAnim?.cancel();
    wordAnim = word.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      { delay: WORD_AT, duration: WORD_FOR, easing: EASE, fill: "both" },
    );
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      try {
        handover();
      } catch {
        end();
      }
    }, STORY);
    arm(WATCHDOG);
  };

  /**
   * The clock of the mark must be running a moment after the start. If it is not, a fresh mark
   * (its clock starts when it is put in, the load event is over) plays the story from the
   * start, and is checked once more; if that one stands still too, the overlay goes.
   */
  const checkClock = (checked: SVGSVGElement, retry: boolean): void => {
    window.setTimeout(() => {
      if (over || svg !== checked) return;
      try {
        if (checked.getCurrentTime() >= 0.05) return;
        if (!retry) {
          end();
          return;
        }
        svg = mount();
        begin(svg);
        checkClock(svg, false);
      } catch {
        end();
      }
    }, CLOCK_CHECK);
  };

  const play = (): void => {
    if (over || !svg) return;
    try {
      begin(svg);
    } catch {
      end();
      return;
    }
    checkClock(svg, true);
  };

  // on old WebViews the window is padded: move the picture so it sits exactly on the splash
  Promise.all([loaded(), shellOffset()])
    .then(([, dy]) => {
      if (over) return;
      if (dy) stage.style.transform = `translateY(${-dy}px)`;
      svg = mount();
      // the native splash goes once this frame (the same picture) is drawn; the story starts
      // on the first frame after it has gone
      afterPaint(() => {
        if (over) return;
        shellReady().then(() => afterPaint(play), end);
      });
    })
    .catch(end);
}
