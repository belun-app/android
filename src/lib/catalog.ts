// The catalogue: every tool with its category, sub-section and icon, and the
// categories of the Catalogue tab, named as on belun.app (docs/design.md, section 2). A tool
// belongs to exactly one category; sub-sections are headings inside a category, never a third
// level. Home shows the user's tools: favourites first, then every tool that is not hidden.
import type { Key } from "../i18n";
import { renderCounter } from "../tools/counter";
import { renderEncode } from "../tools/encode";
import { renderHash } from "../tools/hash";
import { renderJson } from "../tools/json";
import { renderJwt } from "../tools/jwt";
import { renderPassword } from "../tools/password";
import { renderQr } from "../tools/qr";
import { renderScreenTest } from "../tools/screen-test";
import { renderSpeakerClean } from "../tools/speaker-clean";
import { renderTimestamp } from "../tools/timestamp";
import { renderUnits } from "../tools/units";
import { renderUuid } from "../tools/uuid";
import { renderVibration } from "../tools/vibration";
import type { IconName } from "./icons";
import { foldHiddenCats, isHidden, isPinned, prefs } from "./prefs";

export type CategoryId = "phone" | "calc" | "convert" | "text" | "image" | "files" | "everyday" | "dev";

export interface Section {
  id: string;
  label: Key;
}

export interface Category {
  id: CategoryId;
  label: Key;
  icon: IconName;
  /** Sub-sections in their curated order (shown as headings from 9 visible tools). */
  sections: readonly Section[];
}

export interface Tool {
  id: string;
  category: CategoryId;
  /** Id of a sub-section of the category; tools without one go to "Other" when headings show. */
  section?: string;
  icon: IconName;
  /**
   * Keys of the title and the one-line description (src/i18n). The search words of the tool are
   * in each language file, under `search.tools[id]`.
   */
  title: Key;
  desc: Key;
  /** The tool makes network requests: it shows the "Online" badge and a notice (spec 5.3). */
  network?: boolean;
  render: (root: HTMLElement) => void;
}

const sections = (cat: string, ids: string): Section[] =>
  ids.split(" ").map((id) => ({ id, label: `sec.${cat}.${id}` as Key }));

// The order of the Catalogue tab: what is specific to a phone first, then the site's order (Text,
// Developer, Math, Image, Utility, Converter, File). A category with no tools in the build does
// not exist in the interface.
export const CATEGORIES: readonly Category[] = [
  { id: "phone", label: "cat.phone", icon: "phoneCheck", sections: sections("phone", "screen sound sensors camera") },
  { id: "text", label: "cat.text", icon: "type", sections: sections("text", "count clean generate") },
  { id: "dev", label: "cat.dev", icon: "code", sections: sections("dev", "encode format hashes css network web") },
  { id: "calc", label: "cat.calc", icon: "calculator", sections: sections("calc", "everyday money dates study geometry") },
  { id: "image", label: "cat.image", icon: "image", sections: sections("image", "edit convert create") },
  {
    id: "everyday",
    label: "cat.everyday",
    icon: "toolbox",
    sections: sections("everyday", "codes timers random sound notes"),
  },
  { id: "convert", label: "cat.convert", icon: "repeat", sections: [] },
  { id: "files", label: "cat.files", icon: "file", sections: sections("files", "convert pages sign files") },
];

