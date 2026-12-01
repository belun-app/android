import "./styles.css";
import { el, lang, t } from "./lib/ui";
import { renderHash } from "./tools/hash";

interface Tool {
  id: string;
  title: () => string;
  desc: () => string;
  render?: (root: HTMLElement) => void;
}

// v1 grows from here; the full list is in docs/mobile/android-v1-spec.md of the site repo.
const UTILITIES: Tool[] = [
  { id: "hash", title: () => t("hash.title"), desc: () => t("hash.desc"), render: renderHash },
];

const app = document.getElementById("app") as HTMLElement;
document.documentElement.lang = lang;

function home(): void {
  const list = el("ul", { class: "list" });
  for (const tool of UTILITIES) {
    const item = el(
      "button",
      { class: "card", type: "button" },
      el("span", { class: "card-title" }, tool.title()),
      el("span", { class: "card-desc" }, tool.desc()),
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
  app.replaceChildren(el("header", { class: "bar" }, back, el("h1", {}, tool.title())), body);
  tool.render?.(body);
}

function route(): void {
  const tool = UTILITIES.find((x) => x.id === location.hash.slice(1));
  if (tool) open(tool);
  else home();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
