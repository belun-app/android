import "./styles.css";
import { el, type Key, lang, t } from "./lib/ui";
import { renderCounter } from "./tools/counter";
import { renderEncode } from "./tools/encode";
import { renderHash } from "./tools/hash";
import { renderJson } from "./tools/json";
import { renderJwt } from "./tools/jwt";
import { renderPassword } from "./tools/password";
import { renderQr } from "./tools/qr";
import { renderTimestamp } from "./tools/timestamp";
import { renderUnits } from "./tools/units";
import { renderUuid } from "./tools/uuid";

interface Tool {
  id: string;
  /** Keys of the card's title and one-line description in lib/ui.ts. */
  title: Key;
  desc: Key;
  render: (root: HTMLElement) => void;
}

// The ten v1 utilities of docs/mobile/android-v1-spec.md (site repo), §2.1, in that order.
const UTILITIES: Tool[] = [
  { id: "hash", title: "hash.title", desc: "hash.desc", render: renderHash },
  { id: "password", title: "pw.title", desc: "pw.desc", render: renderPassword },
  { id: "encode", title: "enc.title", desc: "enc.desc", render: renderEncode },
  { id: "uuid", title: "uuid.title", desc: "uuid.desc", render: renderUuid },
  { id: "json", title: "json.title", desc: "json.desc", render: renderJson },
  { id: "qr", title: "qr.title", desc: "qr.desc", render: renderQr },
  { id: "counter", title: "cnt.title", desc: "cnt.desc", render: renderCounter },
  { id: "timestamp", title: "ts.title", desc: "ts.desc", render: renderTimestamp },
  { id: "units", title: "unit.title", desc: "unit.desc", render: renderUnits },
  { id: "jwt", title: "jwt.title", desc: "jwt.desc", render: renderJwt },
];

const app = document.getElementById("app") as HTMLElement;
document.documentElement.lang = lang;

function home(): void {
  const list = el("ul", { class: "list" });
  for (const tool of UTILITIES) {
    const item = el(
      "button",
      { class: "card", type: "button" },
      el("span", { class: "card-title" }, t(tool.title)),
      el("span", { class: "card-desc" }, t(tool.desc)),
    );
    item.addEventListener("click", () => {
      location.hash = tool.id;
    });
    list.append(el("li", {}, item));
  }
  app.replaceChildren(
    el(
      "header",
      { class: "top" },
      el("h1", {}, t("app.title")),
      el("p", { class: "tagline" }, t("app.tagline")),
    ),
    el("h2", { class: "section" }, t("section.utilities")),
    list,
    el("h2", { class: "section" }, t("section.checks")),
    el("p", { class: "note" }, t("soon")),
  );
}

function open(tool: Tool): void {
  const back = el("button", { class: "back", type: "button", "aria-label": t("back") }, "←");
  back.addEventListener("click", () => history.back());
  const body = el("main", { class: "tool" });
  app.replaceChildren(el("header", { class: "bar" }, back, el("h1", {}, t(tool.title))), body);
  tool.render(body);
}

function route(): void {
  const tool = UTILITIES.find((x) => x.id === location.hash.slice(1));
  if (tool) open(tool);
  else home();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
