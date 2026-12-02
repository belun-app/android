// The shape of a language file, derived from the English one (src/i18n/en.ts), so a shipped
// language that misses a key or has one too many does not compile.
import type { JsonErrorCode } from "@belun-app/tool-engines/dev/json-formatter";
import type { CountLang } from "@belun-app/tool-engines/text/word-counter";
import type { messages as enMessages, search as enSearch } from "./en";

/** Plural forms by Intl.PluralRules category; `other` is required, the rest as the language needs. */
export interface PluralForms {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

type English = typeof enMessages;
type Widen<T> = T extends string ? string : PluralForms;

/** Every UI string, with its English key: what a complete language provides. */
export type Messages = { -readonly [K in keyof English]: Widen<English[K]> };

/** Keys of plain strings, for t(). */
export type Key = { [K in keyof English]: English[K] extends string ? K : never }[keyof English];

/** Keys of plural strings, for plural(). */
export type PluralKey = Exclude<keyof English, Key>;

/** Tool id to its search words. */
export type SearchWords = { -readonly [K in keyof (typeof enSearch)["tools"]]: string };

/** Search words of a language. */
export interface SearchText {
  stopWords?: string;
  tools: Partial<SearchWords>;
}

/** Search words of a shipped language: words for every tool. */
export interface CompleteSearchText extends SearchText {
  stopWords: string;
  tools: SearchWords;
}

/**
 * The engines (@belun-app/tool-engines) answer in English. A language maps what reaches the
 * screen here; anything left out shows as the engine wrote it.
 */
export interface EngineText {
  /** Reading pace of the word counter (the engine knows English and Russian). Default: "en". */
  wordCounter?: CountLang;
  /** File size units ("B", "KB", "MB", "GB", "TB"); the number follows the locale. */
  fileSizeUnits?: Partial<Record<"B" | "KB" | "MB" | "GB" | "TB", string>>;
  /**
   * Unit converter: the name of each unit by the engine's unit id ("cm", "fl_oz", ...), ending
   * in its symbol in brackets ("Centimetres (cm)"): the result line takes the symbol from there.
   */
  units?: Partial<Record<string, string>>;
  /** JWT decoder: names of the registered claims ("iss", "exp", ...). */
  jwtClaims?: Partial<Record<string, string>>;
  /** JSON formatter: messages by error code; {t} and {e} as in the engine's fillErrorTemplate. */
  jsonErrors?: Partial<Record<JsonErrorCode, string>>;
}

/** What a language file exports. A work-in-progress language may leave keys out. */
export interface LocaleData {
  messages: Partial<Messages>;
  search?: SearchText;
  engine?: EngineText;
}

/** What the file of a shipped language (`complete: true` in LOCALES) exports: everything. */
export interface CompleteLocaleData extends LocaleData {
  messages: Messages;
  search: CompleteSearchText;
}
