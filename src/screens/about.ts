// About: what the app is, what it promises about your data, and where to find the rest.
import { version } from "../../package.json";
import { brandMark } from "../lib/brand";
import { icon, type IconName } from "../lib/icons";
import { el, type Key, lang, t } from "../lib/ui";
import { externalLink, note, siteUrl } from "../lib/widgets";
import { backBar, screen, sectionHead, tile } from "./parts";

const FACTS: { icon: IconName; title: Key; text: Key }[] = [
  { icon: "phone", title: "about.localTitle", text: "about.localText" },
  { icon: "shield", title: "about.freeTitle", text: "about.freeText" },
  { icon: "code", title: "about.openTitle", text: "about.openText" },
  { icon: "key", title: "about.permTitle", text: "about.permText" },
];

function link(href: string, iconName: IconName, title: string, desc: string): HTMLAnchorElement {
  return externalLink(
    href,
    "item",
    tile(iconName, 20),
    el(
      "span",
      { class: "item-text" },
      el("span", { class: "item-title" }, title),
      el("span", { class: "item-desc" }, desc),
    ),
    icon("external", 18),
  );
}

export function aboutScreen(): HTMLElement {
  const hero = el(
    "div",
    { class: "about-hero" },
    brandMark(72, true, "belunAboutHit"),
    el("h2", {}, t("app.title")),
    el("p", { class: "muted" }, t("about.version", { v: version })),
  );

  const facts = el("div", { class: "group" });
  for (const fact of FACTS) {
    facts.append(
      el(
        "div",
        { class: "item" },
        tile(fact.icon, 20),
        el(
          "span",
          { class: "item-text" },
          el("span", { class: "item-title" }, t(fact.title)),
          el("span", { class: "item-desc" }, t(fact.text)),
        ),
      ),
    );
  }

  const privacy = `https://belun.app/${lang === "ru" ? "ru/" : ""}privacy/android/`;
  const links = el(
    "div",
    { class: "group" },
    link(siteUrl(""), "globe", "belun.app", t("about.siteDesc")),
    link(privacy, "shield", t("about.privacy"), "belun.app/privacy/android"),
    link("https://github.com/belun-app/android", "code", t("about.source"), "github.com/belun-app/android"),
    link(
      "https://github.com/belun-app/tool-engines",
      "braces",
      t("about.engines"),
      "github.com/belun-app/tool-engines",
    ),
    link("mailto:hello@belun.app", "mail", "hello@belun.app", t("about.emailDesc")),
  );

  const main = el(
    "main",
    { class: "content" },
    hero,
    el("p", { class: "lead" }, t("about.lead")),
    facts,
    sectionHead(t("about.links")),
    links,
    note(t("about.linksNote")),
    note(t("about.footer", { y: new Date().getFullYear() }), "note center"),
  );
  return screen(backBar(t("about.title")), main);
}
