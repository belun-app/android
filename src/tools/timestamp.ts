// Unix timestamp <-> date on the engine of https://belun.app/dev/timestamp-converter/ (seconds,
// or milliseconds when the number is above 1e10). The engine's `relative` text is English, so
// "2 hours ago" is rebuilt from relativeValue/relativeUnit with Intl.RelativeTimeFormat.
import {
  fromDateString,
  fromTimestamp,
  type TimestampOptions,
  type TimestampResult,
} from "@belun-app/tool-engines/dev/timestamp-converter";
import { el, locale, t } from "../lib/ui";
import { chipRow, privacyNote, resultRow, siteLink } from "../lib/widgets";

type Zone = "local" | "utc";

function relative(r: TimestampResult): string {
  try {
    return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(r.relativeValue, r.relativeUnit);
  } catch {
    return r.relative;
  }
}

/** Value for <input type=datetime-local>: the wall clock of `date` in local time or in UTC. */
function pickerValue(date: Date, zone: Zone): string {
  const p = (n: number): string => String(n).padStart(2, "0");
  const u = zone === "utc";
  const y = u ? date.getUTCFullYear() : date.getFullYear();
  const mo = u ? date.getUTCMonth() : date.getMonth();
  const d = u ? date.getUTCDate() : date.getDate();
  const h = u ? date.getUTCHours() : date.getHours();
  const mi = u ? date.getUTCMinutes() : date.getMinutes();
  const s = u ? date.getUTCSeconds() : date.getSeconds();
  return `${String(y).padStart(4, "0")}-${p(mo + 1)}-${p(d)}T${p(h)}:${p(mi)}:${p(s)}`;
}

/** Rows for one moment. `at` re-runs the engine with options, once for local and once for UTC. */
function rows(at: (opts: TimestampOptions) => TimestampResult, stampFirst: boolean): HTMLElement[] {
  const r = at({ locale });
  const utc = `${at({ locale, timeZone: "UTC" }).local} UTC`;
  const stamps = [resultRow(t("ts.sec"), String(r.timestampSec)), resultRow(t("ts.ms"), String(r.timestampMs))];
  const dates = [
    resultRow(t("ts.local"), r.local),
    resultRow(t("ts.utc"), utc),
    resultRow(t("ts.iso"), r.iso),
    resultRow(t("ts.relative"), relative(r)),
  ];
  return stampFirst ? [...stamps, ...dates] : [...dates, ...stamps];
}

export function renderTimestamp(root: HTMLElement): void {
  let zone: Zone = "local";

  // timestamp -> date
  const stamp = el("input", {
    id: "ts-stamp",
    class: "field",
    type: "text",
    inputmode: "numeric",
    autocomplete: "off",
  });
  const now = el("button", { class: "btn", type: "button" }, t("ts.now"));
  const stampError = el("p", { class: "verdict bad", "aria-live": "polite" });
  const stampRows = el("div", { class: "rows" });

  function fromStamp(): void {
    const value = stamp.value.trim();
    const valid = value !== "" && fromTimestamp(value).valid;
    stampError.textContent = value && !valid ? t("ts.invalid") : "";
    stampRows.replaceChildren(...(valid ? rows((o) => fromTimestamp(value, o), false) : []));
  }

  // date -> timestamp
  const picker = el("input", { id: "ts-date", class: "field", type: "datetime-local", step: "1" });
  const dateError = el("p", { class: "verdict bad", "aria-live": "polite" });
  const dateRows = el("div", { class: "rows" });

  function fromDate(): void {
    // the picker gives a wall-clock time without a zone; "Z" makes the engine read it as UTC
    const value = picker.value ? picker.value + (zone === "utc" ? "Z" : "") : "";
    const valid = value !== "" && fromDateString(value).valid;
    dateError.textContent = valid ? "" : t("ts.badDate");
    dateRows.replaceChildren(...(valid ? rows((o) => fromDateString(value, o), true) : []));
  }

  function setNow(): void {
    const date = new Date();
    stamp.value = String(Math.floor(date.getTime() / 1000));
    picker.value = pickerValue(date, zone);
    fromStamp();
    fromDate();
  }

  const zones = chipRow<Zone>(
    t("ts.zone"),
    [
      { id: "local", label: t("ts.zoneLocal") },
      { id: "utc", label: t("ts.zoneUtc") },
    ],
    zone,
    (id) => {
      zone = id;
      fromDate();
    },
    "segmented",
  );

  stamp.addEventListener("input", fromStamp);
  picker.addEventListener("input", fromDate);
  picker.addEventListener("change", fromDate);
  now.addEventListener("click", setNow);

  root.append(
    el("h2", { class: "subhead" }, t("ts.toDate")),
    el("label", { class: "label", for: "ts-stamp" }, t("ts.input")),
    el("div", { class: "inline" }, stamp, now),
    stampError,
    stampRows,
    el("h2", { class: "subhead" }, t("ts.toStamp")),
    el("label", { class: "label", for: "ts-date" }, t("ts.date")),
    picker,
    el("div", { class: "label" }, t("ts.zone")),
    zones,
    dateError,
    dateRows,
    privacyNote(),
    siteLink("dev/timestamp-converter"),
  );
  setNow();
}
