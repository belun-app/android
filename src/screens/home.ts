// Home: the brand, a shortcut to search, favourites, recent tools, the categories and all tools
// (docs/spec-v0.2.md, 4.4). Hidden tools and categories are not shown (they stay in search and
// in "Customise").
import { brandMark } from "../lib/brand";
import {
  homeCategories,
  isShown,
  pinnedTools,
  shownIn,
  shownTools,
  smallCatalogue,
  type Tool,
  toolById,
  toolIds,
} from "../lib/catalog";
import { icon } from "../lib/icons";
import { isPinned, prefs } from "../lib/prefs";
import { go, tab } from "../lib/router";
import { el, t } from "../lib/ui";
import {
  categoryCard,
  compactList,
  customizeButton,
  hiddenFoot,
  rowLink,
  screen,
  sectionHead,
  staggerItems,
  tile,
  toolList,
} from "./parts";

// Home's cards rise one after another the first time Home is shown (under the launch story they
// wait for its handover, see lib/launch.ts)
let shown = false;

function body(stagger: boolean): HTMLElement {
  const box = el("div", { class: "home-body" });
  const visible = shownTools();
  const hiddenCount = toolIds().length - visible.length;

  if (visible.length === 0) {
    box.append(
      el(
        "div",
        { class: "empty" },
        tile("grid", 26),
        el("p", { class: "empty-title" }, t("home.emptyTitle")),
        el("p", {}, t("home.emptyText")),
        customizeButton(),
      ),
    );
    return box;
  }

  const small = smallCatalogue();
  const pinned = pinnedTools();
  if (pinned.length > 0) {
    const list = compactList(pinned);
    if (stagger) list.classList.add("stagger");
    box.append(sectionHead(t("home.favourites")), list);
  }

  // recent tools that are not favourites; in a small catalogue every tool is on Home anyway
  if (!small) {
    const recent = prefs.recent
      .map(toolById)
      .filter((x): x is Tool => x !== undefined && isShown(x) && !isPinned(x.id));
    if (recent.length > 0) box.append(sectionHead(t("search.recent")), compactList(recent, true));
  }

  const cats = homeCategories();
  if (cats.length > 0) {
    const grid = el("ul", { class: stagger ? "cats stagger" : "cats" });
    // Phone check is a wide card while it leads the list
    cats.forEach((cat, i) => grid.append(categoryCard(cat, shownIn(cat.id), i === 0 && cat.id === "phone")));
    box.append(sectionHead(t("home.categories"), customizeButton()), grid);
  }

  if (small) {
    const rest = visible.filter((x) => !isPinned(x.id));
    if (rest.length > 0) {
      box.append(sectionHead(t("home.allTools")), toolList(rest, prefs.layout, { stagger }));
    }
  } else {
    box.append(rowLink(t("home.allTools"), String(visible.length), () => go({ name: "all" })));
  }

  if (cats.length === 0) box.append(el("div", { class: "home-foot" }, customizeButton()));
  if (hiddenCount > 0) box.append(hiddenFoot(t("home.hidden", { n: hiddenCount })));
  if (stagger) staggerItems(box);
  return box;
}

export function homeScreen(): HTMLElement {
  // the still "b": the launch overlay tells the story; a tap replays it here
  const mark = brandMark(30, false, "belunHomeHit");
  const stagger = !shown;
  shown = true;

  const bar = el(
    "header",
    { class: "appbar" },
    el("div", { class: "appbar-row" }, el("div", { class: "brand" }, mark, el("h1", {}, t("app.title")))),
  );

  const search = el("button", { class: "search-pill", type: "button" }, icon("search", 20), t("home.search"));
  search.addEventListener("click", () => tab("search"));

  const main = el(
    "main",
    { class: "content" },
    el("p", { class: "tagline" }, t("app.tagline")),
    search,
    body(stagger),
  );
  return screen(bar, main, true);
}
