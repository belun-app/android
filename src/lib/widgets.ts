// Building blocks shared by the tool screens: text fields, chips, copy buttons, result rows and
// the "Same tool on belun.app" link.
import { copyText } from "./clipboard";
import { el, lang, t } from "./ui";

export interface Choice<T extends string> {
  id: T;
  label: string;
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

/** Single-choice chip row (a radio group). Each chip carries its id in `data-id`. */
export function chipRow<T extends string>(
  label: string,
  choices: readonly Choice<T>[],
  value: T,
  onChange: (id: T) => void,
): HTMLElement {
  const row = el("div", { class: "chips", role: "radiogroup", "aria-label": label });
  for (const c of choices) {
    const chip = el(
      "button",
      { class: "chip", type: "button", role: "radio", "data-id": c.id, "aria-checked": String(c.id === value) },
      c.label,
    );
    chip.addEventListener("click", () => {
      if (chip.getAttribute("aria-checked") === "true") return;
      selectChip(row, c.id);
      onChange(c.id);
    });
    row.append(chip);
  }
  return row;
}

/** Marks a chip of a `chipRow` as chosen without firing its handler. */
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
): HTMLButtonElement {
  const attrs: Record<string, string> = { class: "chip", type: "button", "aria-pressed": String(on) };
  if (ariaLabel) attrs["aria-label"] = ariaLabel;
  const chip = el("button", attrs, label);
  chip.addEventListener("click", () => {
    const next = chip.getAttribute("aria-pressed") !== "true";
    chip.setAttribute("aria-pressed", String(next));
    onChange(next);
  });
  return chip;
}

/** Button that copies `getText()` and says "Copied" for a moment. Empty text does nothing. */
export function copyButton(
  getText: () => string,
  label: string = t("copy"),
  cls = "btn",
): HTMLButtonElement {
  const btn = el("button", { class: cls, type: "button" }, label);
  let timer = 0;
  btn.addEventListener("click", async () => {
    const text = getText();
    if (!text) return;
    try {
      await copyText(text);
    } catch {
      return; // the clipboard refused; do not claim it worked
    }
    btn.textContent = t("copied");
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      btn.textContent = label;
    }, 1500);
  });
  return btn;
}

/**
 * "Label: value" with a copy button; tapping the value copies too. `block` keeps line breaks
 * (pretty-printed JSON), otherwise long values wrap anywhere (hashes, tokens).
 */
export function resultRow(label: string, value: string, block = false): HTMLElement {
  const out = el(block ? "pre" : "output", { class: block ? "code" : "row-value" }, value);
  const btn = copyButton(() => value, t("copy"), "btn small");
  out.addEventListener("click", () => btn.click());
  return el(
    "div",
    { class: "row" },
    el("div", { class: "row-head" }, el("span", { class: "row-label" }, label), btn),
    out,
  );
}

export function note(text: string, cls = "note"): HTMLParagraphElement {
  return el("p", { class: cls }, text);
}

/** The matching page on the site, in the app language, with the trailing slash the site uses. */
export function siteUrl(path: string): string {
  return `https://belun.app/${lang === "ru" ? "ru/" : ""}${path}/`;
}

/**
 * "Same tool on belun.app". It must open in the external browser, never inside the app (the app
 * has no INTERNET permission). Capacitor does not enable multiple windows, so the WebView turns
 * target=_blank into a plain navigation; Capacitor's BridgeWebViewClient.shouldOverrideUrlLoading
 * hands every URL whose host is not the app's to Intent.ACTION_VIEW (Bridge.launchIntent), so no
 * plugin is needed.
 */
export function siteLink(path: string): HTMLAnchorElement {
  return el("a", { class: "site-link", href: siteUrl(path), target: "_blank", rel: "noopener" }, t("site"));
}

export function setSiteLink(link: HTMLAnchorElement, path: string): void {
  link.href = siteUrl(path);
}

/** Runs `fn` once input pauses for `ms` (the spec's 150 ms for live results). */
export function debounce(fn: () => void, ms = 150): () => void {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = window.setTimeout(fn, ms);
  };
}
