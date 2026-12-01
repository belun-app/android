// JSON format / minify / validate on the engine of https://belun.app/dev/json-formatter/.
// Numbers and strings are copied exactly as written; an error comes with line, column, an
// explanation and the line excerpt with a caret under the problem.
import {
  errorExcerpt,
  fillErrorTemplate,
  formatJSONWith,
  type JsonError,
  type JsonErrorCode,
} from "@belun-app/tool-engines/dev/json-formatter";
import { el, lang, t } from "../lib/ui";
import { chipRow, copyButton, debounce, privacyNote, siteLink, textField } from "../lib/widgets";

type Mode = "format" | "minify" | "validate";

// The same Russian messages as the site (apps/web/src/tools/json-formatter/strings.ts).
const ERRORS_RU: Record<JsonErrorCode, string> = {
  empty: "Поле ввода пустое.",
  "unexpected-end": "JSON обрывается: закройте его символами {e}.",
  "trailing-comma": "Висячая запятая: после последнего элемента запятая в JSON не ставится.",
  "extra-comma": "Лишняя запятая: перед ней нет значения. Удалите её.",
  "missing-comma": "Пропущена запятая перед {t}.",
  "missing-colon": "После имени свойства нужно «:», а стоит {t}.",
  "missing-value": "После «:» нет значения. Укажите его или null.",
  "single-quote": "Одинарные кавычки не подходят: строки и ключи в JSON берутся в двойные.",
  "smart-quote": 'Типографская кавычка {t}: в JSON нужны прямые двойные кавычки («"»).',
  "unquoted-key": "Имя свойства {t} не в двойных кавычках: напишите {e}.",
  "unquoted-string": "{t} не значение JSON: текст берётся в двойные кавычки, {e}.",
  "bad-literal": "{t} не JSON: пишите {e} строчными буквами.",
  "non-json-value": "{t} в JSON недопустимо: используйте null или строку.",
  comment: "Комментарии (// и /* */) в JSON недопустимы.",
  "bad-number": "{t} не число JSON: без ведущих нулей, знака +, hex и голой десятичной точки.",
  "unclosed-string": 'Строка не закрыта: добавьте закрывающую кавычку «"».',
  "control-char":
    "Символ {t} внутри строки нужно экранировать (\\n для переноса строки, \\t для табуляции).",
  "bad-escape":
    '{t} не escape-последовательность JSON: допустимы \\" \\\\ \\/ \\b \\f \\n \\r \\t и \\uXXXX.',
  "invisible-char": "Невидимый символ {t} между элементами: замените его обычным пробелом.",
  "mismatched-bracket": "{t} не закрывает открытую скобку: ожидалась {e}.",
  "extra-data": "Лишнее {t} после конца JSON. Удалите его или оберните значения в [ ].",
  "unexpected-char": "Неожиданный символ {t}.",
};

function explain(error: JsonError): string {
  const message = lang === "ru" ? fillErrorTemplate(ERRORS_RU[error.code], error) : error.message;
  return `${t("json.lineCol", { l: error.line, c: error.column })}: ${message}`;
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
