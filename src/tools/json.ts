// JSON format / minify / validate on the engine of https://belun.app/dev/json-formatter/.
// Numbers and strings are copied exactly as written; an error comes with line, column, an
// explanation (in the app language: src/i18n/engine.ts) and the line excerpt with a caret under
// the problem.
import { errorExcerpt, formatJSONWith, type JsonError } from "@belun-app/tool-engines/dev/json-formatter";
import { t } from "../i18n";
import { jsonErrorText } from "../i18n/engine";
import { el } from "../lib/ui";
import { chipRow, copyButton, debounce, privacyNote, siteLink, textField } from "../lib/widgets";

type Mode = "format" | "minify" | "validate";

function explain(error: JsonError): string {
  return t("join.colon", { a: t("json.lineCol", { l: error.line, c: error.column }), b: jsonErrorText(error) });
}

export function renderJson(root: HTMLElement): void {
  let mode: Mode = "format";
  let result = "";

  const input = textField(t("json.placeholder"), 8, "json-input");
  const status = el("p", { class: "verdict", "aria-live": "polite" });
  const excerpt = el("pre", { class: "code excerpt", hidden: "" });
  const output = el("pre", { class: "code" });
  const copy = copyButton(() => result, t("copy"), "btn primary");

  function update(): void {
    const text = input.value;
    result = "";
    excerpt.hidden = true;
    status.classList.remove("ok", "bad");
    if (!text.trim()) {
      status.textContent = "";
      show();
      return;
    }
    const r = formatJSONWith(text, mode === "minify" ? 0 : 2);
    if (!r.isValid) {
      status.classList.add("bad");
      status.textContent = r.detail ? explain(r.detail) : t("json.invalid");
      if (r.detail) {
        const ex = errorExcerpt(text, r.detail.offset, 36);
        excerpt.textContent = `${ex.text}\n${" ".repeat(ex.caret)}^`;
        excerpt.hidden = false;
      }
    } else {
      status.classList.add("ok");
      // the pretty form can be too long to hold (deep nesting); the compact one is always there
      status.textContent =
        r.formatted === null && mode === "format" ? t("json.tooBig") : t("json.valid");
      if (mode !== "validate") result = r.formatted ?? "";
    }
    show();
  }

  function show(): void {
    output.hidden = mode === "validate";
    output.textContent = result || t("json.empty");
    output.classList.toggle("muted", !result);
    copy.hidden = mode === "validate";
    copy.disabled = !result;
  }

  const modes = chipRow<Mode>(
    t("json.mode"),
    [
      { id: "format", label: t("json.format") },
      { id: "minify", label: t("json.minify") },
      { id: "validate", label: t("json.validate") },
    ],
    mode,
    (id) => {
      mode = id;
      update();
    },
  );

  input.addEventListener("input", debounce(update));

  root.append(
    el("label", { class: "label", for: "json-input" }, t("json.input")),
    input,
    modes,
    status,
    excerpt,
    output,
    copy,
    privacyNote(),
    siteLink("dev/json-formatter"),
  );
  update();
}
