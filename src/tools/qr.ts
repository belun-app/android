// QR code generator on the engine of https://belun.app/utility/qr-code-generator/. The engine
// returns the module matrix; it is drawn here as an SVG (one path, dark modules merged into
// horizontal runs), always black on white with the 4-module quiet zone scanners expect.
import { generateQrCode } from "@belun-app/tool-engines/utility/qr-code-generator";
import { t } from "../i18n";
import { el } from "../lib/ui";
import { copyButton, debounce, privacyNote, siteLink, textField } from "../lib/widgets";

const SVG_NS = "http://www.w3.org/2000/svg";
const QUIET = 4;

function svgNode(tag: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function qrSvg(matrix: boolean[][]): SVGElement {
  const size = matrix.length + QUIET * 2;
  let d = "";
  matrix.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      let run = 1;
      while (row[x + run]) run++;
      d += `M${x + QUIET} ${y + QUIET}h${run}v1h-${run}z`;
      x += run - 1;
    }
  });
  const svg = svgNode("svg", {
    viewBox: `0 0 ${size} ${size}`,
    role: "img",
    "aria-label": t("qr.alt"),
    "shape-rendering": "crispEdges",
  });
  svg.append(
    svgNode("rect", { width: String(size), height: String(size), fill: "#ffffff" }),
    svgNode("path", { d, fill: "#000000" }),
  );
  return svg;
}

export function renderQr(root: HTMLElement): void {
  const input = textField(t("qr.placeholder"), 3, "qr-input");
  const box = el("div", { class: "qr", "aria-live": "polite" });
  const error = el("p", { class: "verdict bad", "aria-live": "polite" });
  const copy = copyButton(() => input.value, t("qr.copyText"));
  // TODO(v1): "Share" and "Save PNG" — draw the matrix on a canvas, then @capacitor/share +
  // @capacitor/filesystem (cache dir) per spec §2.1; neither plugin is a dependency yet.

  function update(): void {
    const text = input.value;
    copy.disabled = !text;
    const r = text ? generateQrCode(text) : null;
    if (!r || r.error || r.matrix.length === 0) {
      box.replaceChildren(el("span", { class: "muted" }, t("qr.empty")));
      box.classList.add("empty");
      error.textContent = r?.error ? t("qr.tooLong") : "";
      return;
    }
    error.textContent = "";
    box.classList.remove("empty");
    box.replaceChildren(qrSvg(r.matrix));
  }

  input.addEventListener("input", debounce(update));

  root.append(
    el("label", { class: "label", for: "qr-input" }, t("qr.input")),
    input,
    error,
    box,
    copy,
    privacyNote(),
    siteLink("utility/qr-code-generator"),
  );
  update();
}
