// The Catalogue tab: the categories, named as on belun.app, each with its icon and the number of
// its tools; a tap opens the category's list (screens/category.ts). Only categories that have
// tools in this build are listed. Every tool is here, hidden ones too: hiding is about Home.
import { t } from "../i18n";
import { catalogCategories, toolsOf } from "../lib/catalog";
import { el } from "../lib/ui";
import { categoryRow, screen, staggerItems, titleBar } from "./parts";

export function catalogScreen(stagger: boolean): HTMLElement {
  const list = el("ul", { class: stagger ? "tools list stagger" : "tools list" });
  for (const cat of catalogCategories()) list.append(categoryRow(cat, toolsOf(cat.id).length));
  if (stagger) staggerItems(list);
  const main = el("main", { class: "content" }, list);
  return screen(titleBar(t("nav.catalog")), main, true);
}
