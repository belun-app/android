// The app's languages: the registry, which one is active, and the functions that put text and
// numbers on the screen. The language is the one chosen in Settings, otherwise the best match
// among the phone's languages, otherwise English. It is fixed until the app is reloaded (the
// language switch reloads it). How to add a language: docs/i18n.md.
import { prefs } from "../lib/prefs";
import * as en from "./en";
import { fill, pluralText, type Vars } from "./format";
import * as ru from "./ru";
import type { CompleteLocaleData, Key, LocaleData, Messages, PluralKey } from "./types";

export type { Key, PluralKey } from "./types";

/**
 * A language of the registry. `complete`: shipped, offered in Settings and picked for phones in
 * this language; it must have every key and search word, so its file is typed strictly
 * (`messages: Messages`, `search: CompleteSearchText`), and a file typed loosely
 * (`Partial<Messages>`) does not compile as `complete: true` here. A language that is not
 * complete yet shows up only in a dev build (npm run dev); its missing keys fall back to English.
 */
export type Locale = LocaleBase & ({ complete: true; data: CompleteLocaleData } | { complete: false; data: LocaleData });

interface LocaleBase {
  /** BCP 47 code, normally the language subtag alone ("de"); "pt-BR" only for a regional variant. */
  code: string;
  /** The language's name in itself, as Settings lists it ("Deutsch"). */
  name: string;
  dir: "ltr" | "rtl";
  /** Locale for numbers and dates when the phone has no locale in this language ("de-DE"). */
  intl: string;
  /** Path prefix of the same page on belun.app ("ru/"); "" where the site has no such language. */
  site: string;
}

/**
 * Every language of the app. English first: it is the fallback for anything missing. A base
 * language goes before its regional variants ("pt" before "pt-PT"): a phone in a region without
 * its own file gets the first language of the same script.
 */
export const LOCALES: readonly Locale[] = [
  { code: "en", name: "English", dir: "ltr", complete: true, intl: "en-US", site: "", data: en },
  { code: "ru", name: "Русский", dir: "ltr", complete: true, intl: "ru-RU", site: "ru/", data: ru },
];

/**
 * Search always looks in these languages besides the active one, so a query typed in English or
 * Russian finds a tool whatever the app language is (src/lib/search.ts).
 */
const SEARCH_ALWAYS: readonly string[] = ["en", "ru"];

const ENGLISH = LOCALES[0];
const BASE = en.messages as Messages;

/** The languages a user can pick. */
export const AVAILABLE: readonly Locale[] = LOCALES.filter((l) => l.complete || import.meta.env.DEV);

const subtag = (tag: string): string => tag.toLowerCase().split(/[-_]/)[0];

/**
 * Language, script and region of a tag with the likely ones filled in ("zh-TW" is zh-Hant-TW,
 * "pt" is pt-Latn-BR); the language subtag alone where the WebView has no Intl.Locale or the tag
 * is not valid BCP 47. Chromium reports Norwegian as "nb"; a bare "no" counts as "nb" too.
 */
function expand(tag: string): { language: string; script: string; region: string } {
  try {
    const l = new Intl.Locale(tag.replace(/_/g, "-")).maximize();
    return { language: l.language === "no" ? "nb" : l.language, script: l.script ?? "", region: l.region ?? "" };
  } catch {
    return { language: subtag(tag), script: "", region: "" };
  }
}

/**
 * The language for a BCP 47 tag of the phone: the same tag; then the same language, script and
 * region ("pt" finds "pt-BR"); then the same language and script, the first in LOCALES order
 * ("pt-AO" finds "pt", "zh-HK" finds "zh-TW" but never the simplified "zh"). A different script
 * of the language is no match: the phone's next language or English is.
 */
function match(tag: string): Locale | undefined {
  const lower = tag.toLowerCase();
  const exact = AVAILABLE.find((l) => l.code.toLowerCase() === lower);
  if (exact) return exact;
  const phone = expand(tag);
  const candidates = AVAILABLE.map((l) => ({ l, x: expand(l.code) })).filter(
    ({ x }) => x.language === phone.language && x.script === phone.script,
  );
  return (candidates.find(({ x }) => x.region === phone.region) ?? candidates[0])?.l;
}

