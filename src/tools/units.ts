// Unit converter on the engine of https://belun.app/convert/unit-converter/: the engine's four
// categories (length, weight, temperature, volume). The engine labels units in English; the
// Russian names are the site's (apps/web/src/pages/ru/convert/unit-converter.astro).
import {
  type ConversionRow,
  convertUnitsDetailed,
  getUnits,
  type UnitCategory,
  type UnitDef,
} from "@belun-app/tool-engines/convert/unit-converter";
import { icon } from "../lib/icons";
import { el, type Key, lang, locale, t } from "../lib/ui";
import { chipRow, copyButton, privacyNote, siteLink } from "../lib/widgets";

const RU_LABELS: Record<string, string> = {
  mm: "Миллиметры (мм)",
  cm: "Сантиметры (см)",
  m: "Метры (м)",
  km: "Километры (км)",
  in: "Дюймы (in)",
  ft: "Футы (ft)",
  yd: "Ярды (yd)",
  mi: "Мили (mi)",
  mg: "Миллиграммы (мг)",
  g: "Граммы (г)",
  kg: "Килограммы (кг)",
  t: "Тонны (т)",
  oz: "Унции (oz)",
  lb: "Фунты (lb)",
  st: "Стоуны (st)",
  ml: "Миллилитры (мл)",
  l: "Литры (л)",
  tsp: "Чайные ложки (US tsp)",
  tbsp: "Столовые ложки (US tbsp)",
  fl_oz: "Жидкие унции (fl oz)",
  cup: "Чашки (US cup)",
  pt: "Пинты (US pt)",
  qt: "Кварты (US qt)",
  gal: "Галлоны (US gal)",
  c: "Цельсий (°C)",
  f: "Фаренгейт (°F)",
  k: "Кельвин (K)",
};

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

const label = (u: UnitDef): string => (lang === "ru" ? (RU_LABELS[u.id] ?? u.label) : u.label);

/** "Inches (in)" -> "in". */
const symbol = (u: UnitDef): string => /\(([^)]+)\)$/.exec(label(u))?.[1] ?? u.id;

/** Local digits for ordinary sizes; the engine's exponent form for huge and tiny ones. */
function amount(row: ConversionRow): string {
  const a = Math.abs(row.amount);
  if (a !== 0 && (a >= 1e6 || a < 1e-4)) return row.value;
  return row.amount.toLocaleString(locale, { maximumSignificantDigits: 7 });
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