// The curated order: inside a category (and a sub-section) tools are listed in this order, most
// used first. Home lists the tools that are not favourites in this order too.
export const TOOLS: readonly Tool[] = [
  {
    id: "hash",
    category: "dev",
    section: "hashes",
    icon: "hash",
    title: "hash.title",
    desc: "hash.desc",
    render: renderHash,
  },
  {
    id: "password",
    category: "everyday",
    section: "codes",
    icon: "key",
    title: "pw.title",
    desc: "pw.desc",
    render: renderPassword,
  },
  {
    id: "encode",
    category: "dev",
    section: "encode",
    icon: "transfer",
    title: "enc.title",
    desc: "enc.desc",
    render: renderEncode,
  },
  {
    id: "uuid",
    category: "dev",
    section: "hashes",
    icon: "tag",
    title: "uuid.title",
    desc: "uuid.desc",
    render: renderUuid,
  },
  {
    id: "json",
    category: "dev",
    section: "format",
    icon: "braces",
    title: "json.title",
    desc: "json.desc",
    render: renderJson,
  },
  {
    id: "qr",
    category: "everyday",
    section: "codes",
    icon: "qr",
    title: "qr.title",
    desc: "qr.desc",
    render: renderQr,
  },
  {
    id: "counter",
    category: "text",
    section: "count",
    icon: "lines",
    title: "cnt.title",
    desc: "cnt.desc",
    render: renderCounter,
  },
  {
    id: "timestamp",
    category: "dev",
    section: "encode",
    icon: "clock",
    title: "ts.title",
    desc: "ts.desc",
    render: renderTimestamp,
  },
  {
    id: "units",
    category: "convert",
    icon: "ruler",
    title: "unit.title",
    desc: "unit.desc",
    render: renderUnits,
  },
  {
    id: "jwt",
    category: "dev",
    section: "encode",
    icon: "ticket",
    title: "jwt.title",
    desc: "jwt.desc",
    render: renderJwt,
  },
  {
    id: "screen-test",
    category: "phone",
    section: "screen",
    icon: "screenTest",
    title: "scr.title",
    desc: "scr.desc",
    render: renderScreenTest,
  },
  {
    id: "speaker-clean",
    category: "phone",
    section: "sound",
    icon: "speaker",
    title: "spk.title",
    desc: "spk.desc",
    render: renderSpeakerClean,
  },
  {
    id: "vibration",
    category: "phone",
    section: "sound",
    icon: "vibration",
    title: "vib.title",
    desc: "vib.desc",
    render: renderVibration,
  },
];

const IDS: readonly string[] = TOOLS.map((x) => x.id);
const BY_ID = new Map(TOOLS.map((x) => [x.id, x]));

/** Up to this many tools, Search lists every tool while its field is empty. */
const SMALL_CATALOGUE = 16;

export const toolIds = (): readonly string[] => IDS;
export const toolById = (id: string): Tool | undefined => BY_ID.get(id);
export const categoryById = (id: string): Category | undefined => CATEGORIES.find((c) => c.id === id);
export const categoryOf = (tool: Tool): Category => categoryById(tool.category) as Category;

/** Every tool of a category, in the curated order. */
export const toolsOf = (id: CategoryId): Tool[] => TOOLS.filter((x) => x.category === id);

// categories hidden by the first v0.2 build become hidden tools (prefs.ts)
foldHiddenCats((cat) => TOOLS.filter((x) => x.category === cat).map((x) => x.id));

/** On Home: a favourite always, any other tool unless it is hidden. Catalogue and Search show all. */
export const isShown = (tool: Tool): boolean => isPinned(tool.id) || !isHidden(tool.id);

export const smallCatalogue = (): boolean => TOOLS.length <= SMALL_CATALOGUE;

/** The Catalogue tab: categories that have tools in this build, in their order. */
export const catalogCategories = (): Category[] => CATEGORIES.filter((c) => toolsOf(c.id).length > 0);

/** Favourites, in the user's order. */
export function pinnedTools(): Tool[] {
  return prefs.pinned.map((id) => BY_ID.get(id)).filter((x): x is Tool => x !== undefined);
}

/** Home's other tools: shown, not favourites, in the curated order. */
export const otherTools = (): Tool[] => TOOLS.filter((x) => !isPinned(x.id) && !isHidden(x.id));

export interface Group {
  id: string;
  label: Key;
  tools: Tool[];
}

/**
 * The headings of a category screen (spec 4.3): none (null) up to 8 tools; from 9, its
 * sub-sections with 3 tools or more, then "Other" with the rest (not shown when empty).
 */
export function groupTools(cat: Category, tools: readonly Tool[]): Group[] | null {
  if (tools.length < 9 || cat.sections.length === 0) return null;
  const groups: Group[] = [];
  for (const section of cat.sections) {
    const inside = tools.filter((x) => x.section === section.id);
    if (inside.length >= 3) groups.push({ id: section.id, label: section.label, tools: inside });
  }
  const kept = new Set(groups.flatMap((g) => g.tools));
  const other = tools.filter((x) => !kept.has(x));
  if (other.length > 0) groups.push({ id: "other", label: "sec.other", tools: other });
  return groups;
}