/** Whether the locale writes numbers in other digits than 0-9 (Arabic, Bengali, ...). */
function nonLatinDigits(tag: string): boolean {
  try {
    return new Intl.NumberFormat(tag).resolvedOptions().numberingSystem !== "latn";
  } catch {
    return false;
  }
}

function phoneTags(): string[] {
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  return list.filter((x): x is string => typeof x === "string" && x !== "");
}

/**
 * The active language and the locale for numbers and dates: the phone's own when it has one in
 * that language (so 1,5 and 01.12.2026 follow the phone); when nothing matched and the app fell
 * back to English, the phone's first locale, as before, unless it writes other digits than 0-9:
 * English text then gets English numbers and dates.
 */
function detect(): { locale: Locale; tag: string } {
  const tags = phoneTags();
  const chosen = prefs.lang === "system" ? undefined : AVAILABLE.find((l) => l.code === prefs.lang);
  if (chosen) return { locale: chosen, tag: tags.find((x) => match(x) === chosen) ?? chosen.intl };
  for (const tag of tags) {
    const found = match(tag);
    if (found) return { locale: found, tag };
  }
  const first = tags[0];
  return { locale: ENGLISH, tag: first && !nonLatinDigits(first) ? first : ENGLISH.intl };
}

const detected = detect();

/** The active language. */
export const active: Locale = detected.locale;

/** The active language's code ("en", "ru"). */
export const lang: string = active.code;

/** BCP 47 locale for numbers and dates. */
export const locale: string = detected.tag;

/** Locale for words that Intl writes (relative times): the app language, in the phone's variant. */
const wordsLocale = subtag(locale) === subtag(lang) ? locale : active.intl;

const own = active.data.messages;
const rules = new Intl.PluralRules(lang);
const englishRules = new Intl.PluralRules("en");

/** A string in the app language (English where the language has none); `{name}` from `vars`. */
export function t(key: Key, vars?: Vars): string {
  return fill(own[key] ?? BASE[key], vars);
}

/**
 * A plural string for `n` ("1 tool", «3 инструмента»); `{n}` is filled in the locale's digits
 * and separators ("1,000 tools"), and `vars` too.
 */
export function plural(key: PluralKey, n: number, vars?: Vars): string {
  const forms = own[key];
  const text = forms ? pluralText(forms, rules, n) : pluralText(BASE[key], englishRules, n);
  return fill(text, { n: formatNumber(n), ...vars });
}

/** A string in the given language's data (English where it has none), for the search index. */
export function textIn(data: LocaleData, key: Key): string {
  return data.messages[key] ?? BASE[key];
}

/** The languages search looks in: the active one, English and Russian, each once. */
export function searchLocales(): LocaleData[] {
  const codes = [lang, ...SEARCH_ALWAYS];
  return LOCALES.filter((l) => codes.includes(l.code)).map((l) => l.data);
}

/** A number in the locale's digits and separators. */
export function formatNumber(n: number, options?: Intl.NumberFormatOptions): string {
  return n.toLocaleString(locale, options);
}

/** A reusable number format in the locale, for numbers shown many times a second. */
export function numberFormat(options?: Intl.NumberFormatOptions): Intl.NumberFormat {
  return new Intl.NumberFormat(locale, options);
}

/** Date and time in the locale and the phone's time zone. */
export function formatDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
  return date.toLocaleString(locale, options);
}

/** "in 2 hours", «2 часа назад»; `fallback` when the WebView has no Intl.RelativeTimeFormat. */
export function relativeTime(value: number, unit: Intl.RelativeTimeFormatUnit, fallback: string): string {
  try {
    return new Intl.RelativeTimeFormat(wordsLocale, { numeric: "auto" }).format(value, unit);
  } catch {
    return fallback;
  }
}

/** Puts the language and the writing direction on <html>. */
export function applyDocumentLocale(): void {
  document.documentElement.lang = lang;
  document.documentElement.dir = active.dir;
}
