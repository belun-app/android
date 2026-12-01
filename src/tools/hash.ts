// Hash generator: type text, pick the function, copy the digest. The digests come from the same
// engine as https://belun.app/dev/hash-generator/ (MD5 in JS, the SHA family via Web Crypto).
import { generateHashes, type HashResult } from "@belun-app/tool-engines/dev/hash-generator";
import { copyText } from "../lib/clipboard";
import { el, t } from "../lib/ui";

type Algo = keyof HashResult;

const ALGOS: { id: Algo; label: string }[] = [
  { id: "md5", label: "MD5" },
  { id: "sha1", label: "SHA-1" },
  { id: "sha256", label: "SHA-256" },
  { id: "sha512", label: "SHA-512" },
];

export function renderHash(root: HTMLElement): void {
  let algo: Algo = "sha256";
  let latest: HashResult | null = null;
  let seq = 0;

  const input = el("textarea", {
    class: "field",
    rows: "5",
    placeholder: t("hash.placeholder"),
    autocapitalize: "off",
    autocomplete: "off",
    spellcheck: "false",
  }) as HTMLTextAreaElement;

  const chips = el("div", { class: "chips", role: "radiogroup", "aria-label": t("hash.algo") });
  const output = el("output", { class: "digest", "aria-live": "polite" });
  const copyBtn = el("button", { class: "btn primary", type: "button", disabled: "" }, t("copy"));

  for (const a of ALGOS) {
    const chip = el(
      "button",
      { class: "chip", type: "button", role: "radio", "aria-checked": String(a.id === algo) },
      a.label,
    );
    chip.addEventListener("click", () => {
      algo = a.id;
      for (const c of chips.children) c.setAttribute("aria-checked", String(c === chip));
      show();
    });
    chips.append(chip);
  }

  function show(): void {
    const value = latest ? latest[algo] : "";
    output.textContent = value || t("hash.empty");
    output.classList.toggle("muted", !value);
    copyBtn.toggleAttribute("disabled", !value);
  }

  input.addEventListener("input", async () => {
    const mine = ++seq;
    const result = await generateHashes(input.value);
    if (mine !== seq) return; // a newer keystroke already finished
    latest = input.value ? result : null;
    show();
  });

  copyBtn.addEventListener("click", async () => {
    if (!latest) return;
    await copyText(latest[algo]);
    copyBtn.textContent = t("copied");
    setTimeout(() => {
      copyBtn.textContent = t("copy");
    }, 1500);
  });

  root.append(
    el("label", { class: "label" }, t("hash.input")),
    input,
    el("div", { class: "label" }, t("hash.algo")),
    chips,
    output,
    copyBtn,
    el("p", { class: "note" }, t("hash.note")),
  );
  show();
}
