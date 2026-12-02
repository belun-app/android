// A category of the Catalogue tab: a filter field at the top and the category's tools as list rows
// with descriptions, grouped under sub-section headings from 9 tools. Typing in the field
// filters the tools as you type (name, description and search words, the same matching as
// Search). The screen belongs to Catalogue: the bottom bar stays, with the Catalogue tab current,
// and "back" returns to the list of categories.
import { t } from "../i18n";
import { type Category, groupTools, type Tool, toolsOf } from "../lib/catalog";
import { icon } from "../lib/icons";
import { isHidden } from "../lib/prefs";
import type { Motion } from "../lib/router";
import { searchTools } from "../lib/search";
import { el } from "../lib/ui";
import { iconButton } from "../lib/widgets";
import { backBar, screen, sectionHead, staggerItems, tile, toolList } from "./parts";

/**
 * The filter of each category, kept while the app is open: "back" from a tool finds it again.
 * Opening the category anew (from Catalogue, Search or "More in") starts with an empty field.
 */
const filters = new Map<string, string>();

const hiddenBadge = (tool: Tool): string => (isHidden(tool.id) ? t("search.hidden") : "");

/**
 * `section` is scrolled to when the screen opens (main.ts looks for data-scroll-target). Rows
 * rise on the way in; on the way back the saved filter and its results are restored.
 */
export function categoryScreen(cat: Category, section: string | undefined, motion: Motion): HTMLElement {
  const back = motion === "back";
  if (!back) filters.delete(cat.id);
  const all = toolsOf(cat.id);
  const input = el("input", {
    class: "search-input",
    type: "search",
    placeholder: t("catalog.filter"),
    "aria-label": t("catalog.filterLabel", { category: t(cat.label) }),
    autocomplete: "off",
    autocapitalize: "off",
    autocorrect: "off",
    spellcheck: "false",
    enterkeyhint: "done",
  });
  input.value = filters.get(cat.id) ?? "";
  const clear = iconButton("close", t("catalog.clear"), "clear");
  const status = el("p", { class: "sr-only", role: "status", "aria-live": "polite" });
  const results = el("div", { class: "home-body" });

  function full(animate: boolean): HTMLElement[] {
    const groups = groupTools(cat, all);
    if (!groups) return [toolList(all, "list", { stagger: animate, badge: hiddenBadge })];
    const parts: HTMLElement[] = [];
    for (const g of groups) {
      const head = sectionHead(t(g.label));
      head.id = `sec-${g.id}`;
      if (g.id === section) head.dataset.scrollTarget = "";
      parts.push(head, toolList(g.tools, "list", { stagger: animate, badge: hiddenBadge }));
    }
    return parts;
  }

  function show(animate: boolean): void {
    const raw = input.value;
    filters.set(cat.id, raw);
    clear.hidden = raw === "";
    const q = raw.trim();
    if (!q) {
      status.textContent = "";
      results.replaceChildren(...full(animate));
      if (animate) staggerItems(results);
      return;
    }
    const inside = new Set(all.map((x) => x.id));
    const found = searchTools(q).filter((x) => inside.has(x.id));
    status.textContent = t("search.count", { n: found.length });
    if (found.length === 0) {
      results.replaceChildren(
        el(
          "div",
          { class: "empty" },
          tile(cat.icon, 26),
          el("p", { class: "empty-title" }, t("search.none", { q })),
          el("p", {}, t("catalog.noneHint")),
        ),
      );
      return;
    }
    results.replaceChildren(toolList(found, "list", { badge: hiddenBadge }));
  }

  input.addEventListener("input", () => show(false));
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    input.blur();
  });
  clear.addEventListener("click", () => {
    input.value = "";
    show(false);
    input.focus();
  });

  show(!back);
  const field = el("div", { class: "search-field filter-field" }, icon("search", 20), input, clear);
  const main = el("main", { class: "content" }, field, status, results);
  return screen(backBar(t(cat.label)), main, true);
}
