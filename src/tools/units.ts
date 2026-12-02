// Unit converter on the engine of https://belun.app/convert/unit-converter/: the engine's four
// categories (length, weight, temperature, volume). The engine labels units in English (American
// spelling); en.ts and the other languages name them in their `engine.units` (src/i18n).
import {
  type ConversionRow,
  convertUnitsDetailed,
  getUnits,
  type UnitCategory,
  type UnitDef,
} from "@belun-app/tool-engines/convert/unit-converter";
import { formatNumber, type Key, t } from "../i18n";
import { unitName, unitSymbol } from "../i18n/engine";
import { icon } from "../lib/icons";
import { el } from "../lib/ui";
import { chipRow, copyButton, privacyNote, siteLink } from "../lib/widgets";

const CATEGORY_KEYS: Record<UnitCategory, Key> = {
  length: "unit.length",
  weight: "unit.weight",
  temperature: "unit.temperature",
  volume: "unit.volume",
};

const DEFAULTS: Record<UnitCategory, [string, string]> = {
  length: ["cm", "in"],
  weight: ["kg", "lb"],
  temperature: ["c", "f"],
  volume: ["l", "gal"],
};

const label = (u: UnitDef): string => unitName(u.id, u.label);

/** "Inches (in)" -> "in" (src/i18n/engine.ts: the language's name, then English, then the id). */
const symbol = (u: UnitDef): string => unitSymbol(u.id, u.label);

/** Local digits for ordinary sizes; the engine's exponent form for huge and tiny ones. */
function amount(row: ConversionRow): string {
  const a = Math.abs(row.amount);
  if (a !== 0 && (a >= 1e6 || a < 1e-4)) return row.value;
  return formatNumber(row.amount, { maximumSignificantDigits: 7 });
}

export function renderUnits(root: HTMLElement): void {
  let category: UnitCategory = "length";
  let shown = "";

  const value = el("input", {
    id: "unit-value",
    class: "field",
    type: "text",
    inputmode: "decimal",
    autocomplete: "off",
    value: "1",
  });
  const from = el("select", { id: "unit-from", class: "field" });
  const to = el("select", { id: "unit-to", class: "field" });
  const swap = el("button", { class: "btn icon", type: "button", "aria-label": t("unit.swap") }, icon("swap"));
  const result = el("output", { class: "big", "aria-live": "polite" });
  const error = el("p", { class: "verdict bad", "aria-live": "polite" });
  const copy = copyButton(() => shown, t("copy"), "btn primary");

  function fill(): void {
    const units = getUnits(category);
    for (const select of [from, to]) {
      select.replaceChildren(...units.map((u) => el("option", { value: u.id }, label(u))));
    }
    [from.value, to.value] = DEFAULTS[category];
  }

  function update(): void {
    shown = "";
    const raw = value.value.trim().replace(/\s/g, "").replace(",", ".");
    const n = raw === "" ? Number.NaN : Number(raw);
    const r = convertUnitsDetailed(category, from.value, n);
    const row = r.rows.find((x) => x.unitId === to.value);
    const unit = getUnits(category).find((u) => u.id === to.value);
    if (r.error || !row || !unit) {
      result.textContent = "—";
      error.textContent = raw ? t("unit.nan") : "";
    } else {
      shown = amount(row);
      result.textContent = `${shown} ${symbol(unit)}`;
      error.textContent = "";
    }
    copy.disabled = !shown;
  }

  const categories = chipRow<UnitCategory>(
    t("unit.category"),
    (Object.keys(CATEGORY_KEYS) as UnitCategory[]).map((id) => ({ id, label: t(CATEGORY_KEYS[id]) })),
    category,
    (id) => {
      category = id;
      fill();
      update();
    },
  );

  value.addEventListener("input", update);
  from.addEventListener("change", update);
  to.addEventListener("change", update);
  swap.addEventListener("click", () => {
    [from.value, to.value] = [to.value, from.value];
    update();
  });

  root.append(
    categories,
    el("label", { class: "label", for: "unit-value" }, t("unit.value")),
    value,
    el("label", { class: "label", for: "unit-from" }, t("unit.from")),
    from,
    el("div", { class: "swap-row" }, swap),
    el("label", { class: "label", for: "unit-to" }, t("unit.to")),
    to,
    error,
    result,
    copy,
    privacyNote(),
    siteLink("convert/unit-converter"),
  );
  fill();
  update();
}
