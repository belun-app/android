// A category (docs/spec-v0.2.md, 4.5) and All tools: list rows with descriptions, grouped under
// sub-section headings from 9 visible tools, with jump chips from 25. Both belong to Home: the
// bottom bar stays, with the Home tab current.
import { type Category, groupTools, isShown, shownTools, toolsOf } from "../lib/catalog";
import { el, locale, t } from "../lib/ui";
import { backBar, customizeButton, hiddenFoot, screen, sectionHead, staggerItems, tile, toolList } from "./parts";

/** From this many visible tools a category gets a row of chips that jump to its headings. */
const JUMP_CHIPS = 25;

const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

function jumpChips(groups: readonly { id: string; label: string }[]): HTMLElement {
  const row = el("nav", { class: "chips scroll", "aria-label": t("cat.jump") });
  for (const g of groups) {
    const chip = el("button", { class: "chip", type: "button" }, g.label);
    chip.addEventListener("click", () => {
      document.getElementById(`sec-${g.id}`)?.scrollIntoView({
        behavior: reducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    });
    row.append(chip);
  }
  return row;
}

/** `section` is scrolled to when the screen opens (main.ts looks for data-scroll-target). */
export function categoryScreen(cat: Category, section: string | undefined, stagger: boolean): HTMLElement {
  const all = toolsOf(cat.id);
  const tools = all.filter(isShown);
  const main = el("main", { class: "content" });

  if (tools.length === 0) {
    main.append(
      el(
        "div",
        { class: "empty" },
        tile(cat.icon, 26),
        el("p", { class: "empty-title" }, t("cat.allHidden")),
        el("p", {}, t("cat.allHiddenText")),
        customizeButton(),
      ),
    );
    return screen(backBar(t(cat.label)), main, true);
  }

  const groups = groupTools(cat, tools);
  const body = el("div", { class: "home-body" });
  if (!groups) {
    body.append(toolList(tools, "list", { stagger }));
  } else {
    const named = groups.map((g) => ({ ...g, label: t(g.label) }));
    if (tools.length >= JUMP_CHIPS) body.append(jumpChips(named));
    for (const g of named) {
      const head = sectionHead(g.label);
      head.id = `sec-${g.id}`;
      if (g.id === section) head.dataset.scrollTarget = "";
      body.append(head, toolList(g.tools, "list", { stagger }));
    }
  }
  const hidden = all.length - tools.length;
  if (hidden > 0) body.append(hiddenFoot(t("cat.hiddenHere", { n: hidden })));
  if (stagger) staggerItems(body);
  main.append(body);
  return screen(backBar(t(cat.label)), main, true);
}

/** Every visible tool, A to Z, with its category on each row (for a catalogue too big for Home). */
export function allToolsScreen(stagger: boolean): HTMLElement {
  const collator = new Intl.Collator(locale);
  const tools = shownTools().sort((a, b) => collator.compare(t(a.title), t(b.title)));
  const main = el("main", { class: "content" }, toolList(tools, "list", { stagger, withCat: true }));
  return screen(backBar(t("home.allTools")), main, true);
}
