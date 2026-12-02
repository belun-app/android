// Building blocks shared by the screens: text fields, chips, segmented controls, switches, copy
// buttons, result rows, notes, the toast and the "Same tool on belun.app" link.
import { active, t } from "../i18n";
import { copyText } from "./clipboard";
import { icon, type IconName } from "./icons";
import { el } from "./ui";

export interface Choice<T extends string> {
  id: T;
  label: string;
  icon?: IconName;
}

/** Multi-line monospace input without autocorrect, for codes, hashes and tokens. */
export function textField(placeholder: string, rows = 5, id = ""): HTMLTextAreaElement {
  const attrs: Record<string, string> = {
    class: "field",
    rows: String(rows),
    placeholder,
    autocapitalize: "off",
    autocomplete: "off",
    spellcheck: "false",
  };
  if (id) attrs.id = id;
  return el("textarea", attrs);
}

/**
 * Single-choice row (a radio group). Each option carries its id in `data-id`. `kind` picks the
 * look: separate pill chips that wrap, or a segmented control whose options share the width.
 */
export function chipRow<T extends string>(
  label: string,
  choices: readonly Choice<T>[],
  value: T,
  onChange: (id: T) => void,
  kind: "chips" | "chips scroll" | "segmented" = "chips",
): HTMLElement {
  const row = el("div", { class: kind, role: "radiogroup", "aria-label": label });
  for (const c of choices) {
    const chip = el("button", {
      class: kind === "segmented" ? "seg" : "chip",
      type: "button",
      role: "radio",
      "data-id": c.id,
      "aria-checked": String(c.id === value),
    });
    if (c.icon) chip.append(icon(c.icon, 18));
    chip.append(c.label);
    chip.addEventListener("click", () => {
      if (chip.getAttribute("aria-checked") === "true") return;
      selectChip(row, c.id);
      onChange(c.id);
    });
    row.append(chip);
  }
  return row;
}

/** Marks an option of a `chipRow` as chosen without firing its handler. */
export function selectChip(row: HTMLElement, id: string): void {
  for (const chip of row.children) {
    chip.setAttribute("aria-checked", String((chip as HTMLElement).dataset.id === id));
  }
}

/** On/off chip (a toggle button). */
export function toggleChip(
  label: string,
  on: boolean,
  onChange: (on: boolean) => void,
  ariaLabel = "",
  iconName?: IconName,
): HTMLButtonElement {
  const attrs: Record<string, string> = { class: "chip", type: "button", "aria-pressed": String(on) };
  if (ariaLabel) attrs["aria-label"] = ariaLabel;
  const chip = el("button", attrs);
  if (iconName) chip.append(icon(iconName, 18));
  chip.append(label);
  chip.addEventListener("click", () => {
    const next = chip.getAttribute("aria-pressed") !== "true";
    chip.setAttribute("aria-pressed", String(next));
    onChange(next);
  });
  return chip;
}

/** A switch (role="switch") with an accessible name; the visible label sits next to it. */
export function switchButton(
  ariaLabel: string,
  on: boolean,
  onChange: (on: boolean) => void,
): HTMLButtonElement {
  const btn = el(
    "button",
    { class: "switch", type: "button", role: "switch", "aria-checked": String(on), "aria-label": ariaLabel },
    el("span", { class: "track" }, el("span", { class: "thumb" })),
  );
  btn.addEventListener("click", () => {
    const next = btn.getAttribute("aria-checked") !== "true";
    btn.setAttribute("aria-checked", String(next));
    onChange(next);
  });
  return btn;
}

/** Icon-only button, 48 × 48, named for screen readers. */
export function iconButton(name: IconName, ariaLabel: string, cls = ""): HTMLButtonElement {
  return el(
    "button",
    { class: `icon-btn ${cls}`.trim(), type: "button", "aria-label": ariaLabel },
    icon(name),
  );
}

/**
 * Button that copies `getText()`, then shows a tick and "Copied" for a moment. Empty text does
 * nothing. `flash` is an element (the copied value) that blinks once as a confirmation.
 */
