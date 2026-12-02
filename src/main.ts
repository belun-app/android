// The app shell: one screen at a time inside #app, the bottom bar with four tabs (Home, Catalogue,
// Search, Settings), and the transition between screens. Design notes: docs/design.md.
import "./styles.css";
import { applyDocumentLocale, type Key, t } from "./i18n";
import { categoryById, toolById, toolsOf } from "./lib/catalog";
import { icon, type IconName } from "./lib/icons";
import { intro } from "./lib/intro";
import { refreshUsageSnapshot } from "./lib/prefs";
import { current, type Motion, type Route, routeKey, start, tab, type TabName } from "./lib/router";
import { shellReady } from "./lib/shell";
import { applyTheme } from "./lib/theme";
import { el } from "./lib/ui";
import { aboutScreen } from "./screens/about";
import { catalogScreen } from "./screens/catalog";
import { categoryScreen } from "./screens/category";
import { customizeScreen } from "./screens/customize";
import { homeScreen } from "./screens/home";
import { searchScreen } from "./screens/search";
import { settingsScreen } from "./screens/settings";
import { toolScreen } from "./screens/tool";

const TABS: { name: TabName; label: Key; icon: IconName }[] = [
  { name: "home", label: "nav.home", icon: "home" },
  { name: "catalog", label: "nav.catalog", icon: "grid" },
  { name: "search", label: "nav.search", icon: "search" },
  { name: "settings", label: "nav.settings", icon: "settings" },
];

const root = document.documentElement;
applyDocumentLocale();
applyTheme();

const app = document.getElementById("app") as HTMLElement;
const host = el("div", { class: "screens" });
const tabbar = el("nav", { class: "tabbar", "aria-label": t("nav.label") });
const tabButtons = new Map<TabName, HTMLButtonElement>();
for (const item of TABS) {
  const btn = el(
    "button",
    { class: "tab", type: "button" },
    el("span", { class: "tab-pill" }, icon(item.icon, 22)),
    el("span", { class: "tab-label" }, t(item.label)),
  );
  btn.addEventListener("click", () => tab(item.name));
  tabButtons.set(item.name, btn);
  tabbar.append(btn);
}
app.append(host, tabbar);

/** Where each screen was scrolled to, so "back" returns to the same place. */
const scrolls = new Map<string, number>();
let shownKey = "";

function build(route: Route, motion: Motion): { node: HTMLElement; tabName: TabName | null } {
  if (route.name === "tool") {
    const tool = toolById(route.id ?? "");
    // opened now: not when returned to with Back, nor drawn again by a reload ("none", the
    // language switch), so neither counts as an open
    if (tool) return { node: toolScreen(tool, motion !== "back" && motion !== "none"), tabName: null };
  }
  // a category belongs to Catalogue: its tab stays current; rows rise on the way in
  if (route.name === "category") {
    const cat = categoryById(route.id ?? "");
    const section = route.section;
    const known = !section || section === "other" || cat?.sections.some((s) => s.id === section);
    if (cat && known && toolsOf(cat.id).length > 0) {
      return { node: categoryScreen(cat, section, motion), tabName: "catalog" };
    }
  }
  if (route.name === "catalog") return { node: catalogScreen(motion !== "back"), tabName: "catalog" };
  if (route.name === "search") return { node: searchScreen(), tabName: "search" };
  if (route.name === "settings") return { node: settingsScreen(), tabName: "settings" };
  if (route.name === "customize") return { node: customizeScreen(), tabName: null };
  if (route.name === "about") return { node: aboutScreen(), tabName: null };
  return { node: homeScreen(), tabName: "home" }; // also an unknown tool, category or section
}

function render(route: Route, motion: Motion): void {
  if (shownKey) scrolls.set(shownKey, window.scrollY);
  shownKey = routeKey(route);

  const { node, tabName } = build(route, motion);
  if (motion !== "none") node.classList.add(`enter-${motion}`);
  host.replaceChildren(node);

  tabbar.hidden = tabName === null;
  for (const [name, btn] of tabButtons) {
    if (name === tabName) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  }

  window.scrollTo(0, motion === "back" ? (scrolls.get(shownKey) ?? 0) : 0);
  // a category opened at one of its sub-sections
  if (motion !== "back") node.querySelector("[data-scroll-target]")?.scrollIntoView({ block: "start" });

  // Going forward into Search puts the cursor in the field (this runs inside the tap, so the
  // keyboard opens). Otherwise focus moves to the new screen, so a screen reader starts from
  // its top; coming back to Search does not reopen the keyboard.
  const wanted = motion === "back" ? null : node.querySelector<HTMLElement>("[data-autofocus]");
  (wanted ?? node).focus({ preventScroll: true });
}

// The bottom bar would sit on top of the keyboard and take a third of what is left of the
// screen, so it is hidden while the keyboard is open (the window gets much shorter).
let fullHeight = window.innerHeight;
let lastWidth = window.innerWidth;
window.addEventListener("resize", () => {
  if (window.innerWidth !== lastWidth) {
    lastWidth = window.innerWidth; // rotated: measure again
    fullHeight = window.innerHeight;
  }
  fullHeight = Math.max(fullHeight, window.innerHeight);
  root.classList.toggle("kb", window.innerHeight < fullHeight - 120);
});

start(render);

// The order of the tools follows the usage as it was when the app started, so it does not shift
// while the app is open (lib/prefs.ts). Back after 30 minutes or more in the background counts as
// a new start: the order catches up with what was opened, and Home, if it is on screen, is drawn
// again in the new order.
const AWAY_MS = 30 * 60_000;
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    hiddenAt = Date.now();
    return;
  }
  if (hiddenAt && Date.now() - hiddenAt >= AWAY_MS) {
    refreshUsageSnapshot();
    if (current().name === "home") render(current(), "none");
  }
  hiddenAt = 0;
});

// The native splash plays the launch story and leaves once Home is drawn; the "b" then flies into
// Home's bar with the name and Home's cards rise (src/lib/intro.ts). If anything goes wrong
// there, Home shows as it is and the splash is still told to go.
try {
  intro(current().name === "home");
} catch {
  root.classList.remove("intro", "intro-wait", "intro-fly", "fly-hold");
  document.querySelector(".launch")?.remove();
  void shellReady();
}
