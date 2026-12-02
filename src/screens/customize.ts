// "Customise Home" (docs/spec-v0.2.md, 4.8), three blocks on one screen: the favourites in
// their order (the only place tools are reordered), the categories (shown or hidden, in what
// order) and every tool grouped by category (shown or hidden, favourite or not). Changes are
// saved at once; "Reset Home" returns the defaults.
import { type Category, categoryIds, orderedCategories, pinnedTools, type Tool, toolIds, toolsOf } from "../lib/catalog";
import { icon } from "../lib/icons";
import {
  isCatHidden,
  isHidden,
  isPinned,
  moveCat,
  movePinned,
  resetHome,
  setCatHidden,
  setHidden,
  setPinned,
} from "../lib/prefs";
import { el, t, toolCount } from "../lib/ui";
import { iconButton, note, switchButton, toast } from "../lib/widgets";
import { backBar, screen, sectionHead, tile } from "./parts";

const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** From this many tools the groups of the Tools block start collapsed. */
const COLLAPSE_FROM = 17;

/** Groups the user opened or closed, kept while the app is open. */
const openGroups = new Map<string, boolean>();

/**
 * Redraws a list of cards with `items`; the cards that moved slide from their old places (FLIP),
 * and focus stays on the arrow that was pressed (`movedId`, `step`).
 */
function redraw(list: HTMLElement, items: HTMLElement[], movedId = "", step = 0): void {
  const before = new Map<string, number>();
  for (const item of list.children) {
    before.set((item as HTMLElement).dataset.id ?? "", item.getBoundingClientRect().top);
  }
  list.replaceChildren(...items);
  if (movedId) {
    const moved = list.querySelector<HTMLElement>(`[data-id="${movedId}"]`);
    const arrows = moved?.querySelectorAll<HTMLButtonElement>(".cz-move") ?? [];
    const arrow = step < 0 ? arrows[0] : arrows[1];
    // at the edge the pressed arrow is disabled now: focus the other one
    (arrow && !arrow.disabled ? arrow : [...arrows].find((a) => !a.disabled))?.focus();
  }
  if (reducedMotion()) return;
  for (const item of list.children) {
    const node = item as HTMLElement;
    const was = before.get(node.dataset.id ?? "");
    if (was === undefined) continue;
    const delta = was - node.getBoundingClientRect().top;
    if (delta === 0) continue;
    node.animate([{ transform: `translateY(${delta}px)` }, { transform: "none" }], {
      duration: 200,
      easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
    });
  }
}

/** Up and down arrows for an item named `name`. */
function arrows(name: string, first: boolean, last: boolean, onMove: (step: -1 | 1) => void): HTMLElement {
  const up = iconButton("up", t("customize.up", { name }), "cz-move");
  const down = iconButton("down", t("customize.down", { name }), "cz-move");
  up.disabled = first;
  down.disabled = last;
  up.addEventListener("click", () => onMove(-1));
  down.addEventListener("click", () => onMove(1));
  return el("span", { class: "cz-arrows" }, up, down);
}

/** A star toggle for one tool. */
function starToggle(tool: Tool, onChange: (on: boolean) => void): HTMLButtonElement {
  const star = iconButton("star", t("customize.fav", { name: t(tool.title) }), "star");
  star.setAttribute("aria-pressed", String(isPinned(tool.id)));
  star.addEventListener("click", () => {
    const on = star.getAttribute("aria-pressed") !== "true";
    star.setAttribute("aria-pressed", String(on));
    onChange(on);
  });
  return star;
}

