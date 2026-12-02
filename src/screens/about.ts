// About: what the app is, what it promises about your data, and where to find the rest.
import { version } from "../../package.json";
import { brandMark } from "../lib/brand";
import { belunFigure } from "../lib/figure";
import { icon, type IconName } from "../lib/icons";
import { onLeave } from "../lib/router";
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

const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** End of the figure's 5 s cycle: the resting pose again. */
const CYCLE = 5;

/**
 * Belun at the top of About. He waves once when the screen opens (from 1.2 s of his timeline, so
 * the arm rises 300 ms after the screen has slid in) and again on a tap (from 1.4 s); at the end
 * of the cycle he is paused at rest. Leaving the screen or the app stops him at rest. With
 * reduced motion he stays at rest and is a plain picture.
 */
function mascot(): HTMLElement {
  const svg = belunFigure(144);
  if (reducedMotion() || typeof svg.setCurrentTime !== "function") {
    // pauseAnimations() on an SVG that is not on the page yet does not hold once it is put
    // there, so the still picture has no animations at all: Belun at rest (time 0)
    for (const a of svg.querySelectorAll("animate, animateTransform, animateMotion, set")) a.remove();
    return el("div", { class: "figure-box", "aria-hidden": "true" }, svg);
  }
  const btn = el("button", { class: "figure-box figure-btn", type: "button", "aria-label": t("about.figure") }, svg);
  let timer = 0;
  let playing = false;

  const stop = (): void => {
    clearTimeout(timer);
    playing = false;
    svg.pauseAnimations();
    svg.setCurrentTime(0);
  };
  const play = (from: number): void => {
    if (playing || !svg.isConnected) return;
    playing = true;
    svg.setCurrentTime(from);
    svg.unpauseAnimations();
    timer = window.setTimeout(stop, (CYCLE - from) * 1000);
  };
  const onHide = (): void => {
    if (document.hidden) stop();
  };

  btn.addEventListener("click", () => play(1.4));
  document.addEventListener("visibilitychange", onHide);
  onLeave(() => {
    stop();
    document.removeEventListener("visibilitychange", onHide);
  });
  // the screen is put on the page right after it is built
  requestAnimationFrame(() => {
    stop();
    play(1.2);
  });
  return btn;
}

/** "Why Belun": the folk tale, and the logo drawn from his staff and sack. */
function whyBelun(): HTMLElement[] {
  const mark = brandMark(56, false, "belunWhyHit");
  if (!reducedMotion() && "IntersectionObserver" in window) {
    // the story plays once when the mark is fully on screen; a tap on it replays it (SMIL)
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        for (const a of mark.querySelectorAll<SVGAnimationElement>("animate, animateTransform")) {
          a.beginElement();
        }
      },
      { threshold: 1 },
    );
    seen.observe(mark);
    onLeave(() => seen.disconnect());
  }
  return [
    sectionHead(t("about.whyTitle")),
    el("p", { class: "lead" }, t("about.whyText")),
    el("div", { class: "why-mark" }, mark, el("p", { class: "lead" }, t("about.whyMark"))),
  ];
}

export function aboutScreen(): HTMLElement {
  const hero = el(
    "div",
    { class: "about-hero" },
    mascot(),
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
    ...whyBelun(),
    note(t("about.footer", { y: new Date().getFullYear() }), "note center"),
  );
  return screen(backBar(t("about.title")), main);
}
