// The frame every tool shares: back, the title, the favourite star, and the tool's own body.
// The body ends the same way in every tool: the privacy line, "Same tool on belun.app" and,
// added here, "More in <category>", the way to the neighbours for someone who came from
// Search or a favourite.
import { t } from "../i18n";
import { categoryOf, type Tool, toolsOf } from "../lib/catalog";
import { icon } from "../lib/icons";
import { addRecent, countOpen, isPinned, setPinned } from "../lib/prefs";
import { go } from "../lib/router";
import { el } from "../lib/ui";
import { iconButton, toast } from "../lib/widgets";
import { backBar, screen } from "./parts";

function moreIn(tool: Tool): HTMLElement | null {
  const cat = categoryOf(tool);
  if (!toolsOf(cat.id).some((x) => x.id !== tool.id)) return null;
  const row = el(
    "button",
    { class: "site-link more-link", type: "button" },
    icon(cat.icon, 20),
    el("span", {}, t("tool.more", { category: t(cat.label) })),
    icon("chevron", 18),
  );
  row.addEventListener("click", () => go({ name: "category", id: cat.id }));
  return row;
}

/** `opened`: the tool is opened now (not returned to with Back), so the open is counted. */
export function toolScreen(tool: Tool, opened = true): HTMLElement {
  addRecent(tool.id);
  if (opened) countOpen(tool.id);

  const star = iconButton("star", "", "star");
  const sync = (): void => {
    const on = isPinned(tool.id);
    star.setAttribute("aria-pressed", String(on));
    star.setAttribute("aria-label", t(on ? "fav.remove" : "fav.add"));
  };
  star.addEventListener("click", () => {
    const on = !isPinned(tool.id);
    setPinned(tool.id, on);
    sync();
    star.classList.remove("pop");
    void star.offsetWidth; // restart the animation on a quick second tap
    star.classList.add("pop");
    toast(t(on ? "fav.added" : "fav.removed"));
  });
  sync();

  const body = el("main", { class: "content tool" });
  tool.render(body);
  const more = moreIn(tool);
  if (more) body.append(more);
  return screen(backBar(t(tool.title), star), body);
}
