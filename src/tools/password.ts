// Password generator on the engines of https://belun.app/utility/random-password-generator/
// (unbiased draws from crypto.getRandomValues, at least one character of every chosen set) and
// the password strength checker (label from patterns, common passwords and entropy).
import { pluralForm } from "@belun-app/tool-engines/plural";
import {
  checkPasswordStrength,
  type PasswordLabel,
} from "@belun-app/tool-engines/utility/password-strength-checker";
import {
  generatePassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type PasswordOptions,
} from "@belun-app/tool-engines/utility/random-password-generator";
import { icon } from "../lib/icons";
import { el, type Key, lang, t } from "../lib/ui";
import { copyButton, privacyNote, siteLink, toggleChip } from "../lib/widgets";

const LABELS: Record<PasswordLabel, Key> = {
  "very-weak": "pw.veryWeak",
  weak: "pw.weak",
  fair: "pw.fair",
  strong: "pw.strong",
  "very-strong": "pw.veryStrong",
};

export function renderPassword(root: HTMLElement): void {
  const opts: PasswordOptions = {
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  };
  let password = "";

  const lengthLabel = el("label", { class: "label", for: "pw-length" });
  const slider = el("input", {
    id: "pw-length",
    class: "range",
    type: "range",
    min: String(MIN_PASSWORD_LENGTH),
    max: String(MAX_PASSWORD_LENGTH),
    step: "1",
    value: String(opts.length),
  });
  const output = el("output", { class: "digest password", "aria-live": "polite" });
  const strength = el("p", { class: "strength" });
  const generate = el("button", { class: "btn primary", type: "button" }, icon("refresh", 18), t("generate"));
  // TODO(native): copy with ClipDescription.EXTRA_IS_SENSITIVE so Android 13+ hides the password
  // in the clipboard preview (spec §7.4, BelunDevice plugin); @capacitor/clipboard has no flag.
  const copy = copyButton(() => password);

  const sets = el(
    "div",
    { class: "chips", role: "group", "aria-label": t("pw.sets") },
    toggleChip("A–Z", opts.uppercase, (on) => change({ uppercase: on }), t("pw.upper")),
    toggleChip("a–z", opts.lowercase, (on) => change({ lowercase: on }), t("pw.lower")),
    toggleChip("0–9", opts.numbers, (on) => change({ numbers: on }), t("pw.digits")),
    toggleChip("!@#$", opts.symbols, (on) => change({ symbols: on }), t("pw.symbols")),
  );

  function change(patch: Partial<PasswordOptions>): void {
    Object.assign(opts, patch);
    make();
  }

  function make(): void {
    lengthLabel.textContent = t("pw.length", { n: opts.length });
    const r = generatePassword(opts);
    password = r.errorCode ? "" : r.password;
    copy.disabled = !password;
    output.classList.toggle("muted", !password);
    if (!password) {
      output.textContent = t(r.errorCode === "no-charset" ? "pw.noCharset" : "noRandom");
      strength.textContent = "";
      return;
    }
    output.textContent = password;
    const s = checkPasswordStrength(password);
    const bits = t("pw.entropy", { n: r.entropy, w: pluralForm(r.entropy, t("pw.bitForms"), lang) });
    strength.textContent = `${t("pw.strength", { s: t(LABELS[s.label]) })} · ${bits}`;
    strength.dataset.score = String(s.score);
  }

  slider.addEventListener("input", () => {
    opts.length = Number(slider.value);
    make();
  });
  generate.addEventListener("click", make);

  root.append(
    lengthLabel,
    slider,
    el("div", { class: "label" }, t("pw.sets")),
    sets,
    output,
    strength,
    el("div", { class: "actions" }, generate, copy),
    privacyNote(t("pw.note")),
    siteLink("utility/random-password-generator"),
  );
  make();
}
