// npm run i18n:check (and the first step of npm run build): every language of the app against
// English and the installed engines, and the lengths of the Play listing texts. No dependencies:
// Node reads the language files with --experimental-strip-types (they import types only).
//
// A shipped language (complete: true) fails the check when it misses or has extra keys, has an
// empty string, a placeholder that differs from English, a plural string without a form its
// language's plural rules need, no search words for a tool, no stop words, or an `engine` block
// with unknown or missing ids (units, JWT claims, JSON error codes of @belun-app/tool-engines),
// JSON error placeholders other than the engine's, or a unit name without "(symbol)" at its end.
// A work-in-progress language (complete: false) is reported but does not fail the check.
// Plural forms a language never uses are reported as warnings. A Play listing field over its
// limit fails the check.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { getUnits } from "@belun-app/tool-engines/convert/unit-converter";
import { JSON_ERROR_TEMPLATES } from "@belun-app/tool-engines/dev/json-formatter";
import { decodeJwt } from "@belun-app/tool-engines/dev/jwt-decoder";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const i18nDir = join(root, "src", "i18n");
const listingDir = join(root, "docs", "play-listing");
let failed = false;

const load = (file) => import(pathToFileURL(join(i18nDir, file)).href);

// the registry: { code: "ru", ..., complete: true, ... } lines of src/i18n/index.ts
const registry = new Map();
const indexSource = readFileSync(join(i18nDir, "index.ts"), "utf8");
for (const m of indexSource.matchAll(/\{\s*code:\s*"([^"]+)"[^}]*?complete:\s*(true|false)/g)) {
  registry.set(m[1], m[2] === "true");
}
const files = readdirSync(i18nDir)
  .filter((f) => /^[a-z]{2,3}(-[A-Za-z0-9]+)*\.ts$/.test(f))
  .map((f) => f.slice(0, -3));

const en = await load("en.ts");
const enKeys = Object.keys(en.messages);
const enTools = Object.keys(en.search.tools);

// --- what the installed engines name -------------------------------------------------------

// the unit categories: CATEGORY_KEYS of src/tools/units.ts, a Record<UnitCategory, Key> (so tsc
// keeps it in step with the engine)
const unitsSource = readFileSync(join(root, "src", "tools", "units.ts"), "utf8");
const categoryBlock = /CATEGORY_KEYS[^=]*=\s*\{([^}]*)\}/.exec(unitsSource)?.[1] ?? "";
const unitCategories = [...categoryBlock.matchAll(/(\w+)\s*:/g)].map((m) => m[1]);
if (unitCategories.length === 0) {
  console.log("FAIL: no unit categories found in CATEGORY_KEYS of src/tools/units.ts");
  failed = true;
}
const UNIT_IDS = unitCategories.flatMap((c) => getUnits(c).map((u) => u.id));

const JSON_CODES = Object.keys(JSON_ERROR_TEMPLATES);
const FILE_SIZE_UNITS = ["B", "KB", "MB", "GB", "TB"];

/** The claims the JWT engine names: a token with every registered claim and the given keys. */
function jwtClaimIds(extra) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const keys = [...new Set(["iss", "sub", "aud", "exp", "nbf", "iat", "jti", ...extra])];
  const r = decodeJwt(`${b64({ alg: "none" })}.${b64(Object.fromEntries(keys.map((k) => [k, 1])))}.`);
  return r.claims.map((c) => c.key);
}

// --- helpers ---------------------------------------------------------------------------------

/** The {placeholders} of a message (all forms of a plural one), sorted. */
function placeholders(value) {
  const texts = typeof value === "string" ? [value] : Object.values(value);
  const names = new Set(texts.flatMap((x) => [...String(x).matchAll(/\{(\w+)\}/g)].map((m) => m[1])));
  return [...names].sort().join(",");
}

const list = (items) => (items.length > 8 ? `${items.slice(0, 8).join(", ")} and ${items.length - 8} more` : items.join(", "));
const blank = (x) => typeof x !== "string" || x.trim() === "";