export function customizeScreen(): HTMLElement {
  const favList = el("ul", { class: "cz" });
  const catList = el("ul", { class: "cz" });
  /** Brings a tool's row in the Tools block up to date (switch and star). */
  const rowSyncs = new Map<string, () => void>();

  function drawFavs(movedId = "", step = 0): void {
    const favs = pinnedTools();
    if (favs.length === 0) {
      favList.replaceChildren(el("li", { class: "cz-empty" }, note(t("customize.favsEmpty"))));
      return;
    }
    const items = favs.map((tool, i) => {
      const name = t(tool.title);
      const unstar = iconButton("star", t("customize.unfav", { name }), "star");
      unstar.setAttribute("aria-pressed", "true");
      unstar.addEventListener("click", () => {
        setPinned(tool.id, false);
        drawFavs();
        rowSyncs.get(tool.id)?.();
      });
      const move = arrows(name, i === 0, i === favs.length - 1, (s) => {
        if (movePinned(toolIds(), tool.id, s)) drawFavs(tool.id, s);
      });
      return el(
        "li",
        { class: "cz-row", "data-id": tool.id },
        tile(tool.icon, 18, "tile small"),
        el("span", { class: "cz-name" }, name),
        move,
        unstar,
      );
    });
    redraw(favList, items, movedId, step);
  }

  function drawCats(movedId = "", step = 0): void {
    const cats = orderedCategories();
    const shown = cats.map((c) => c.id);
    const items = cats.map((cat, i) => {
      const name = t(cat.label);
      const item = el("li", { class: "cz-row", "data-id": cat.id });
      const sync = (): void => {
        item.classList.toggle("is-hidden", isCatHidden(cat.id));
      };
      const show = switchButton(t("customize.show", { name }), !isCatHidden(cat.id), (on) => {
        setCatHidden(cat.id, !on);
        sync();
      });
      const move = arrows(name, i === 0, i === cats.length - 1, (s) => {
        if (moveCat(categoryIds(), shown, cat.id, s)) drawCats(cat.id, s);
      });
      item.append(
        tile(cat.icon, 18, "tile small"),
        el("span", { class: "cz-name" }, name),
        move,
        show,
      );
      sync();
      return item;
    });
    redraw(catList, items, movedId, step);
  }

  function toolRow(tool: Tool): HTMLElement {
    const name = t(tool.title);
    const item = el("li", { class: "cz-row" });
    const sync = (): void => {
      show.setAttribute("aria-checked", String(!isHidden(tool.id)));
      star.setAttribute("aria-pressed", String(isPinned(tool.id)));
      item.classList.toggle("is-hidden", isHidden(tool.id));
    };
    const show = switchButton(t("customize.show", { name }), !isHidden(tool.id), (on) => {
      // hiding a favourite removes the star
      setHidden(tool.id, !on);
      sync();
      drawFavs();
    });
    const star = starToggle(tool, (on) => {
      // a favourite is always shown
      setPinned(tool.id, on);
      sync();
      drawFavs();
    });
    rowSyncs.set(tool.id, sync);
    item.append(tile(tool.icon, 18, "tile small"), el("span", { class: "cz-name" }, name), star, show);
    sync();
    return item;
  }

  function toolGroup(cat: Category, collapsed: boolean): HTMLElement {
    const tools = toolsOf(cat.id);
    const id = `cz-${cat.id}`;
    const open = openGroups.get(cat.id) ?? !collapsed;
    const list = el("ul", { class: "cz cz-tools", id });
    list.append(...tools.map(toolRow));
    list.hidden = !open;
    const head = el(
      "button",
      { class: "cz-group", type: "button", "aria-expanded": String(open), "aria-controls": id },
      el("span", { class: "cz-name" }, t(cat.label)),
      el("span", { class: "cz-count" }, toolCount(tools.length)),
      icon("down", 20),
    );
    head.addEventListener("click", () => {
      const next = head.getAttribute("aria-expanded") !== "true";
      head.setAttribute("aria-expanded", String(next));
      list.hidden = !next;
      openGroups.set(cat.id, next);
    });
    return el("div", { class: "cz-block" }, head, list);
  }

  const collapsed = toolIds().length >= COLLAPSE_FROM;
  const toolsBlock = el("div", { class: "cz-groups" });
  toolsBlock.append(...orderedCategories().map((c) => toolGroup(c, collapsed)));

  const reset = el("button", { class: "btn", type: "button" }, icon("reset", 18));
  const resetLabel = el("span", {}, t("customize.reset"));
  reset.append(resetLabel);
  let armed = 0;
  reset.addEventListener("click", () => {
    if (!armed) {
      // the first tap only arms the button, so a slip of the thumb does not wipe the setup
      resetLabel.textContent = t("customize.resetConfirm");
      reset.classList.add("danger");
      armed = window.setTimeout(disarm, 3000);
      return;
    }
    disarm();
    resetHome();
    drawFavs();
    drawCats();
    for (const sync of rowSyncs.values()) sync();
    toast(t("customize.resetDone"));
  });
  function disarm(): void {
    clearTimeout(armed);
    armed = 0;
    resetLabel.textContent = t("customize.reset");
    reset.classList.remove("danger");
  }

  drawFavs();
  drawCats();
  const main = el(
    "main",
    { class: "content" },
    note(t("customize.intro"), "lead"),
    sectionHead(t("home.favourites")),
    favList,
    sectionHead(t("home.categories")),
    catList,
    sectionHead(t("customize.tools")),
    toolsBlock,
    reset,
  );
  return screen(backBar(t("customize.title")), main);
}
