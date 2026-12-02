// The catalogue: every tool with its category, icon and search words, and the categories.
// Categories carry the names of the matching belun.app sections, so "Same tool on belun.app"
// lands in a section with the same name.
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
import { isHidden, isPinned, orderedIds } from "./prefs";
import type { Key } from "./ui";

export type CategoryId = "dev" | "utility" | "text" | "convert" | "phone";

export interface Category {
  id: CategoryId;
  label: Key;
  icon: IconName;
}

export interface Tool {
  id: string;
  category: CategoryId;
  icon: IconName;
  /** Keys of the title and the one-line description in lib/ui.ts. */
  title: Key;
  desc: Key;
  /**
   * Extra search words in both languages: synonyms, abbreviations, spoken spellings. Titles and
   * descriptions in EN and RU are searched as well, so they are not repeated here.
   */
  keywords: string;
  render: (root: HTMLElement) => void;
}

// The order of the site's sections, then the checks of the phone itself, which only the app
// has as a section (the site's dead pixel test sits in its "System" section). Home builds its
// chips from this list.
export const CATEGORIES: readonly Category[] = [
  { id: "dev", label: "cat.dev", icon: "code" },
  { id: "utility", label: "cat.utility", icon: "toolbox" },
  { id: "text", label: "cat.text", icon: "type" },
  { id: "convert", label: "cat.convert", icon: "repeat" },
  { id: "phone", label: "cat.phone", icon: "phoneCheck" },
];

// The ten v1 utilities of docs/mobile/android-v1-spec.md (site repo), §2.1, in that order, then
// the phone checks: it is the default order on Home (an update adds new tools at the end of a
// saved order).
export const TOOLS: readonly Tool[] = [
  {
    id: "hash",
    category: "dev",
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
    category: "utility",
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
    icon: "tag",
    title: "uuid.title",
    desc: "uuid.desc",
    keywords: "uuid guid v4 id identifier unique random уид гуид ююид идентификатор уникальный айди",
    render: renderUuid,
  },
  {
    id: "json",
    category: "dev",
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
    category: "utility",
    icon: "qr",
    title: "qr.title",
    desc: "qr.desc",
    keywords: "qr qrcode qr-code barcode link scan куар кьюар кюар кр код qr-код ссылка штрихкод",
    render: renderQr,
  },
  {
    id: "counter",
    category: "text",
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
    icon: "ticket",
    title: "jwt.title",
    desc: "jwt.desc",
    keywords:
      "jwt token json web token bearer decode payload header exp claims " +
      "токен жвт джейвити джот декодер срок действия",
    render: renderJwt,
  },
  {
    id: "vibration",
    category: "phone",
    icon: "vibration",
    title: "vib.title",
    desc: "vib.desc",
    keywords:
      "vibration vibrate vibro vibrator motor haptic haptics buzz rumble sos test check " +
      "вибро вибрация вибромотор виброотклик вибрирует мотор тактильный отклик жужжит тест проверка",
    render: renderVibration,
  },
  {
    id: "speaker-clean",
    category: "phone",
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
    id: "screen-test",
    category: "phone",
    icon: "screenTest",
    title: "scr.title",
    desc: "scr.desc",
    keywords:
      "dead pixel pixels stuck hot screen display test burn-in burn oled amoled lcd colour color " +
      "битые пиксели битый пиксель экран дисплей засвет выгорание матрица цвет заливка тест проверка",
    render: renderScreenTest,
  },
];

const IDS: readonly string[] = TOOLS.map((x) => x.id);
const BY_ID = new Map(TOOLS.map((x) => [x.id, x]));

export const toolIds = (): readonly string[] => IDS;
export const toolById = (id: string): Tool | undefined => BY_ID.get(id);
export const categoryById = (id: CategoryId): Category =>
  CATEGORIES.find((c) => c.id === id) as Category;

/** Every tool in the user's order. */
export function orderedTools(): Tool[] {
  return orderedIds(IDS).map((id) => BY_ID.get(id) as Tool);
}

/** Favourites, in the same order as on Home. */
export function pinnedTools(): Tool[] {
  return orderedTools().filter((x) => isPinned(x.id));
}

/** Tools shown on Home: in the user's order, without the hidden ones. */
export function visibleTools(): Tool[] {
  return orderedTools().filter((x) => !isHidden(x.id));
}
