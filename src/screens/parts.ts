// Pieces shared by the screens: the screen frame, title bars, tool cards, sections, list rows.
import { categoryById, type Tool } from "../lib/catalog";
import { icon, type IconName } from "../lib/icons";
import { back, go } from "../lib/router";
import { el, t } from "../lib/ui";
import { iconButton } from "../lib/widgets";

/** A whole screen: a sticky bar and the content. `tabs` leaves room for the bottom bar. */
export function screen(bar: HTMLElement, content: HTMLElement, tabs = false): HTMLElement {
  return el("div", { class: tabs ? "screen has-tabs" : "screen", tabindex: "-1" }, bar, content);
}

/** Title bar of a tab screen. */
export function titleBar(title: string): HTMLElement {
  return el("header", { class: "appbar" }, el("div", { class: "appbar-row" }, el("h1", {}, title)));
}

/** Title bar of an inner screen: back, the title and, optionally, one action on the right. */
export function backBar(title: string, action?: HTMLElement): HTMLElement {
  const backBtn = iconButton("back", t("back"));
  backBtn.addEventListener("click", back);
  const row = el("div", { class: "appbar-row inner" }, backBtn, el("h1", {}, title));
  if (action) row.append(action);
  return el("header", { class: "appbar" }, row);
}

export function tile(name: IconName, size = 22): HTMLElement {
  return el("span", { class: "tile" }, icon(name, size));
}

/** A card that opens a tool. One markup for both Home layouts; styles.css shows what fits. */
export function toolCard(tool: Tool, badge = ""): HTMLLIElement {
  const text = el(
    "span",
    { class: "card-text" },
    el("span", { class: "card-title" }, t(tool.title)),
    el("span", { class: "card-desc" }, t(tool.desc)),
    el("span", { class: "card-cat" }, t(categoryById(tool.category).label)),
  );
  const card = el("button", { class: "card", type: "button" }, tile(tool.icon), text);
  if (badge) card.append(el("span", { class: "badge" }, badge));
  card.addEventListener("click", () => go({ name: "tool", id: tool.id }));
  return el("li", {}, card);
}

/** A list of tool cards. `stagger` lets the cards come in one after another. */
export function toolList(
  tools: readonly Tool[],
  layout: "grid" | "list",
  stagger = false,
  badge: (tool: Tool) => string = () => "",
): HTMLUListElement {
  const list = el("ul", { class: `tools ${layout}${stagger ? " stagger" : ""}` });
  tools.forEach((tool, i) => {
    const item = toolCard(tool, badge(tool));
    if (stagger) item.style.setProperty("--i", String(Math.min(i, 9)));
    list.append(item);
  });
  return list;
}

/** A small uppercase heading, as on the site, with an optional action on the right. */
export function sectionHead(title: string, action?: HTMLElement): HTMLElement {
  const head = el("div", { class: "section-head" }, el("h2", { class: "section" }, title));
  if (action) head.append(action);
  return head;
}

/** A row of a settings group: icon, title, description and what is on the right. */
export function itemRow<K extends "button" | "a" | "div">(
  tag: K,
  attrs: Record<string, string>,
  iconName: IconName,
  title: string,
  desc = "",
  trailing?: Node,
): HTMLElementTagNameMap[K] {
  const text = el("span", { class: "item-text" }, el("span", { class: "item-title" }, title));
  if (desc) text.append(el("span", { class: "item-desc" }, desc));
  const row = el(tag, { class: "item", ...attrs }, tile(iconName, 20), text);
  if (trailing) row.append(trailing);
  return row;
}
