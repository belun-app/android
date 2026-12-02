// What the user set up, kept in localStorage on the phone: favourites (in their order), hidden
// tools, recently opened tools, theme, language and the layout of Home (tiles or list). Storage
// can be missing or broken (private mode, cleared data): everything falls back to the defaults
// and the app keeps working, it just forgets the choices. Fields this build does not know
// (older or newer ones) are ignored, and the known ones are always read.

export type ThemeChoice = "system" | "light" | "dark";
/** "system" or the code of a language of src/i18n ("en", "ru"); an unknown one counts as "system". */
export type LangChoice = string;
export type Layout = "grid" | "list";

export interface Prefs {
  /** Favourites, in the order Home shows them. A favourite is never hidden. */
  pinned: string[];
  /** Tools taken off Home. They stay in the catalogue and in search. */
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

/** A language code as BCP 47 writes it ("de", "pt-BR"), or "system". */
function langCode(value: unknown): LangChoice {
  return typeof value === "string" && /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(value) ? value : "system";
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/**
 * The saved choices; whether they hold fields of an older build (v0.1's tool order, the first
 * v0.2's hidden categories and category order), to be written back without them; and the
 * categories that build hid, whose tools become hidden tools (catalog.ts, foldHiddenCats).
 */
function load(): { saved: Prefs; old: boolean; hiddenCats: string[] } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { saved: { ...DEFAULTS }, old: false, hiddenCats: [] };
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
        recent: strings(data.recent).slice(0, MAX_RECENT),
        theme: oneOf(data.theme, ["system", "light", "dark"], "system"),
        lang: langCode(data.lang),
        layout: oneOf(data.layout, ["grid", "list"], "grid"),
      },
      old: "order" in data || "hiddenCats" in data || "catOrder" in data,
      hiddenCats: strings(data.hiddenCats),
    };
  } catch {
    return { saved: { ...DEFAULTS }, old: false, hiddenCats: [] };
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

// written back at once, so the v0.1 order is sorted into the favourites only once; with hidden
// categories, foldHiddenCats() writes it back after their tools are added to the hidden ones
if (loaded.old && loaded.hiddenCats.length === 0) save();

/**
 * The first v0.2 build could hide whole categories; this one hides tools only. The tools of a
 * category hidden there become hidden tools (favourites stay favourites), so Home shows what it
 * showed before. Runs once, from catalog.ts, which knows the tools of each category.
 */
export function foldHiddenCats(toolsIn: (category: string) => readonly string[]): void {
  if (loaded.hiddenCats.length === 0) return;
  for (const cat of loaded.hiddenCats) {
    for (const id of toolsIn(cat)) {
      if (!prefs.pinned.includes(id) && !prefs.hidden.includes(id)) prefs.hidden.push(id);
    }
  }
  loaded.hiddenCats = [];
  save();
}

export const isPinned = (id: string): boolean => prefs.pinned.includes(id);
export const isHidden = (id: string): boolean => prefs.hidden.includes(id);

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

export function addRecent(id: string): void {
  prefs.recent = [id, ...prefs.recent.filter((x) => x !== id)].slice(0, MAX_RECENT);
  save();
}

/** Back to the default Home: every tool shown, no favourites. Recents stay. */
export function resetHome(): void {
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