/**
 * One language: its problems (fail a shipped language) and notes (never fail). English is
 * checked too, as the source: its plural forms, its search words and its `engine` block (which
 * may leave ids out: English passes through).
 */
function checkLanguage(code, data, isEnglish) {
  const problems = [];
  const notes = [];
  const messages = data.messages ?? {};
  const keys = Object.keys(messages);

  // keys, kinds, placeholders, empty strings
  const missing = isEnglish ? [] : enKeys.filter((k) => !(k in messages));
  const extra = keys.filter((k) => !(k in en.messages));
  const wrongKind = [];
  const empty = [];
  for (const k of keys) {
    if (!(k in en.messages)) continue;
    const mine = messages[k];
    const theirs = en.messages[k];
    if (typeof mine !== typeof theirs || (typeof mine === "object" && typeof mine.other !== "string")) {
      wrongKind.push(k);
      continue;
    }
    if (typeof mine === "string" ? blank(mine) : Object.values(mine).some(blank)) empty.push(k);
    if (placeholders(mine) !== placeholders(theirs)) {
      problems.push(`placeholders differ: ${k} {${placeholders(mine)}} vs {${placeholders(theirs)}}`);
    }
  }
  if (missing.length) problems.push(`missing (English shows): ${list(missing)}`);
  if (extra.length) problems.push(`extra: ${list(extra)}`);
  if (wrongKind.length) problems.push(`string vs plural forms (or no "other" form): ${list(wrongKind)}`);
  if (empty.length) problems.push(`empty strings: ${list(empty)}`);

  // plural forms against the language's CLDR plural categories
  let categories;
  try {
    categories = new Intl.PluralRules(code).resolvedOptions().pluralCategories;
  } catch {
    problems.push(`Intl.PluralRules does not know "${code}"`);
    categories = ["other"];
  }
  const lacking = [];
  const unused = [];
  for (const k of keys) {
    const forms = messages[k];
    if (typeof forms !== "object" || forms === null || typeof en.messages[k] !== "object") continue;
    const need = categories.filter((c) => !(c in forms));
    const spare = Object.keys(forms).filter((c) => !categories.includes(c));
    if (need.length) lacking.push(`${k} (${need.join(", ")})`);
    if (spare.length) unused.push(`${k} (${spare.join(", ")})`);
  }
  if (lacking.length) problems.push(`plural forms missing (${categories.join(", ")} needed): ${list(lacking)}`);
  if (unused.length) notes.push(`warning: plural forms "${code}" never uses: ${list(unused)}`);

  // search words
  const search = data.search ?? {};
  const tools = search.tools ?? {};
  const missingTools = enTools.filter((id) => blank(tools[id]));
  const extraTools = Object.keys(tools).filter((id) => !enTools.includes(id));
  if (missingTools.length) problems.push(`no search words: ${list(missingTools)}`);
  if (extraTools.length) problems.push(`search words of unknown tools: ${list(extraTools)}`);
  if (blank(search.stopWords)) problems.push("no stop words (search.stopWords)");

  // the engine block
  const engine = data.engine ?? {};
  const ids = (name, known, block, needAll) => {
    const have = Object.keys(block ?? {});
    const unknown = have.filter((id) => !known.includes(id));
    const absent = needAll ? known.filter((id) => !(id in (block ?? {}))) : [];
    const hollow = have.filter((id) => blank(block[id]));
    if (unknown.length) problems.push(`engine.${name}: ids the engine does not have: ${list(unknown)}`);
    if (absent.length) problems.push(`engine.${name}: missing (English shows): ${list(absent)}`);
    if (hollow.length) problems.push(`engine.${name}: empty: ${list(hollow)}`);
  };
  const needAll = !isEnglish;
  ids("fileSizeUnits", FILE_SIZE_UNITS, engine.fileSizeUnits, needAll);
  ids("units", UNIT_IDS, engine.units, needAll);
  ids("jwtClaims", jwtClaimIds(Object.keys(engine.jwtClaims ?? {})), engine.jwtClaims, needAll);
  ids("jsonErrors", JSON_CODES, engine.jsonErrors, needAll);
  const noSymbol = Object.entries(engine.units ?? {})
    .filter(([id, name]) => UNIT_IDS.includes(id) && !blank(name) && !/\([^)]+\)$/.test(name))
    .map(([id]) => id);
  if (noSymbol.length) problems.push(`engine.units: names without "(symbol)" at the end: ${list(noSymbol)}`);
  for (const [id, template] of Object.entries(engine.jsonErrors ?? {})) {
    if (!JSON_CODES.includes(id) || blank(template)) continue;
    const want = placeholders(JSON_ERROR_TEMPLATES[id]);
    if (placeholders(template) !== want) {
      problems.push(`engine.jsonErrors placeholders differ: ${id} {${placeholders(template)}} vs {${want}}`);
    }
  }
  const sizes = [
    `${keys.length - extra.length}/${enKeys.length} keys`,
    `${enTools.length - missingTools.length}/${enTools.length} tools with search words`,
    `engine: ${Object.keys(engine).length ? Object.keys(engine).join(", ") : "none (English shows)"}`,
  ];
  return { problems, notes, sizes };
}

