// Encode / decode text as Base64, URL percent-encoding or hex bytes, on the engines of
// https://belun.app/dev/base64/, /dev/url-encoder/ and /dev/text-to-hex-converter/.
// The engines' error strings are English, so only their success/failure is used here.
import { decodeBase64, encodeBase64 } from "@belun-app/tool-engines/dev/base64";
import { hexToText, textToHex } from "@belun-app/tool-engines/dev/text-to-hex-converter";
import { decodeURL, encodeURL } from "@belun-app/tool-engines/dev/url-encoder";
import { type Key, t } from "../i18n";
import { icon } from "../lib/icons";
import { el } from "../lib/ui";
import { chipRow, copyButton, privacyNote, selectChip, setSiteLink, siteLink, textField } from "../lib/widgets";

type Mode = "base64" | "url" | "hex";
type Dir = "encode" | "decode";

const PATHS: Record<Mode, string> = {
  base64: "dev/base64",
  url: "dev/url-encoder",
  hex: "dev/text-to-hex-converter",
};

function convert(mode: Mode, dir: Dir, text: string): { out: string; error: Key | null } {
  if (mode === "base64") {
    if (dir === "encode") return { out: encodeBase64(text), error: null };
    const r = decodeBase64(text);
    return r.result === null ? { out: "", error: "enc.badBase64" } : { out: r.result, error: null };
  }
  if (mode === "url") {
    if (dir === "encode") return { out: encodeURL(text), error: null };
    const r = decodeURL(text);
    return r.result === null ? { out: "", error: "enc.badUrl" } : { out: r.result, error: null };
  }
  if (dir === "encode") return { out: textToHex(text).hex, error: null };
  const r = hexToText(text);
  return r.isValid ? { out: r.text, error: null } : { out: "", error: "enc.badHex" };
}

export function renderEncode(root: HTMLElement): void {
  let mode: Mode = "base64";
  let dir: Dir = "encode";
  let result = "";

  const input = textField(t("enc.placeholderEncode"), 5, "enc-input");
  const output = el("output", { class: "digest text", "aria-live": "polite" });
  const error = el("p", { class: "verdict bad", "aria-live": "polite" });
  const copy = copyButton(() => result, t("copy"), "btn primary");
  const swap = el("button", { class: "btn", type: "button" }, icon("swap", 18), t("enc.swap"));
  const link = siteLink(PATHS[mode]);

  const modes = chipRow<Mode>(
    t("enc.mode"),
    [
      { id: "base64", label: "Base64" },
      { id: "url", label: "URL" },
      { id: "hex", label: "HEX" },
    ],
    mode,
    (id) => {
      mode = id;
      setSiteLink(link, PATHS[mode]);
      update();
    },
  );
  const dirs = chipRow<Dir>(
    t("enc.dir"),
    [
      { id: "encode", label: t("enc.encode") },
      { id: "decode", label: t("enc.decode") },
    ],
    dir,
    (id) => setDir(id),
    "segmented",
  );

  function setDir(next: Dir): void {
    dir = next;
    selectChip(dirs, dir);
    input.placeholder = t(dir === "encode" ? "enc.placeholderEncode" : "enc.placeholderDecode");
    update();
  }

  function update(): void {
    const text = input.value;
    const r = text ? convert(mode, dir, text) : { out: "", error: null };
    result = r.out;
    output.textContent = result || t("enc.empty");
    output.classList.toggle("muted", !result);
    error.textContent = r.error ? t(r.error) : "";
    copy.disabled = !result;
    swap.disabled = !result;
  }

  input.addEventListener("input", update);
  swap.addEventListener("click", () => {
    if (!result) return;
    input.value = result;
    setDir(dir === "encode" ? "decode" : "encode");
  });

  root.append(
    modes,
    dirs,
    el("label", { class: "label", for: "enc-input" }, t("enc.input")),
    input,
    error,
    output,
    el("div", { class: "actions" }, copy, swap),
    privacyNote(),
    link,
  );
  update();
}
