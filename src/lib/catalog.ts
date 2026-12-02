// The catalogue: every tool with its category, sub-section, icon and search words, and the eight
// categories of Home (docs/spec-v0.2.md, section 4). A tool belongs to exactly one category;
// sub-sections are headings inside a category, never a third level.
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
import { isCatHidden, isHidden, isPinned, orderedCatIds, prefs } from "./prefs";
import type { Key } from "./ui";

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
  /** Keys of the title and the one-line description in lib/ui.ts. */
  title: Key;
  desc: Key;
  /**
   * Extra search words in both languages: synonyms, abbreviations, spoken spellings. Titles and
   * descriptions in EN and RU are searched as well, so they are not repeated here.
   */
  keywords: string;
  /** The tool makes network requests: it shows the "Online" badge and a notice (spec 5.3). */
  network?: boolean;
  render: (root: HTMLElement) => void;
}

const sections = (cat: string, ids: string): Section[] =>
  ids.split(" ").map((id) => ({ id, label: `sec.${cat}.${id}` as Key }));

// The default order: what is specific to a phone first, the specialist section last. A category
// with no tools in the build does not exist in the interface.
export const CATEGORIES: readonly Category[] = [
  { id: "phone", label: "cat.phone", icon: "phoneCheck", sections: sections("phone", "screen sound sensors camera") },
  { id: "calc", label: "cat.calc", icon: "calculator", sections: sections("calc", "everyday money dates study geometry") },
  { id: "convert", label: "cat.convert", icon: "repeat", sections: [] },
  { id: "text", label: "cat.text", icon: "type", sections: sections("text", "count clean generate") },
  { id: "image", label: "cat.image", icon: "image", sections: sections("image", "edit convert create") },
  { id: "files", label: "cat.files", icon: "file", sections: sections("files", "convert pages sign files") },
  {
    id: "everyday",
    label: "cat.everyday",
    icon: "toolbox",
    sections: sections("everyday", "codes timers random sound notes"),
  },
  { id: "dev", label: "cat.dev", icon: "code", sections: sections("dev", "encode format hashes css network web") },
];

// The curated order: inside a category (and a sub-section) tools are listed in this order, most
// used first. The small "All tools" on Home lists them in this order too.
export const TOOLS: readonly Tool[] = [
  {
    id: "hash",
    category: "dev",
    section: "hashes",
    icon: "hash",
    title: "hash.title",
    desc: "hash.desc",
    keywords:
      "md5 sha sha1 sha256 sha512 sha-1 sha-256 sha-512 checksum digest file verify integrity " +
      "хеш хэш хеширование мд5 ша контрольная сумма чексумма проверка файла целостность",
    render: renderHash,
  },
  {
    id: "password",
    category: "everyday",
    section: "codes",
    icon: "key",
    title: "pw.title",
    desc: "pw.desc",
    keywords:
      "password passwd pass passphrase random secure strong strength entropy " +
      "пароль пароли генератор случайный надёжный надежный стойкость сложный",
    render: renderPassword,
  },
  {
    id: "encode",
    category: "dev",
    section: "encode",
    icon: "transfer",
    title: "enc.title",
    desc: "enc.desc",
    keywords:
      "base64 b64 url urlencode percent hex hexadecimal encode decode encoder decoder " +
      "бейс64 кодировка кодировать декодировать раскодировать урл ссылка хекс шестнадцатеричный",
    render: renderEncode,
  },
  {
    id: "uuid",
    category: "dev",
    section: "hashes",
    icon: "tag",
    title: "uuid.title",
    desc: "uuid.desc",
    keywords: "uuid guid v4 id identifier unique random уид гуид ююид идентификатор уникальный айди",
    render: renderUuid,
  },
  {
    id: "json",
    category: "dev",
    section: "format",
    icon: "braces",
    title: "json.title",
    desc: "json.desc",
    keywords:
      "json format formatter pretty beautify minify validate lint " +
      "джейсон жсон форматировать форматтер сжать проверить валидатор красиво",
    render: renderJson,
  },
  {
    id: "qr",
    category: "everyday",
    section: "codes",
    icon: "qr",
    title: "qr.title",
    desc: "qr.desc",
    keywords: "qr qrcode qr-code barcode link scan куар кьюар кюар кр код qr-код ссылка штрихкод",
    render: renderQr,
  },
  {
    id: "counter",
    category: "text",
    section: "count",
    icon: "lines",
    title: "cnt.title",
    desc: "cnt.desc",
    keywords:
      "count counter characters chars letters words length sms reading time symbols " +
      "символы знаки буквы слова посчитать подсчёт количество длина текста смс время чтения",
    render: renderCounter,
  },
  {
    id: "timestamp",
    category: "dev",
    section: "encode",
    icon: "clock",
    title: "ts.title",
    desc: "ts.desc",
    keywords:
      "unix epoch timestamp time date utc iso 8601 seconds milliseconds " +
      "юникс время дата метка таймстамп таймстемп эпоха секунды миллисекунды",
    render: renderTimestamp,
  },
  {
    id: "units",
    category: "convert",
    icon: "ruler",
    title: "unit.title",
    desc: "unit.desc",
    keywords:
      "units convert converter length weight mass temperature volume km miles kg pounds lbs " +
      "celsius fahrenheit inch inches feet liter litre gallon meter metre cm " +
      "единицы конвертер перевести длина вес масса температура объём км мили кг фунты цельсий " +
      "фаренгейт дюймы футы литры галлоны метры см",
    render: renderUnits,
  },
  {
    id: "jwt",
    category: "dev",
    section: "encode",
    icon: "ticket",
    title: "jwt.title",
    desc: "jwt.desc",
    keywords:
      "jwt token json web token bearer decode payload header exp claims " +
      "токен жвт джейвити джот декодер срок действия",
    render: renderJwt,
  },
  {
    id: "screen-test",
    category: "phone",
    section: "screen",
    icon: "screenTest",
    title: "scr.title",
    desc: "scr.desc",
    keywords:
      "dead pixel pixels stuck hot screen display test burn-in burn oled amoled lcd colour color " +
      "битые пиксели битый пиксель экран дисплей засвет выгорание матрица цвет заливка тест проверка",
    render: renderScreenTest,
  },
  {
    id: "speaker-clean",
    category: "phone",
    section: "sound",
    icon: "speaker",
    title: "spk.title",
    desc: "spk.desc",
    keywords:
      "speaker loudspeaker water eject clean cleaner sound audio dust 165 hz tone pulse frequency stereo " +
      "left right sweep rattle muffled test динамик спикер вода очистка почистить выгнать воду звук " +
      "пыль тон пульсация развёртка частота гц стерео левый правый хрипит дребезжит глухой " +
      "тест проверка",
    render: renderSpeakerClean,
  },
  {
    id: "vibration",
    category: "phone",
    section: "sound",
    icon: "vibration",
    title: "vib.title",
    desc: "vib.desc",
    keywords:
      "vibration vibrate vibro vibrator motor haptic haptics buzz rumble sos test check " +
      "вибро вибрация вибромотор виброотклик вибрирует мотор тактильный отклик жужжит тест проверка",
    render: renderVibration,
  },
];

