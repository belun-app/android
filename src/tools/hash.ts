// Hash generator. Text: MD5, SHA-1, SHA-256, SHA-512 from the engine of
// https://belun.app/dev/hash-generator/ (MD5 in JS, the SHA family via Web Crypto).
// File: the streaming MD5 / SHA-1 / SHA-256 of https://belun.app/file/file-hash-checker/. The
// engine has no progress callback, so the file is fed to it here in 4 MB slices: memory stays
// flat for a multi-gigabyte download and the progress bar moves between slices.
import { generateHashes, type HashResult } from "@belun-app/tool-engines/dev/hash-generator";
import {
  ALGORITHM_LABELS,
  compareHash,
  createFileHasher,
  type FileHashResult,
  formatFileSize,
  type HashAlgorithm,
} from "@belun-app/tool-engines/file/file-hash-checker";
import { icon } from "../lib/icons";
import { el, lang, t } from "../lib/ui";
import { chipRow, copyButton, privacyNote, resultRow, setSiteLink, siteLink, textField } from "../lib/widgets";

type Algo = keyof HashResult;
type Mode = "text" | "file";

const ALGOS: { id: Algo; label: string }[] = [
  { id: "md5", label: "MD5" },
  { id: "sha1", label: "SHA-1" },
  { id: "sha256", label: "SHA-256" },
  { id: "sha512", label: "SHA-512" },
];

const FILE_ALGOS: HashAlgorithm[] = ["md5", "sha1", "sha256"];
const CHUNK = 4 * 1024 * 1024;
const PATHS: Record<Mode, string> = { text: "dev/hash-generator", file: "file/file-hash-checker" };
const RU_SIZE_UNITS: Record<string, string> = { B: "Б", KB: "КБ", MB: "МБ", GB: "ГБ", TB: "ТБ" };

/** The engine prints "1.50 MB"; Russian wants "1,50 МБ". */
function fileSize(bytes: number): string {
  const text = formatFileSize(bytes);
  if (lang !== "ru") return text;
  const [num, unit] = text.split(" ");
  return `${num.replace(".", ",")} ${RU_SIZE_UNITS[unit] ?? unit}`;
}

function textPanel(): HTMLElement {
  let algo: Algo = "sha256";
  let latest: HashResult | null = null;
  let seq = 0;

  const input = textField(t("hash.placeholder"), 5, "hash-text");
  const output = el("output", { class: "digest", "aria-live": "polite" });
  const copy = copyButton(() => (latest ? latest[algo] : ""), t("copy"), "btn primary");

  function show(): void {
    const value = latest ? latest[algo] : "";
    output.textContent = value || t("hash.empty");
    output.classList.toggle("muted", !value);
    copy.disabled = !value;
  }

  input.addEventListener("input", async () => {
    const mine = ++seq;
    const result = await generateHashes(input.value);
    if (mine !== seq) return; // a newer keystroke already finished
    latest = input.value ? result : null;
    show();
  });

  const algos = chipRow(t("hash.algo"), ALGOS, algo, (id) => {
    algo = id;
    show();
  });

  show();
  return el(
    "div",
    { class: "panel" },
    el("label", { class: "label", for: "hash-text" }, t("hash.input")),
    input,
    el("div", { class: "label" }, t("hash.algo")),
    algos,
    output,
    copy,
    privacyNote(t("hash.note")),
  );
}

function filePanel(): HTMLElement {
  let result: FileHashResult | null = null;
  let seq = 0;

  const picker = el("input", { type: "file", hidden: "" });
  const pick = el("button", { class: "btn primary", type: "button" }, icon("file", 18), t("hash.pick"));
  const info = el("p", { class: "file-info", "aria-live": "polite" });
  const progress = el("progress", { max: "100", value: "0", hidden: "", "aria-label": t("hash.reading") });
  const rows = el("div", { class: "rows" });
  const expected = el("input", {
    id: "hash-expected",
    class: "field",
    type: "text",
    placeholder: t("hash.expectedPlaceholder"),
    autocapitalize: "off",
    autocomplete: "off",
    spellcheck: "false",
  });
  const verdict = el("p", { class: "verdict", "aria-live": "polite" });

  const panel = el(
    "div",
    { class: "panel" },
    picker,
    pick,
    info,
    progress,
    rows,
    el("label", { class: "label", for: "hash-expected" }, t("hash.expected")),
    expected,
    verdict,
    privacyNote(t("hash.fileNote")),
  );

  function compare(): void {
    const c = compareHash(result, expected.value);
    verdict.classList.remove("ok", "bad");
    if (c.status === "empty") {
      verdict.textContent = "";
    } else if (c.status === "invalid") {
      verdict.textContent = t("hash.invalid");
      verdict.classList.add("bad");
    } else if (!result) {
      verdict.textContent = t("hash.needFile");
    } else {
      const a = c.algorithm ? ALGORITHM_LABELS[c.algorithm] : "";
      verdict.textContent = t(c.matched ? "hash.match" : "hash.mismatch", { a });
      verdict.classList.add(c.matched ? "ok" : "bad");
    }
  }

  async function hashFile(file: File): Promise<void> {
    const mine = ++seq;
    result = null;
    rows.replaceChildren();
    compare();
    info.textContent = `${file.name} · ${fileSize(file.size)}`;
    progress.value = 0;
    progress.hidden = false;
    try {
      const hasher = createFileHasher();
      for (let at = 0; at < file.size; at += CHUNK) {
        const chunk = new Uint8Array(await file.slice(at, at + CHUNK).arrayBuffer());
        // another file was picked or the screen was closed: stop reading this one
        if (mine !== seq || !panel.isConnected) return;
        hasher.update(chunk);
        progress.value = Math.round((Math.min(at + CHUNK, file.size) / file.size) * 100);
      }
      result = hasher.digest();
    } catch {
      if (mine === seq) info.textContent = t("hash.fileError");
    } finally {
      if (mine === seq) progress.hidden = true;
    }
    const done = result;
    if (mine !== seq || !done) return;
    rows.replaceChildren(...FILE_ALGOS.map((a) => resultRow(ALGORITHM_LABELS[a], done[a])));
    compare();
  }

  pick.addEventListener("click", () => picker.click());
  picker.addEventListener("change", () => {
    const file = picker.files?.[0];
    picker.value = ""; // so picking the same file again hashes it again
    if (file) void hashFile(file);
  });
  expected.addEventListener("input", compare);
  return panel;
}

export function renderHash(root: HTMLElement): void {
  const text = textPanel();
  const file = filePanel();
  file.hidden = true;
  const link = siteLink(PATHS.text);
  const modes = chipRow<Mode>(
    t("hash.mode"),
    [
      { id: "text", label: t("hash.modeText") },
      { id: "file", label: t("hash.modeFile") },
    ],
    "text",
    (mode) => {
      // both panels stay alive, so a file being hashed keeps going while the text tab is open
      text.hidden = mode !== "text";
      file.hidden = mode !== "file";
      setSiteLink(link, PATHS[mode]);
    },
    "segmented",
  );
  root.append(modes, text, file, link);
}
