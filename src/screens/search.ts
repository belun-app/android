// Search: the field stays at the top, results change on every keystroke. With an empty field
// it shows recently opened tools and then all of them, so the screen is never blank.
import { orderedTools, type Tool, toolById } from "../lib/catalog";
import { icon } from "../lib/icons";
import { isHidden, prefs } from "../lib/prefs";
import { go } from "../lib/router";
import { searchTools } from "../lib/search";
import { el, t } from "../lib/ui";
import { iconButton } from "../lib/widgets";
import { screen, sectionHead, tile, toolList } from "./parts";

// kept while the app is open: "back" from a tool returns to the same results
let query = "";

const hiddenBadge = (tool: Tool): string => (isHidden(tool.id) ? t("search.hidden") : "");

export function searchScreen(): HTMLElement {
  const input = el("input", {
    id: "search-input",
    class: "search-input",
    type: "search",
    placeholder: t("search.placeholder"),
    "aria-label": t("home.search"),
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

  function show(): void {
    query = input.value;
    const q = query.trim();
    clear.hidden = query === "";
    if (!q) {
      found = [];
      status.textContent = "";
      const recent = prefs.recent.map(toolById).filter((x): x is Tool => x !== undefined);
      const parts: HTMLElement[] = [];
      if (recent.length > 0) {
        parts.push(sectionHead(t("search.recent")), toolList(recent, "list", false, hiddenBadge));
      }
      parts.push(sectionHead(t("home.allTools")), toolList(orderedTools(), "list", false, hiddenBadge));
      results.replaceChildren(...parts);
      return;
    }
    found = searchTools(q);
    status.textContent = t("search.count", { n: found.length });
    if (found.length === 0) {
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
    results.replaceChildren(toolList(found, "list", false, hiddenBadge));
  }

  input.addEventListener("input", show);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    // the keyboard's "Go" opens the best match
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
