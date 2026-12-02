// What the user set up, kept in localStorage on the phone: favourites (in their order), hidden
// tools and categories, the order of the categories on Home, recently opened tools, theme,
// language and the layout of "All tools". Storage can be missing or broken (private mode,
// cleared data): everything falls back to the defaults and the app keeps working, it just
// forgets the choices.

export type ThemeChoice = "system" | "light" | "dark";
export type LangChoice = "system" | "en" | "ru";
export type Layout = "grid" | "list";

export interface Prefs {
  /** Favourites, in the order Home shows them. A favourite is never hidden. */
  pinned: string[];
  /** Tools taken off Home. They stay in search. */
  hidden: string[];
  /** Categories taken off Home. Their tools stay in search and can still be favourites. */
  hiddenCats: string[];
  /** Category ids in the user's order; empty means the default order. */
  catOrder: string[];
  /** Recently opened tools, newest first. */
  recent: string[];
  theme: ThemeChoice;
  lang: LangChoice;
  layout: Layout;
}

const KEY = "belun.prefs.v1";
const MAX_RECENT = 6;

const DEFAULTS: Prefs = {
  pinned: [],
  hidden: [],
  hiddenCats: [],
  catOrder: [],
  recent: [],
  theme: "system",
  lang: "system",
  layout: "grid",
};

function strings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((x): x is string => typeof x === "string"))];
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** The saved choices, and whether they were saved by v0.1 (with a tool order, now dropped). */
function load(): { saved: Prefs; old: boolean } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { saved: { ...DEFAULTS }, old: false };
    const data = JSON.parse(raw) as Record<string, unknown>;
    const pinned = strings(data.pinned);
    // v0.1 kept one order for all tools and showed favourites in it; v0.2 orders favourites
    // only, so they keep the order the user saw
    const order = strings(data.order);
    if (order.length > 0) {
      const at = (id: string): number => (order.includes(id) ? order.indexOf(id) : order.length);
      pinned.sort((a, b) => at(a) - at(b));
    }
    return {
      saved: {
        pinned,
        hidden: strings(data.hidden).filter((id) => !pinned.includes(id)),
        hiddenCats: strings(data.hiddenCats),
        catOrder: strings(data.catOrder),
        recent: strings(data.recent).slice(0, MAX_RECENT),
        theme: oneOf(data.theme, ["system", "light", "dark"], "system"),
        lang: oneOf(data.lang, ["system", "en", "ru"], "system"),
        layout: oneOf(data.layout, ["grid", "list"], "grid"),
      },
      old: "order" in data,
    };
  } catch {
    return { saved: { ...DEFAULTS }, old: false };
  }
}

const loaded = load();
export const prefs: Prefs = loaded.saved;

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // storage is full or blocked: the choice lasts until the app is closed
  }
}

// written back at once, so the v0.1 order is sorted into the favourites only once
if (loaded.old) save();

export const isPinned = (id: string): boolean => prefs.pinned.includes(id);
export const isHidden = (id: string): boolean => prefs.hidden.includes(id);
export const isCatHidden = (id: string): boolean => prefs.hiddenCats.includes(id);

/** Adds a favourite at the end, or removes one. Making a hidden tool a favourite shows it again. */
export function setPinned(id: string, on: boolean): void {
  prefs.pinned = prefs.pinned.filter((x) => x !== id);
  if (on) {
    prefs.pinned.push(id);
    prefs.hidden = prefs.hidden.filter((x) => x !== id);
  }
  save();
}

/** Hides a tool from Home or shows it again. Hiding a favourite removes it from favourites. */
export function setHidden(id: string, on: boolean): void {
  prefs.hidden = prefs.hidden.filter((x) => x !== id);
  if (on) {
    prefs.hidden.push(id);
    prefs.pinned = prefs.pinned.filter((x) => x !== id);
  }
  save();
}

/** Hides a whole category from Home or shows it again. */
export function setCatHidden(id: string, on: boolean): void {
  prefs.hiddenCats = prefs.hiddenCats.filter((x) => x !== id);
  if (on) prefs.hiddenCats.push(id);
  save();
}

/** Swaps an item of a list with its neighbour; false at the edge. */
function swap(list: string[], id: string, step: -1 | 1): boolean {
  const from = list.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= list.length) return false;
  [list[from], list[to]] = [list[to], list[from]];
  return true;
}

/** Moves a favourite one step up (-1) or down (+1). `known` are the tools of this build. */
export function movePinned(known: readonly string[], id: string, step: -1 | 1): boolean {
  const pinned = prefs.pinned.filter((x) => known.includes(x));
  if (!swap(pinned, id, step)) return false;
  prefs.pinned = pinned;
  save();
  return true;
}

/** Category ids in the user's order; unknown saved ids are dropped, others keep the default order. */
export function orderedCatIds(all: readonly string[]): string[] {
  const known = prefs.catOrder.filter((id) => all.includes(id));
  return [...known, ...all.filter((id) => !known.includes(id))];
}

/** Moves a category one step up (-1) or down (+1) among `shown`, the ones Customise lists. */
export function moveCat(all: readonly string[], shown: readonly string[], id: string, step: -1 | 1): boolean {
  const order = orderedCatIds(all);
  const listed = order.filter((x) => shown.includes(x));
  if (!swap(listed, id, step)) return false;
  // categories that are not listed (no tools in this build yet) keep their places
  let i = 0;
  prefs.catOrder = order.map((x) => (shown.includes(x) ? (listed[i++] as string) : x));
  save();
  return true;
}

export function addRecent(id: string): void {
  prefs.recent = [id, ...prefs.recent.filter((x) => x !== id)].slice(0, MAX_RECENT);
  save();
}

/** Back to the default Home: category order, everything shown, no favourites. Recents stay. */
export function resetHome(): void {
  prefs.pinned = [];
  prefs.hidden = [];
  prefs.hiddenCats = [];
  prefs.catOrder = [];
  save();
}

export function setTheme(theme: ThemeChoice): void {
  prefs.theme = theme;
  save();
}

export function setLang(lang: LangChoice): void {
  prefs.lang = lang;
  save();
}

export function setLayout(layout: Layout): void {
  prefs.layout = layout;
  save();
}
