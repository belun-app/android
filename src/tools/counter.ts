// Character and word counter on the engines of https://belun.app/text/character-counter/
// (characters as platforms count them, SMS encoding and parts) and /text/word-counter/ (words,
// sentences, paragraphs, reading time at the English or Russian pace).
import { countCharacters } from "@belun-app/tool-engines/text/character-counter";
import { countWords } from "@belun-app/tool-engines/text/word-counter";
import { formatNumber, type Key, t } from "../i18n";
import { wordCounterLang } from "../i18n/engine";
import { el } from "../lib/ui";
import { debounce, note, privacyNote, siteLink, textField } from "../lib/widgets";

const STATS: Key[] = [
  "cnt.chars",
  "cnt.noSpaces",
  "cnt.words",
  "cnt.sentences",
  "cnt.paragraphs",
  "cnt.lines",
  "cnt.reading",
  "cnt.sms",
];

const num = (n: number): string => formatNumber(n);

export function renderCounter(root: HTMLElement): void {
  const input = textField(t("cnt.placeholder"), 8, "cnt-input");
  input.setAttribute("spellcheck", "true"); // ordinary prose here, not codes
  input.classList.add("prose");
  const values = new Map<Key, HTMLElement>();
  const subs = new Map<Key, HTMLElement>();
  const grid = el("div", { class: "stats", "aria-live": "polite" });
  for (const key of STATS) {
    const value = el("span", { class: "stat-value" });
    const sub = el("span", { class: "stat-sub" });
    values.set(key, value);
    subs.set(key, sub);
    grid.append(el("div", { class: "stat" }, el("span", { class: "stat-label" }, t(key)), value, sub));
  }
  const unspaced = note(t("cnt.unspaced"));

  function set(key: Key, value: string, sub = ""): void {
    (values.get(key) as HTMLElement).textContent = value;
    (subs.get(key) as HTMLElement).textContent = sub;
  }

  function update(): void {
    const text = input.value;
    const c = countCharacters(text);
    const w = countWords(text, wordCounterLang());
    set("cnt.chars", num(c.characters));
    set("cnt.noSpaces", num(c.charactersNoSpaces));
    set("cnt.words", num(w.words));
    set("cnt.sentences", num(w.sentences));
    set("cnt.paragraphs", num(w.paragraphs));
    set("cnt.lines", num(c.lines));
    set("cnt.reading", t("cnt.minutes", { n: num(w.readingTimeMinutes) }));
    const enc = c.sms.encoding === "gsm7" ? "GSM-7" : "UCS-2";
    set("cnt.sms", num(c.sms.segments), text ? t("cnt.smsLeft", { enc, r: num(c.sms.remaining) }) : "");
    unspaced.hidden = !w.unspaced;
  }

  input.addEventListener("input", debounce(update, 100));

  root.append(
    el("label", { class: "label", for: "cnt-input" }, t("cnt.input")),
    input,
    grid,
    unspaced,
    privacyNote(),
    siteLink("text/character-counter"),
  );
  update();
}
