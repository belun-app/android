// Filling a message: no DOM and nothing imported at run time, so scripts can run it under Node.

import type { PluralForms } from "./types";

export type Vars = Record<string, string | number>;

/** `{name}` placeholders filled from `vars`; unknown ones stay as they are. */
export function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

/** The form for `n` under `rules`, or `other` when the language did not write that form. */
export function pluralText(forms: PluralForms, rules: Intl.PluralRules, n: number): string {
  return forms[rules.select(n)] ?? forms.other;
}