export function copyButton(
  getText: () => string,
  label: string = t("copy"),
  cls = "btn",
  flash?: HTMLElement,
): HTMLButtonElement {
  const mark = el("span", { class: "btn-icon" }, icon("copy", 18));
  const text = el("span", { class: "btn-label" }, label);
  const btn = el("button", { class: cls, type: "button" }, mark, text);
  let timer = 0;
  btn.addEventListener("click", async () => {
    const value = getText();
    if (!value) return;
    try {
      await copyText(value);
    } catch {
      return; // the clipboard refused; do not claim it worked
    }
    text.textContent = t("copied");
    mark.replaceChildren(icon("check", 18));
    btn.classList.add("copied");
    if (flash) {
      flash.classList.remove("flash");
      void flash.offsetWidth; // restart the animation when the same value is copied again
      flash.classList.add("flash");
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      text.textContent = label;
      mark.replaceChildren(icon("copy", 18));
      btn.classList.remove("copied");
    }, 1500);
  });
  return btn;
}

/**
 * A result card: label and a copy button on top, the value below; tapping the value copies
 * too. `block` keeps line breaks (pretty-printed JSON), otherwise long values wrap anywhere
 * (hashes, tokens).
 */
export function resultRow(label: string, value: string, block = false): HTMLElement {
  const out = el(block ? "pre" : "output", { class: block ? "code" : "row-value" }, value);
  const row = el("div", { class: "row" });
  const btn = copyButton(() => value, t("copy"), "btn small ghost", row);
  out.addEventListener("click", () => btn.click());
  row.append(
    el("div", { class: "row-head" }, el("span", { class: "row-label" }, label), btn),
    out,
  );
  return row;
}

export function note(text: string, cls = "note"): HTMLParagraphElement {
  return el("p", { class: cls }, text);
}

/** The line every tool ends with: the data stays on the phone. */
export function privacyNote(text: string = t("local")): HTMLParagraphElement {
  return el("p", { class: "note privacy" }, icon("shield", 18), el("span", {}, text));
}

/**
 * The matching page on the site, in the app language where the site has it (English otherwise),
 * with the trailing slash the site uses.
 */
export function siteUrl(path: string): string {
  return `https://belun.app/${active.site}${path}${path ? "/" : ""}`;
}

/**
 * A link that leaves the app. It must open in the external browser (or the mail app), never
 * inside the app: this version has no INTERNET permission, so links open in the browser, and a
 * page inside the app would not be the app's own screen anyway. Capacitor does not enable multiple
 * windows, so the WebView turns target=_blank into a plain navigation, and Capacitor's
 * BridgeWebViewClient.shouldOverrideUrlLoading hands every URL whose host is not the app's to
 * Intent.ACTION_VIEW (Bridge.launchIntent), so no plugin is needed.
 */
export function externalLink(href: string, cls: string, ...children: (Node | string)[]): HTMLAnchorElement {
  return el("a", { class: cls, href, target: "_blank", rel: "noopener" }, ...children);
}

/** "Same tool on belun.app", the last row of a tool screen. */
export function siteLink(path: string): HTMLAnchorElement {
  return externalLink(
    siteUrl(path),
    "site-link",
    el("span", {}, t("site")),
    el("span", { class: "sr-only" }, t("join.aside", { a: t("opensBrowser") })),
    icon("external", 18),
  );
}

export function setSiteLink(link: HTMLAnchorElement, path: string): void {
  link.href = siteUrl(path);
}

let toastNode: HTMLElement | null = null;
let toastTimer = 0;

/** A short message at the bottom of the screen that goes away by itself. */
export function toast(text: string): void {
  if (!toastNode) {
    toastNode = el("div", { class: "toast", role: "status", "aria-live": "polite" });
    document.body.append(toastNode);
  }
  const node = toastNode;
  node.textContent = text;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => node.classList.remove("show"), 1800);
}

/** Runs `fn` once input pauses for `ms` (the spec's 150 ms for live results). */
export function debounce(fn: () => void, ms = 150): () => void {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = window.setTimeout(fn, ms);
  };
}
