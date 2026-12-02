// Home: the brand, a shortcut to search, category chips and the tools. Favourites come first;
// hidden tools are not shown (they stay in search and in "Customise").
import { brandMark } from "../lib/brand";
import { CATEGORIES, type CategoryId, categoryById, pinnedTools, type Tool, visibleTools } from "../lib/catalog";
import { icon } from "../lib/icons";
import { isPinned, prefs } from "../lib/prefs";
import { go, tab } from "../lib/router";
import { el, t } from "../lib/ui";
import { type Choice, chipRow } from "../lib/widgets";
import { screen, sectionHead, tile, toolList } from "./parts";

type Filter = CategoryId | "all";

// kept while the app is open, so coming back from a tool returns to the same category
let filter: Filter = "all";
// Home's cards rise one after another the first time Home is shown (under the launch story they
// wait for its handover, see lib/launch.ts)
let shown = false;

function customizeButton(label: string): HTMLButtonElement {
  const btn = el("button", { class: "link-btn", type: "button" }, icon("sliders", 18), label);
  btn.addEventListener("click", () => go({ name: "customize" }));
  return btn;
}

function body(stagger: boolean): HTMLElement {
  const box = el("div", { class: "home-body" });
  const visible = visibleTools();
  const hiddenCount = prefs.hidden.length;

  if (visible.length === 0) {
    box.append(
      el(
        "div",
        { class: "empty" },
        tile("grid", 26),
        el("p", { class: "empty-title" }, t("home.emptyTitle")),
        el("p", {}, t("home.emptyText")),
        customizeButton(t("home.customize")),
      ),
    );
    return box;
  }

  if (filter === "all") {
    const pinned = pinnedTools();
    const rest = visible.filter((x) => !isPinned(x.id));
    if (pinned.length > 0) {
      box.append(sectionHead(t("home.favourites")), toolList(pinned, prefs.layout, stagger));
    }
    if (rest.length > 0) {
      box.append(
        sectionHead(t("home.allTools"), customizeButton(t("home.customize"))),
        toolList(rest, prefs.layout, stagger),
      );
    } else {
      box.append(el("div", { class: "home-foot" }, customizeButton(t("home.customize"))));
    }
    if (hiddenCount > 0) {
      const more = el("button", { class: "link-btn quiet", type: "button" }, t("home.hidden", { n: hiddenCount }));
      more.addEventListener("click", () => go({ name: "customize" }));
      box.append(el("div", { class: "home-foot" }, more));
    }
    return box;
  }

  const inCategory = visible.filter((x) => x.category === filter);
  box.append(
    sectionHead(t(categoryById(filter).label)),
    toolList(inCategory, prefs.layout, stagger),
  );
  return box;
}

/** Chips for the categories that have something to show; none when there is nothing to choose. */
function categoryChips(visible: readonly Tool[], onChange: (id: Filter) => void): HTMLElement | null {
  const present = CATEGORIES.filter((c) => visible.some((x) => x.category === c.id));
  if (present.length < 2) return null;
  const choices: Choice<Filter>[] = [
    { id: "all", label: t("home.all"), icon: "grid" },
    ...present.map((c) => ({ id: c.id, label: t(c.label), icon: c.icon })),
  ];
  return chipRow<Filter>(t("home.filter"), choices, filter, onChange, "chips scroll");
}

export function homeScreen(): HTMLElement {
  const visible = visibleTools();
  // the chosen category may have been emptied in "Customise"
  if (filter !== "all" && !visible.some((x) => x.category === filter)) filter = "all";

  // the still "b": the launch overlay tells the story; a tap replays it here
  const mark = brandMark(30, false, "belunHomeHit");
  const firstShow = !shown;
  shown = true;

  const bar = el(
    "header",
    { class: "appbar" },
    el("div", { class: "appbar-row" }, el("div", { class: "brand" }, mark, el("h1", {}, t("app.title")))),
  );

  const search = el("button", { class: "search-pill", type: "button" }, icon("search", 20), t("home.search"));
  search.addEventListener("click", () => tab("search"));

  let content = body(firstShow);
  const chips = categoryChips(visible, (id) => {
    filter = id;
    const next = body(true);
    content.replaceWith(next);
    content = next;
  });

  const main = el("main", { class: "content" }, el("p", { class: "tagline" }, t("app.tagline")), search);
  if (chips) main.append(chips);
  main.append(content);
  return screen(bar, main, true);
}
