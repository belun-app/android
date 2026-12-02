// Home: the user's tools. Favourites first, in the user's order, then every other tool that is
// not hidden, by weight and use (rank() in lib/catalog.ts); as tiles or as a list (Settings). Browsing by category is
// the Catalogue tab; hidden tools stay there, in Search and in Customise.
import { t } from "../i18n";
import { brandMark } from "../lib/brand";
import { otherTools, pinnedTools, toolIds } from "../lib/catalog";
import { prefs } from "../lib/prefs";
import { el } from "../lib/ui";
import { customizeButton, hiddenFoot, screen, sectionHead, staggerItems, tile, toolList } from "./parts";

// Home's cards rise one after another the first time Home is shown (on a cold start they wait
// under the native splash and rise as it fades out, see lib/intro.ts)
let shown = false;

function body(stagger: boolean): HTMLElement {
  const box = el("div", { class: "home-body" });
  const pinned = pinnedTools();
  const rest = otherTools();
  const hiddenCount = toolIds().length - pinned.length - rest.length;

  if (pinned.length === 0 && rest.length === 0) {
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

  // headings only when there are favourites: without them Home is one plain list
  if (pinned.length > 0) {
    box.append(sectionHead(t("home.favourites")), toolList(pinned, prefs.layout, { stagger }));
    if (rest.length > 0) box.append(sectionHead(t("home.others")));
  }
  if (rest.length > 0) box.append(toolList(rest, prefs.layout, { stagger }));

  if (hiddenCount > 0) box.append(hiddenFoot(t("home.hidden", { n: hiddenCount })));
  if (stagger) staggerItems(box);
  return box;
}

export function homeScreen(): HTMLElement {
  // the still "b": the native splash tells the story; a tap replays it here
  const mark = brandMark(30, false, "belunHomeHit");
  const stagger = !shown;
  shown = true;

  // the name and, under it, the tagline: one line each at 360 dp in both languages
  const bar = el(
    "header",
    { class: "appbar" },
    el(
      "div",
      { class: "appbar-row" },
      el(
        "div",
        { class: "brand" },
        mark,
        el("div", { class: "brand-text" }, el("h1", {}, t("app.title")), el("p", { class: "brand-sub" }, t("app.tagline"))),
      ),
    ),
  );

  const main = el("main", { class: "content home" }, body(stagger));
  return screen(bar, main, true);
}
