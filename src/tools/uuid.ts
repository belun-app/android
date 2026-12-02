// UUID generator on the engine of https://belun.app/dev/uuid-generator/: version 4 only (the
// engine makes RFC 9562 v4 from crypto.getRandomValues), 1 to MAX_UUIDS at a time.
import { generateUuids, MAX_UUIDS, MIN_UUIDS } from "@belun-app/tool-engines/dev/uuid-generator";
import { plural, t } from "../i18n";
import { icon } from "../lib/icons";
import { el } from "../lib/ui";
import { copyButton, note, privacyNote, siteLink, toggleChip } from "../lib/widgets";

export function renderUuid(root: HTMLElement): void {
  let upper = false;
  let uuids: string[] = [];

  const count = el("input", {
    id: "uuid-count",
    class: "field",
    type: "number",
    inputmode: "numeric",
    min: String(MIN_UUIDS),
    max: String(MAX_UUIDS),
    value: "5",
  });
  const generate = el("button", { class: "btn primary", type: "button" }, icon("refresh", 18), t("generate"));
  const copyAll = copyButton(() => uuids.join("\n"), t("copyAll"));
  const message = el("p", { class: "note", "aria-live": "polite" });
  const list = el("ol", { class: "uuids" });

  function make(): void {
    const r = generateUuids(Number(count.value), upper);
    uuids = r.error ? [] : r.uuids;
    copyAll.disabled = uuids.length === 0;
    if (r.error) {
      message.textContent = t("noRandom");
    } else if (r.clamped) {
      count.value = String(uuids.length);
      message.textContent = plural("uuid.clamped", uuids.length);
    } else {
      message.textContent = t("uuid.hint");
    }
    show();
  }

  function show(): void {
    // the UUID itself is the button label: tap copies it and briefly says "Copied"
    list.replaceChildren(...uuids.map((u) => el("li", {}, copyButton(() => u, u, "uuid"))));
  }

  // "change", not "input": regenerating while the number is being typed would rewrite the field
  count.addEventListener("change", make);
  generate.addEventListener("click", make);

  root.append(
    el("label", { class: "label", for: "uuid-count" }, t("uuid.count")),
    el(
      "div",
      { class: "inline" },
      count,
      toggleChip(t("uuid.upper"), upper, (on) => {
        upper = on;
        uuids = uuids.map((u) => (on ? u.toUpperCase() : u.toLowerCase()));
        show();
      }),
    ),
    note(t("uuid.version")),
    el("div", { class: "actions" }, generate, copyAll),
    message,
    list,
    privacyNote(),
    siteLink("dev/uuid-generator"),
  );
  make();
}
