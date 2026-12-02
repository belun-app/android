// Tool search for short queries typed on a phone. Every word of the query must match a word of
// the tool: its title, description or search words, in the app language and in English and
// Russian whatever the app language is (searchLocales() in src/i18n; each language file has the
// search words of every tool). A word matches exactly, as a prefix ("sha" finds SHA-256), inside a
// word ("code" finds "qrcode"), or with a typo or two ("pasword", "пороль"). When nothing is
// found, the query is retried as if typed in the other keyboard layout ("[ti" is "хеш"; only the
// English and Russian layouts are mapped).
import { type Key, searchLocales, textIn } from "../i18n";
import { type Category, catalogCategories, type Group, groupTools, TOOLS, type Tool, toolScore, toolsOf } from "./catalog";

interface Entry {
  tool: Tool;
  titleWords: string[];
  otherWords: string[];
}

/**
 * NFKC (one code point for "й" typed as "и" plus a breve, ASCII for full-width letters), lower
 * case without the dot that lower-casing Turkish "İ" leaves (U+0307), "ё" as "е"; everything
 * except letters, combining marks and digits becomes a space. The marks stay inside the word:
 * Hindi, Bengali and Thai vowel signs and Arabic vowels are marks, and a word split at each of
 * them would not match.
 */
function normalize(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/̇/g, "")
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

/** Words of a text, plus the glued form of hyphenated ones ("sha-256" also gives "sha256"). */
function wordsOf(text: string): string[] {
  const hyphenated = text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)+/gu);
  const glued = (hyphenated ?? []).map((w) => normalize(w).replace(/ /g, ""));
  const plain = normalize(text).split(" ");
  return [...new Set([...plain, ...glued])].filter((w) => w && !STOP_WORDS.has(w));
}

/** The languages searched: the app language, English and Russian. */
const LANGS = searchLocales();

/** Words that are in almost every description and would match any short query. */
const STOP_WORDS = new Set(LANGS.flatMap((l) => (l.search?.stopWords ?? "").split(" ").filter(Boolean)));

/** A text in every searched language, joined. */
const inAll = (key: Key): string => LANGS.map((l) => textIn(l, key)).join(" ");

/** The search words of a tool in every searched language. */
const wordsFor = (id: string): string =>
  LANGS.map((l) => (l.search?.tools as Partial<Record<string, string>> | undefined)?.[id] ?? "").join(" ");

let index: Entry[] | null = null;

function entries(): Entry[] {
  index ??= TOOLS.map((tool) => ({
    tool,
    titleWords: wordsOf(inAll(tool.title)),
    otherWords: wordsOf(`${inAll(tool.desc)} ${wordsFor(tool.id)}`),
  }));
  return index;
}

/** Edit distance with swaps of neighbouring letters counted as one typo; stops caring past `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, prev2[j - 2] + 1);
      }
      row.push(best);
    }
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/**
 * Chinese, Japanese and Korean write a word in two characters or fewer and put no spaces between
 * words, so a whole title is one "word": two characters are enough to match inside it. Other
 * scripts need three, or every short query would match half the catalogue.
 */
const DENSE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const insideMin = (token: string): number => (DENSE.test(token) ? 2 : 3);

/** How well a query word matches one word of a tool: 0 is no match, 100 is the same word. */
function wordScore(token: string, word: string): number {
  if (word === token) return 100;
  if (word.startsWith(token)) return 70 + Math.round((token.length / word.length) * 20);
  if (token.length >= insideMin(token) && word.includes(token)) return 50;
  if (token.length < 4 || word.length < 4 || token[0] !== word[0]) return 0;
  // typos: compare with the beginning of the word, so an unfinished word with a typo still matches
  const max = token.length >= 8 ? 2 : 1;
  let best = max + 1;
  for (const size of [token.length - 1, token.length, token.length + 1]) {
    if (size > word.length) break;
    best = Math.min(best, distance(token, word.slice(0, size), max));
  }
  return best <= max ? 40 - best * 10 : 0;
}

function tokenScore(token: string, entry: Entry): number {
  let best = 0;
  for (const w of entry.titleWords) best = Math.max(best, wordScore(token, w) * 1.5);
  for (const w of entry.otherWords) best = Math.max(best, wordScore(token, w));
  return best;
}

function run(query: string): Tool[] {
  const tokens = normalize(query).split(" ").filter(Boolean);
  // "sha-256" typed with a hyphen should also work as one word
  const glued = normalize(query.replace(/-/g, "")).split(" ").filter(Boolean);
  if (tokens.length === 0) return [];
  const now = Date.now();
  const scored: { tool: Tool; score: number; rank: number; at: number }[] = [];
  entries().forEach((entry, at) => {
    let total = 0;
    for (const set of [tokens, glued]) {
      let sum = 0;
      for (const token of set) {
        const s = tokenScore(token, entry);
        if (s === 0) {
          sum = 0;
          break;
        }
        sum += s;
      }
      total = Math.max(total, sum / set.length);
    }
    if (total > 0) scored.push({ tool: entry.tool, score: total, rank: toolScore(entry.tool, now), at });
  });
  // relevance first; equally good matches by the tools' order (weight and use, catalog.ts)
  return scored.sort((a, b) => b.score - a.score || b.rank - a.rank || a.at - b.at).map((x) => x.tool);
}

const EN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`";
const RU_KEYS = "йцукенгшщзхъфывапролджэячсмитьбюё";

/** The same keys pressed in the other layout: "[ti" becomes "хеш", "зфыы" becomes "pass". */
function otherLayout(query: string): string {
  let out = "";
  for (const ch of query.toLowerCase()) {
    const en = EN_KEYS.indexOf(ch);
    const ru = RU_KEYS.indexOf(ch);
    out += en >= 0 ? RU_KEYS[en] : ru >= 0 ? EN_KEYS[ru] : ch;
  }
  return out;
}

/** Tools matching the query, best first. An empty query gives an empty list. */
export function searchTools(query: string): Tool[] {
  const found = run(query);
  // "[", ";", "," and the like are letters in the Russian layout: a query with them was most
  // likely typed in the wrong layout, so that reading goes first
  const layoutFirst = /[[\];',.`]/.test(query);
  if (found.length > 0 && !layoutFirst) return found;
  const swapped = run(otherLayout(query));
  return swapped.length > 0 ? swapped : found;
}

export interface CategoryMatch {
  category: Category;
  /** A sub-section whose name matched, when the category screen shows it as a heading. */
  group?: Group;
}

/** Every query word (two letters or more) starts a word of the name, or is it with a typo. */
function nameMatches(tokens: readonly string[], key: Key): boolean {
  const words = wordsOf(inAll(key));
  return tokens.every((token) => token.length >= 2 && words.some((w) => wordScore(token, w) >= 40));
}

function runCategories(query: string): CategoryMatch[] {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return [];
  const found: CategoryMatch[] = [];
  for (const category of catalogCategories()) {
    if (nameMatches(tokens, category.label)) found.push({ category });
    for (const group of groupTools(category, toolsOf(category.id)) ?? []) {
      if (group.id !== "other" && nameMatches(tokens, group.label)) found.push({ category, group });
    }
  }
  return found;
}

/**
 * Categories and sub-sections whose name matches the query ("text" finds "Text"); shown above
 * the tools. Only categories of the Catalogue tab (with tools in this build).
 */
export function searchCategories(query: string): CategoryMatch[] {
  const found = runCategories(query);
  return found.length > 0 ? found : runCategories(otherLayout(query));
}
