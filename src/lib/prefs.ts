// What the user set up, kept in localStorage on the phone: the order of tools on Home, which
// ones are favourites or hidden, recently opened tools, theme, language and Home layout.
// Storage can be missing or broken (private mode, cleared data): everything falls back to the
// defaults and the app keeps working, it just forgets the choices.

export type ThemeChoice = "system" | "light" | "dark";
export type LangChoice = "system" | "en" | "ru";
export type Layout = "grid" | "list";

export interface Prefs {
  /** Tool ids in the user's order. Ids missing here (tools added by an update) go to the end. */
  order: string[];
  /** Favourites. A favourite is never hidden. */
  pinned: string[];
  /** Tools taken off Home. They stay in search. */
  hidden: string[];
  /** Recently opened tools, newest first. */
  recent: string[];
  theme: ThemeChoice;
  lang: LangChoice;
  layout: Layout;
}

const KEY = "belun.prefs.v1";
const MAX_RECENT = 6;

const DEFAULTS: Prefs = {
  order: [],
  pinned: [],
  hidden: [],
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

function load(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const data = JSON.parse(raw) as Record<string, unknown>;
    const pinned = strings(data.pinned);
    return {
      order: strings(data.order),
      pinned,
      hidden: strings(data.hidden).filter((id) => !pinned.includes(id)),
      recent: strings(data.recent).slice(0, MAX_RECENT),
      theme: oneOf(data.theme, ["system", "light", "dark"], "system"),
      lang: oneOf(data.lang, ["system", "en", "ru"], "system"),
      layout: oneOf(data.layout, ["grid", "list"], "grid"),
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export const prefs: Prefs = load();

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // storage is full or blocked: the choice lasts until the app is closed
  }
}

/** All known ids in the user's order; unknown saved ids are dropped, new tools go to the end. */
export function orderedIds(all: readonly string[]): string[] {
  const known = prefs.order.filter((id) => all.includes(id));
  return [...known, ...all.filter((id) => !known.includes(id))];
}

export const isPinned = (id: string): boolean => prefs.pinned.includes(id);
export const isHidden = (id: string): boolean => prefs.hidden.includes(id);

/** Adds or removes a favourite. Making a hidden tool a favourite puts it back on Home. */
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

/** Moves a tool one step up (-1) or down (+1) in the Home order. False at the edge. */
export function move(all: readonly string[], id: string, step: -1 | 1): boolean {
  const order = orderedIds(all);
  const from = order.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= order.length) return false;
  [order[from], order[to]] = [order[to], order[from]];
  prefs.order = order;
  save();
  return true;
}

export function addRecent(id: string): void {
  prefs.recent = [id, ...prefs.recent.filter((x) => x !== id)].slice(0, MAX_RECENT);
  save();
}

/** Back to the default Home: original order, nothing hidden, no favourites. Recents stay. */
export function resetHome(): void {
  prefs.order = [];
  prefs.pinned = [];
  prefs.hidden = [];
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