// --- the languages ---------------------------------------------------------------------------

console.log("App strings (src/i18n), against en.ts and @belun-app/tool-engines");
for (const code of files) {
  if (!registry.has(code)) {
    console.log(`  ${code}: FAIL not in LOCALES of src/i18n/index.ts`);
    failed = true;
  }
}
for (const [code, complete] of registry) {
  if (!files.includes(code)) {
    console.log(`  ${code}: FAIL in LOCALES but src/i18n/${code}.ts is missing`);
    failed = true;
    continue;
  }
  const isEnglish = code === "en";
  const data = isEnglish ? en : await load(`${code}.ts`);
  const { problems, notes, sizes } = checkLanguage(code, data, isEnglish);
  const fail = problems.length > 0 && complete;
  if (fail) failed = true;
  const status = fail ? "FAIL" : problems.length ? "incomplete" : "ok";
  const kind = isEnglish ? " (source)" : complete ? "" : " (work in progress)";
  console.log(`  ${code}: ${status}${kind}, ${sizes.join(", ")}`);
  for (const p of problems) console.log(`    ${p}`);
  for (const n of notes) console.log(`    ${n}`);
}

// --- the Play listing ------------------------------------------------------------------------

const FIELDS = [
  ["App name", 30],
  ["Short description", 80],
  ["Full description", 4000],
  ["Release notes", 500],
];

console.log("\nPlay listing (docs/play-listing), characters / limit");
const listings = readdirSync(listingDir).filter((f) => f.endsWith(".md") && f !== "README.md");
for (const file of listings) {
  const text = readFileSync(join(listingDir, file), "utf8").replace(/\r\n/g, "\n");
  const parts = [];
  let over = false;
  for (const [name, limit] of FIELDS) {
    const at = text.indexOf(`\n## ${name}\n`);
    const m = at < 0 ? null : /^\n## [^\n]+\n+```text\n([\s\S]*?)\n```/.exec(text.slice(at));
    if (!m) {
      parts.push(`${name}: MISSING`);
      over = true;
      continue;
    }
    // Play counts characters, not UTF-16 units: one per code point
    const length = [...m[1]].length;
    if (length > limit) over = true;
    parts.push(`${name.toLowerCase()} ${length}/${limit}${length > limit ? " OVER" : ""}`);
  }
  if (over) failed = true;
  console.log(`  ${file.replace(/\.md$/, "")}: ${over ? "FAIL" : "ok"}, ${parts.join(", ")}`);
}

console.log(failed ? "\ni18n check: FAILED" : "\ni18n check: ok");
process.exit(failed ? 1 : 0);
