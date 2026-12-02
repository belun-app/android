// What the engines (@belun-app/tool-engines) write in English, in the app language. The words
// live in each language's `engine` block (src/i18n/<code>.ts); English passes through, except
// what en.ts's own `engine` block changes (British spelling of units).
import { fillErrorTemplate, type JsonError } from "@belun-app/tool-engines/dev/json-formatter";
import type { CountLang } from "@belun-app/tool-engines/text/word-counter";
import { engine as englishEngine } from "./en";
import { active, type Key, locale } from "./index";

const text = active.data.engine ?? {};
const englishUnits: Partial<Record<string, string>> = englishEngine.units ?? {};

/** Reading pace for the word counter. */
export const wordCounterLang = (): CountLang => text.wordCounter ?? "en";

/**
 * "1.50 MB" from the engine's formatFileSize, in the locale's digits and decimal separator with
 * the same number of decimals ("1,50 МБ" in Russian), and the language's unit.
 */
export function fileSize(engineText: string): string {
  const [num, unit] = engineText.split(" ");
  const decimals = num.split(".")[1]?.length ?? 0;
  const value = Number(num);
  const shown = Number.isFinite(value)
    ? new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: false,
      }).format(value)
    : num;
  const units: Partial<Record<string, string>> = text.fileSizeUnits ?? {};
  return `${shown} ${units[unit] ?? unit}`;
}

/**
 * A unit of the unit converter ("Inches (in)"), by the engine's unit id: the language's name,
 * else the English one of en.ts (British spelling), else the engine's.
 */
export const unitName = (id: string, engineLabel: string): string =>
  text.units?.[id] ?? englishUnits[id] ?? engineLabel ?? id;

/** The "(symbol)" at the end of a unit name. */
const symbolOf = (label: string | undefined): string | undefined =>
  label ? /\(([^)]+)\)$/.exec(label)?.[1] : undefined;

/**
 * The symbol of a unit ("in"): from the language's name, else from the English one, else from
 * the engine's label, else the unit id. A name without "(symbol)" at its end gives no symbol.
 */
export const unitSymbol = (id: string, engineLabel: string): string =>
  symbolOf(text.units?.[id]) ?? symbolOf(englishUnits[id]) ?? symbolOf(engineLabel) ?? id;

/** A registered JWT claim ("Expires (exp)"), by its key. */
export const jwtClaimName = (key: string, english: string): string => text.jwtClaims?.[key] ?? english;

/** The explanation of a JSON error; the engine's own sentence where the language has none. */
export function jsonErrorText(error: JsonError): string {
  const template = text.jsonErrors?.[error.code];
  return template ? fillErrorTemplate(template, error) : error.message;
}

/** The JWT engine's errors are English sentences; this maps the known ones to app strings. */
export function jwtErrorKey(message: string): Key {
  if (message.includes("three parts")) return "jwt.errParts";
  if (message.includes("header")) return "jwt.errHeader";
  if (message.includes("payload")) return "jwt.errPayload";
  return "jwt.errOther";
}