const IDS: readonly string[] = TOOLS.map((x) => x.id);
const BY_ID = new Map(TOOLS.map((x) => [x.id, x]));
const CAT_IDS: readonly string[] = CATEGORIES.map((c) => c.id);

/** Up to this many visible tools, Home lists every tool and hides the Recent row. */
const SMALL_CATALOGUE = 16;

export const toolIds = (): readonly string[] => IDS;
export const toolById = (id: string): Tool | undefined => BY_ID.get(id);
export const categoryById = (id: string): Category | undefined => CATEGORIES.find((c) => c.id === id);
export const categoryOf = (tool: Tool): Category => categoryById(tool.category) as Category;

/** Every tool of a category, in the curated order. */
export const toolsOf = (id: CategoryId): Tool[] => TOOLS.filter((x) => x.category === id);

/**
 * Shown on Home, in its category and in the counts: a favourite always; any other tool unless
 * it or its category is hidden. Search finds every tool.
 */
export const isShown = (tool: Tool): boolean =>
  isPinned(tool.id) || (!isHidden(tool.id) && !isCatHidden(tool.category));

export const shownTools = (): Tool[] => TOOLS.filter(isShown);
export const shownIn = (id: CategoryId): Tool[] => toolsOf(id).filter(isShown);
export const smallCatalogue = (): boolean => shownTools().length <= SMALL_CATALOGUE;

/** Categories that have tools in this build, in the user's order. */
export function orderedCategories(): Category[] {
  return orderedCatIds(CAT_IDS)
    .map((id) => categoryById(id) as Category)
    .filter((c) => toolsOf(c.id).length > 0);
}

export const categoryIds = (): readonly string[] => CAT_IDS;

/** Categories with a card on Home: not hidden, with at least one shown tool. */
export function homeCategories(): Category[] {
  return orderedCategories().filter((c) => !isCatHidden(c.id) && shownIn(c.id).length > 0);
}

/** Favourites, in the user's order. */
export function pinnedTools(): Tool[] {
  return prefs.pinned.map((id) => BY_ID.get(id)).filter((x): x is Tool => x !== undefined);
}

export interface Group {
  id: string;
  label: Key;
  tools: Tool[];
}

/**
 * The headings of a category screen (spec 4.3): none (null) up to 8 visible tools; from 9, its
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
