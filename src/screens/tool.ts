// The frame every tool shares: back, the title, the favourite star, and the tool's own body.
// The body ends the same way in every tool: the privacy line and "Same tool on belun.app".
import type { Tool } from "../lib/catalog";
import { addRecent, isPinned, setPinned } from "../lib/prefs";
import { el, t } from "../lib/ui";
import { iconButton, toast } from "../lib/widgets";
import { backBar, screen } from "./parts";

export function toolScreen(tool: Tool): HTMLElement {
  addRecent(tool.id);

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
  return screen(backBar(t(tool.title), star), body);
}
