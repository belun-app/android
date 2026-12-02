// The launch story (docs/spec-v0.2.md, section 1): the sack falls, leans on the staff and
// becomes the "b", the word "Belun" comes up under it, then both travel into Home's app bar
// while Home's cards rise. 1.4 s from the first web frame, once per cold start, Home only.
//
// The overlay's first state (frame 0 of the mark, the same picture as the native splash) is in
// index.html, so it is on screen with the page's first frame. Home is rendered under it from the
// start: nothing waits for the story, and a tap anywhere skips it. With reduced motion, on any
// other screen, after a reload (the language switch) or if SMIL is missing, the overlay is
// removed at once.
//
// Timeline (ms from the swap to the animated mark):
//   0          animated mark in place of the static one, native splash removed
//   0-1100     the story (brand.ts timeline at 1.1 s)
//   700-950    the word fades in and rises 8 px
//   1100-1400  handover: mark and word move to the bar, the background fades out (200 ms),
//              Home's cards start their stagger
//   1400       overlay removed; the bar shows its own mark and title
import { brandMark } from "./brand";
import { shellOffset, shellReady } from "./shell";

const FLAG = "belun.launched";
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const STORY = 1100;
const HANDOVER = 300;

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

/** Plays the story over Home, or takes the overlay away. Call after Home is rendered. */
export function launch(onHome: boolean): void {
  const overlay = document.getElementById("launch");
  const first = firstLaunch();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!overlay || !first || !onHome || still || !("SVGAnimateElement" in window)) {
    overlay?.remove();
    afterPaint(shellReady);
    return;
  }

  const root = document.documentElement;
  const bg = overlay.querySelector<HTMLElement>(".launch-bg");
  const stage = overlay.querySelector<HTMLElement>(".launch-stage");
  const box = overlay.querySelector<HTMLElement>(".launch-mark");
  const word = overlay.querySelector<HTMLElement>(".launch-word span");
  if (!bg || !stage || !box || !word) {
    overlay.remove();
    afterPaint(shellReady);
    return;
  }

  // the bar's own mark and title wait under the overlay; Home's cards wait for the handover
  root.classList.add("launch-brand", "launch-cards");
  let timer = 0;
  let over = false;

  const end = (): void => {
    over = true;
    clearTimeout(timer);
    overlay.remove();
    root.classList.remove("launch-brand", "launch-cards");
  };

  const skip = (): void => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    root.classList.remove("launch-brand", "launch-cards");
    overlay.style.pointerEvents = "none";
    overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "linear", fill: "forwards" });
    timer = window.setTimeout(end, 120);
    shellReady();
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

  const play = (): void => {
    if (over) {
      shellReady();
      return;
    }
    try {
      const svg = brandMark(120, true, "belunLaunchHit", STORY / 1000);
      box.replaceChildren(svg);
      svg.setCurrentTime(0);
    } catch {
      end();
      shellReady();
      return;
    }
    shellReady();
    word.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      { delay: 700, duration: 250, easing: EASE, fill: "both" },
    );
    timer = window.setTimeout(handover, STORY);
  };

  // on old WebViews the window is padded: move the picture so it sits exactly on the splash
  shellOffset().then((dy) => {
    if (dy) stage.style.transform = `translateY(${-dy}px)`;
    afterPaint(play);
  });
}
