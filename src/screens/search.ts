// Search: the field stays at the top, results change on every keystroke. With an empty field
// it shows recently opened tools and then every tool (or, in a big catalogue, the categories),
// so the screen is never blank. Typing also finds categories and sub-sections by name.
import { t } from "../i18n";
import { catalogCategories, rank, smallCatalogue, TOOLS, type Tool, toolById, toolsOf } from "../lib/catalog";
import { icon } from "../lib/icons";
import { isHidden, prefs } from "../lib/prefs";
import { go } from "../lib/router";
import { searchCategories, searchTools } from "../lib/search";
import { el } from "../lib/ui";
import { iconButton } from "../lib/widgets";
import { categoryRow, screen, sectionHead, tile, toolList } from "./parts";

// kept while the app is open: "back" from a tool returns to the same results
let query = "";

const hiddenBadge = (tool: Tool): string => (isHidden(tool.id) ? t("search.hidden") : "");

function categoryRows(rows: HTMLLIElement[]): HTMLUListElement {
  const list = el("ul", { class: "tools list" });
  list.append(...rows);
  return list;
}

export function searchScreen(): HTMLElement {
  const input = el("input", {
    id: "search-input",
    class: "search-input",
    type: "search",
    placeholder: t("search.placeholder"),
    "aria-label": t("search.label"),
    autocomplete: "off",
    autocapitalize: "off",
    autocorrect: "off",
    spellcheck: "false",
    enterkeyhint: "go",
    "data-autofocus": "",
  });
  input.value = query;
  const clear = iconButton("close", t("search.clear"), "clear");
  const status = el("p", { class: "sr-only", role: "status", "aria-live": "polite" });
  const results = el("div", { class: "results" });
  let found: Tool[] = [];

  function idle(): void {
    found = [];
    status.textContent = "";
    const recent = prefs.recent.map(toolById).filter((x): x is Tool => x !== undefined);
    const parts: HTMLElement[] = [];
    if (recent.length > 0) {
      parts.push(sectionHead(t("search.recent")), toolList(recent, "list", { badge: hiddenBadge }));
    }
    if (smallCatalogue()) {
      parts.push(sectionHead(t("search.allTools")), toolList(rank(TOOLS), "list", { badge: hiddenBadge }));
    } else {
      const rows = catalogCategories().map((c) => categoryRow(c, toolsOf(c.id).length));
      parts.push(sectionHead(t("search.categories")), categoryRows(rows));
    }
    results.replaceChildren(...parts);
  }

  function show(): void {
    query = input.value;
    const q = query.trim();
    clear.hidden = query === "";
    if (!q) {
      idle();
      return;
    }
    found = searchTools(q);
    const cats = searchCategories(q);
    status.textContent = t("search.count", { n: found.length + cats.length });
    if (found.length === 0 && cats.length === 0) {
      results.replaceChildren(
        el(
          "div",
          { class: "empty" },
          tile("search", 26),
          el("p", { class: "empty-title" }, t("search.none", { q })),
          el("p", {}, t("search.noneHint")),
        ),
      );
      return;
    }
    const parts: HTMLElement[] = [];
    if (cats.length > 0) {
      const rows = cats.map((m) =>
        m.group
          ? categoryRow(m.category, m.group.tools.length, { id: m.group.id, label: t(m.group.label) })
          : categoryRow(m.category, toolsOf(m.category.id).length),
      );
      parts.push(categoryRows(rows));
    }
    if (found.length > 0) parts.push(toolList(found, "list", { badge: hiddenBadge, withCat: true }));
    results.replaceChildren(...parts);
  }

  input.addEventListener("input", show);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    // the keyboard's "Go" opens the best matching tool
    if (found.length > 0) go({ name: "tool", id: found[0].id });
    else input.blur();
  });
  clear.addEventListener("click", () => {
    input.value = "";
    show();
    input.focus();
  });

  const bar = el(
    "header",
    { class: "appbar" },
    el(
      "div",
      { class: "appbar-row" },
      el("h1", { class: "sr-only" }, t("nav.search")),
      el("div", { class: "search-field" }, icon("search", 20), input, clear),
    ),
  );
  show();
  return screen(bar, el("main", { class: "content" }, status, results), true);
}
