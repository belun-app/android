// What the engines (@belun-app/tool-engines) write in English, in the app language. The words
// live in each language's `engine` block (src/i18n/<code>.ts); English passes through.
import { fillErrorTemplate, type JsonError } from "@belun-app/tool-engines/dev/json-formatter";
import type { CountLang } from "@belun-app/tool-engines/text/word-counter";
import { active, type Key, locale } from "./index";

const text = active.data.engine ?? {};

/** Reading pace for the word counter. */
export const wordCounterLang = (): CountLang => text.wordCounter ?? "en";

/** "1.50 MB" from the engine's formatFileSize, as "1,50 МБ" in Russian. */
export function fileSize(engineText: string): string {
  if (active.code === "en") return engineText;
  const [num, unit] = engineText.split(" ");
  const decimal = new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === "decimal")?.value ?? ".";
  const units: Partial<Record<string, string>> = text.fileSizeUnits ?? {};
  return `${num.replace(".", decimal)} ${units[unit] ?? unit}`;
}

/** A unit of the unit converter ("Inches (in)"), by the engine's unit id. */
export const unitName = (id: string, english: string): string => text.units?.[id] ?? english;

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
