// npm run i18n:check: every language of the app against English, and the lengths of the Play
// listing texts. No dependencies: Node reads the language files with --experimental-strip-types
// (they import types only). Fails (exit code 1) when a shipped language misses or has extra keys,
// a placeholder differs from English, or a listing field is over its limit; a work-in-progress
// language (complete: false) is reported but does not fail the check.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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

/** The {placeholders} of a message (all forms of a plural one), sorted. */
function placeholders(value) {
  const texts = typeof value === "string" ? [value] : Object.values(value);
  const names = new Set(texts.flatMap((x) => [...x.matchAll(/\{(\w+)\}/g)].map((m) => m[1])));
  return [...names].sort().join(",");
}

const list = (items) => (items.length > 8 ? `${items.slice(0, 8).join(", ")} and ${items.length - 8} more` : items.join(", "));

console.log("App strings (src/i18n), against en.ts");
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
  if (code === "en") {
    console.log(`  en: ${enKeys.length} keys, ${enTools.length} tools with search words (source)`);
    continue;
  }
  const data = await load(`${code}.ts`);
  const messages = data.messages ?? {};
  const keys = Object.keys(messages);
  const missing = enKeys.filter((k) => !(k in messages));
  const extra = keys.filter((k) => !(k in en.messages));
  const wrongKind = [];
  const wrongVars = [];
  for (const k of keys) {
    if (!(k in en.messages)) continue;
    const mine = messages[k];
    const theirs = en.messages[k];
    if (typeof mine !== typeof theirs || (typeof mine === "object" && typeof mine.other !== "string")) {
      wrongKind.push(k);
    } else if (placeholders(mine) !== placeholders(theirs)) {
      wrongVars.push(`${k} {${placeholders(mine)}} vs {${placeholders(theirs)}}`);
    }
  }
  const tools = data.search?.tools ?? {};
  const missingTools = enTools.filter((id) => !tools[id]);
  const extraTools = Object.keys(tools).filter((id) => !enTools.includes(id));
  const engine = Object.keys(data.engine ?? {});

  const bad = missing.length + extra.length + wrongKind.length + wrongVars.length + extraTools.length > 0;
  const fail = bad && complete;
  if (fail) failed = true;
  const status = fail ? "FAIL" : bad || missingTools.length ? "incomplete" : "ok";
  console.log(
    `  ${code}: ${status}${complete ? "" : " (work in progress)"}, ` +
      `${keys.length - extra.length}/${enKeys.length} keys, ` +
      `${enTools.length - missingTools.length}/${enTools.length} tools with search words, ` +
      `engine: ${engine.length ? engine.join(", ") : "none (English shows)"}`,
  );
  if (missing.length) console.log(`    missing (English shows): ${list(missing)}`);
  if (extra.length) console.log(`    extra: ${list(extra)}`);
  if (wrongKind.length) console.log(`    string vs plural forms (or no "other" form): ${list(wrongKind)}`);
  for (const v of wrongVars) console.log(`    placeholders differ: ${v}`);
  if (missingTools.length) console.log(`    no search words: ${list(missingTools)}`);
  if (extraTools.length) console.log(`    search words of unknown tools: ${list(extraTools)}`);
}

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
