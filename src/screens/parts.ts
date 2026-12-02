// Pieces shared by the screens: the screen frame, title bars, tool and category cards, sections,
// list rows, the "Online" badge.
import { type Category, categoryOf, type Tool } from "../lib/catalog";
import { icon, type IconName } from "../lib/icons";
import { back, go } from "../lib/router";
import { el, t, toolCount } from "../lib/ui";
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

export function tile(name: IconName, size = 22, cls = "tile"): HTMLElement {
  return el("span", { class: cls }, icon(name, size));
}

/**
 * "Online": the tool needs the network (spec 5.3). Information, not a warning, so it is grey.
 * `short` is the globe alone, for compact cards.
 */
export function onlineBadge(short = false): HTMLElement {
  const badge = el("span", { class: short ? "badge online short" : "badge online" }, icon("globe", 14));
  if (!short) badge.append(el("span", { "aria-hidden": "true" }, t("net.badge")));
  badge.append(el("span", { class: "sr-only" }, `, ${t("net.badgeLabel")}`));
  return badge;
}

export interface ListOptions {
  /** Cards come in one after another. */
  stagger?: boolean;
  /** A text badge on the right ("hidden" in search). */
  badge?: (tool: Tool) => string;
  /** List rows show the category name as their third line. */
  withCat?: boolean;
}

/** A card that opens a tool. One markup for both layouts; styles.css shows what fits. */
export function toolCard(tool: Tool, badge = ""): HTMLLIElement {
  const text = el(
    "span",
    { class: "card-text" },
    el("span", { class: "card-title" }, t(tool.title)),
    el("span", { class: "card-desc" }, t(tool.desc)),
    el("span", { class: "card-cat" }, t(categoryOf(tool).label)),
  );
  const card = el("button", { class: "card", type: "button" }, tile(tool.icon), text);
  if (tool.network) card.append(onlineBadge());
  if (badge) card.append(el("span", { class: "badge" }, badge));
  card.addEventListener("click", () => go({ name: "tool", id: tool.id }));
  return el("li", {}, card);
}

/** A list of tool cards in the grid or list layout. */
export function toolList(tools: readonly Tool[], layout: "grid" | "list", opts: ListOptions = {}): HTMLUListElement {
  const cls = ["tools", layout, opts.stagger ? "stagger" : "", opts.withCat ? "with-cat" : ""];
  const list = el("ul", { class: cls.filter(Boolean).join(" ") });
  for (const tool of tools) list.append(toolCard(tool, opts.badge?.(tool) ?? ""));
  if (opts.stagger) staggerItems(list);
  return list;
}

/** Numbers the items of every staggered list inside `root`, so the first ten rise one by one. */
export function staggerItems(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>(".stagger > li").forEach((item, i) => {
    item.style.setProperty("--i", String(Math.min(i, 9)));
  });
}

/** Favourites and recent tools: 56 px cards with a small tile and the name. */
export function compactList(tools: readonly Tool[], row = false): HTMLUListElement {
  const list = el("ul", { class: row ? "tools compact row" : "tools compact" });
  for (const tool of tools) {
    const card = el(
      "button",
      { class: "card compact-card", type: "button" },
      tile(tool.icon, 18, "tile small"),
      el("span", { class: "card-title" }, t(tool.title)),
    );
    if (tool.network) card.append(onlineBadge(true));
    card.addEventListener("click", () => go({ name: "tool", id: tool.id }));
    list.append(el("li", {}, card));
  }
  return list;
}

/** Names of tools as one line: "Screen test, speaker cleaner, vibration test". */
function names(tools: readonly Tool[]): string {
  return tools
    .map((tool, i) => {
      const name = t(tool.title);
      // lower-case later names, but not ones that start with an abbreviation (JSON, QR, UUID)
      const word = name.split(" ")[0] ?? "";
      return i > 0 && word.slice(1) === word.slice(1).toLowerCase() ? name[0].toLowerCase() + name.slice(1) : name;
    })
    .join(", ");
}

/**
 * A category on Home. The second line is the count, the tool's name when there is one tool (a
 * tap then opens the tool), or, for the wide card, the names of the first three tools.
 */
export function categoryCard(cat: Category, tools: readonly Tool[], wide: boolean): HTMLLIElement {
  const only = tools.length === 1 ? tools[0] : undefined;
  const second = wide ? names(tools.slice(0, 3)) : only ? t(only.title) : toolCount(tools.length);
  const card = el(
    "button",
    { class: wide ? "cat-card wide" : "cat-card", type: "button" },
    tile(cat.icon),
    el(
      "span",
      { class: "card-text" },
      el("span", { class: "card-title" }, t(cat.label)),
      el("span", { class: "card-desc" }, second),
    ),
  );
  if (wide) card.append(icon("chevron", 20));
  card.addEventListener("click", () =>
    go(only ? { name: "tool", id: only.id } : { name: "category", id: cat.id }),
  );
  return el("li", { class: wide ? "wide" : "" }, card);
}

/** A category (or one of its sub-sections) as a list row: icon, name, count. */
export function categoryRow(cat: Category, count: number, section?: { id: string; label: string }): HTMLLIElement {
  const text = el(
    "span",
    { class: "card-text" },
    el("span", { class: "card-title" }, section ? section.label : t(cat.label)),
    el("span", { class: "card-desc" }, section ? `${t(cat.label)} · ${toolCount(count)}` : toolCount(count)),
  );
  const card = el("button", { class: "card", type: "button" }, tile(cat.icon), text, icon("chevron", 20));
  card.addEventListener("click", () => go({ name: "category", id: cat.id, section: section?.id }));
  return el("li", {}, card);
}

/** A bordered 56 px row: a label, a count and a chevron ("All tools 138 ›"). */
export function rowLink(label: string, count: string, onClick: () => void): HTMLButtonElement {
  const row = el(
    "button",
    { class: "row-link", type: "button" },
    el("span", { class: "row-link-label" }, label),
    el("span", { class: "row-link-count" }, count),
    icon("chevron", 20),
  );
  row.addEventListener("click", onClick);
  return row;
}

/** A small uppercase heading, as on the site, with an optional action on the right. */
export function sectionHead(title: string, action?: HTMLElement): HTMLElement {
  const head = el("div", { class: "section-head" }, el("h2", { class: "section" }, title));
  if (action) head.append(action);
  return head;
}

/** "Customise" next to a heading. */
export function customizeButton(label: string = t("home.customize")): HTMLButtonElement {
  const btn = el("button", { class: "link-btn", type: "button" }, icon("sliders", 18), label);
  btn.addEventListener("click", () => go({ name: "customize" }));
  return btn;
}

/** The quiet last line of a list that leads to Customise ("Hidden tools: 2"). */
export function hiddenFoot(text: string): HTMLElement {
  const more = el("button", { class: "link-btn quiet", type: "button" }, text);
  more.addEventListener("click", () => go({ name: "customize" }));
  return el("div", { class: "home-foot" }, more);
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
