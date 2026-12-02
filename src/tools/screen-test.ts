// Screen test: full-screen colours for dead, stuck and hot pixels, and a grey field with a slow
// gradient for burn-in. The colours sit in a layer on top of everything; the layer is a history
// entry (router.openLayer), so Android Back closes it and stays in the tool. In the app the
// status and navigation bars are hidden while it is open (SystemBars from @capacitor/core; a
// swipe from the edge shows them for a moment, see MainActivity):
// element.requestFullscreen() cannot do that there, because Capacitor's WebChromeClient drops
// every full-screen view at once. In a browser (development) the Fullscreen API is used.
import { Capacitor, SystemBars } from "@capacitor/core";
import { cycleIndex, describeScreen } from "@belun-app/tool-engines/system/dead-pixel-test";
import { type Key, t } from "../i18n";
import { icon } from "../lib/icons";
import { closeLayer, onLeave, openLayer } from "../lib/router";
import { el } from "../lib/ui";
import { chipRow, note, privacyNote, siteLink } from "../lib/widgets";

type Mode = "pixels" | "burn";

interface Fill {
  label: Key;
  /** A flat colour, or none for the moving gradient. */
  hex?: string;
}

// black and white first: a lit dot on black and a dark dot on white are the common defects
const FILLS: Record<Mode, readonly Fill[]> = {
  pixels: [
    { label: "scr.black", hex: "#000000" },
    { label: "scr.white", hex: "#ffffff" },
    { label: "scr.red", hex: "#ff0000" },
    { label: "scr.green", hex: "#00ff00" },
    { label: "scr.blue", hex: "#0000ff" },
    { label: "scr.gray", hex: "#808080" },
  ],
  burn: [{ label: "scr.gray", hex: "#808080" }, { label: "scr.gradient" }],
};

const HINT_MS = 2000;

function tips(keys: readonly Key[]): HTMLUListElement {
  return el("ul", { class: "tips" }, ...keys.map((k) => el("li", {}, t(k))));
}

export function renderScreenTest(root: HTMLElement): void {
  let mode: Mode = "pixels";
  let layer: HTMLElement | null = null;
  let hintTimer = 0;

  const lead = el("p", { class: "lead" });
  const pixelTips = tips(["scr.tipBlack", "scr.tipWhite", "scr.tipColor", "scr.tipDust"]);
  const burnTips = tips(["scr.tipGhost", "scr.tipTint"]);
  const startBtn = el("button", { class: "btn primary", type: "button" }, icon("expand", 18), t("scr.start"));

  function showMode(): void {
    lead.textContent = t(mode === "pixels" ? "scr.pixelsText" : "scr.burnText");
    pixelTips.hidden = mode !== "pixels";
    burnTips.hidden = mode !== "burn";
  }

  const native = Capacitor.isNativePlatform();

  function enterFullscreen(node: HTMLElement): void {
    if (native) {
      SystemBars.hide().catch(() => {});
      return;
    }
    try {
      node.requestFullscreen?.().catch(() => {});
    } catch {
      // no Fullscreen API: the fixed layer still covers the page
    }
  }

  function leaveFullscreen(): void {
    if (native) {
      SystemBars.show().catch(() => {});
      return;
    }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  /** The page under the layer (the screen and the bottom bar): inert while the layer is open. */
  const page = document.getElementById("app");

  /** Removes the layer. Called by the router on Back, so it never touches the history itself. */
  function close(): void {
    if (!layer) return;
    clearTimeout(hintTimer);
    layer.remove();
    layer = null;
    document.removeEventListener("keydown", onKey);
    page?.removeAttribute("inert");
    leaveFullscreen();
    startBtn.focus({ preventScroll: true });
  }

  let index = 0;
  let paint: (i: number) => void = () => {};

  function onKey(e: KeyboardEvent): void {
    if (e.key === "Escape") closeLayer();
    else if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") paint(index + 1);
    else if (e.key === "ArrowLeft") paint(index - 1);
    else return;
    e.preventDefault();
  }

  function open(): void {
    if (layer) return;
    const fills = FILLS[mode];
    const live = el("span", { class: "sr-only", "aria-live": "polite" });
    const sweep = el("div", { class: "layer-gradient", "aria-hidden": "true" });
    const hint = el("div", { class: "layer-hint", "aria-hidden": "true" }, t("scr.hint"));
    const node = el(
      "div",
      { class: "screen-layer", role: "dialog", "aria-modal": "true", "aria-label": t("scr.layer"), tabindex: "-1" },
      sweep,
      hint,
      live,
    );

    paint = (i: number): void => {
      index = cycleIndex(i, 0, fills.length);
      const fill = fills[index];
      node.style.background = fill.hex ?? "#000000";
      sweep.hidden = Boolean(fill.hex);
      live.textContent = t(fill.label);
      if (index !== 0) hint.hidden = true;
    };

    node.addEventListener("click", () => paint(index + 1));
    document.addEventListener("keydown", onKey);
    document.body.append(node);
    page?.setAttribute("inert", "");
    layer = node;
    paint(0);
    // the hint shows on the first colour only, then the screen is nothing but colour
    hintTimer = window.setTimeout(() => hint.classList.add("gone"), HINT_MS);
    openLayer(close);
    enterFullscreen(node);
    node.focus({ preventScroll: true });
  }

  startBtn.addEventListener("click", open);

  const modes = chipRow<Mode>(
    t("scr.mode"),
    [
      { id: "pixels", label: t("scr.pixels") },
      { id: "burn", label: t("scr.burn") },
    ],
    mode,
    (id) => {
      mode = id;
      showMode();
    },
    "segmented",
  );

  // leaving the tool any other way than Back (there is none today) must not leave the bars hidden
  onLeave(close);

  const info = describeScreen({
    cssWidth: window.screen.width,
    cssHeight: window.screen.height,
    pixelRatio: window.devicePixelRatio,
  });

  showMode();
  root.append(
    modes,
    lead,
    pixelTips,
    burnTips,
    el("div", { class: "actions" }, startBtn),
    note(t("scr.exit")),
    note(info.physicalResolution ? t("scr.info", { px: info.physicalResolution }) : ""),
    privacyNote(),
    siteLink("system/dead-pixel-test"),
  );
}
