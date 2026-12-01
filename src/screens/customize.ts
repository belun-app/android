// "Customise Home": for every tool, a switch (show on Home), a favourite toggle and two arrows
// for the order. Changes are saved at once; "Reset Home" returns the defaults.
import { categoryById, orderedTools, type Tool, toolIds } from "../lib/catalog";
import { icon } from "../lib/icons";
import { isHidden, isPinned, move, resetHome, setHidden, setPinned } from "../lib/prefs";
import { el, t } from "../lib/ui";
import { iconButton, note, switchButton, toast, toggleChip } from "../lib/widgets";
import { backBar, screen, tile } from "./parts";

const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function customizeScreen(): HTMLElement {
  const list = el("ul", { class: "cz" });

  /** Redraws the list; `movedId` is the card that was just moved, to keep focus on its arrow. */
  function draw(movedId = "", step = 0): void {
    // FLIP: remember where the cards were, redraw, then let them slide from the old places
    const before = new Map<string, number>();
    for (const item of list.children) {
      before.set((item as HTMLElement).dataset.id ?? "", item.getBoundingClientRect().top);
    }
    const tools = orderedTools();
    list.replaceChildren(...tools.map((tool, i) => card(tool, i === 0, i === tools.length - 1)));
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

  function card(tool: Tool, first: boolean, last: boolean): HTMLLIElement {
    const name = t(tool.title);
    const item = el("li", { class: "cz-card", "data-id": tool.id });
    const sync = (): void => {
      item.classList.toggle("is-hidden", isHidden(tool.id));
    };

    const show = switchButton(t("customize.show", { name }), !isHidden(tool.id), (on) => {
      setHidden(tool.id, !on);
      // hiding a favourite removes the star
      fav.setAttribute("aria-pressed", String(isPinned(tool.id)));
      sync();
    });
    const fav = toggleChip(
      t("customize.fav"),
      isPinned(tool.id),
      (on) => {
        setPinned(tool.id, on);
        // a favourite is always on Home
        show.setAttribute("aria-checked", String(!isHidden(tool.id)));
        sync();
      },
      "",
      "star",
    );
    fav.classList.add("fav");

    const up = iconButton("up", t("customize.up", { name }), "cz-move");
    const down = iconButton("down", t("customize.down", { name }), "cz-move");
    up.disabled = first;
    down.disabled = last;
    up.addEventListener("click", () => {
      if (move(toolIds(), tool.id, -1)) draw(tool.id, -1);
    });
    down.addEventListener("click", () => {
      if (move(toolIds(), tool.id, 1)) draw(tool.id, 1);
    });

    item.append(
      el(
        "div",
        { class: "cz-top" },
        tile(tool.icon),
        el(
          "span",
          { class: "card-text" },
          el("span", { class: "card-title" }, name),
          el("span", { class: "card-cat" }, t(categoryById(tool.category).label)),
        ),
        show,
      ),
      el("div", { class: "cz-actions" }, fav, el("span", { class: "cz-arrows" }, up, down)),
    );
    sync();
    return item;
  }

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
    draw();
    toast(t("customize.resetDone"));
  });
  function disarm(): void {
    clearTimeout(armed);
    armed = 0;
    resetLabel.textContent = t("customize.reset");
    reset.classList.remove("danger");
  }

  draw();
  const main = el("main", { class: "content" }, note(t("customize.intro"), "lead"), list, reset);
  return screen(backBar(t("customize.title")), main);
}
