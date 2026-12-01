// Settings: how Home looks, theme and language, and the way to "About".
import { version } from "../../package.json";
import { icon } from "../lib/icons";
import { type LangChoice, type Layout, prefs, setLang, setLayout, setTheme, type ThemeChoice } from "../lib/prefs";
import { go } from "../lib/router";
import { applyTheme } from "../lib/theme";
import { el, t } from "../lib/ui";
import { chipRow, externalLink } from "../lib/widgets";
import { itemRow, screen, sectionHead, tile, titleBar } from "./parts";

function setting(label: string, control: HTMLElement): HTMLElement {
  return el("div", { class: "setting" }, el("span", { class: "setting-label" }, label), control);
}

export function settingsScreen(): HTMLElement {
  const customize = itemRow(
    "button",
    { type: "button" },
    "sliders",
    t("settings.customize"),
    t("settings.customizeDesc"),
    icon("chevron", 20),
  );
  customize.addEventListener("click", () => go({ name: "customize" }));

  const layout = chipRow<Layout>(
    t("settings.layout"),
    [
      { id: "grid", label: t("layout.grid"), icon: "grid" },
      { id: "list", label: t("layout.list"), icon: "list" },
    ],
    prefs.layout,
    setLayout,
    "segmented",
  );

  const theme = chipRow<ThemeChoice>(
    t("settings.theme"),
    [
      { id: "system", label: t("theme.system") },
      { id: "light", label: t("theme.light") },
      { id: "dark", label: t("theme.dark") },
    ],
    prefs.theme,
    (id) => {
      setTheme(id);
      applyTheme();
    },
    "segmented",
  );

  const language = chipRow<LangChoice>(
    t("settings.lang"),
    [
      { id: "system", label: t("lang.system") },
      { id: "en", label: "English" },
      { id: "ru", label: "Русский" },
    ],
    prefs.lang,
    (id) => {
      setLang(id);
      // every string is picked when the app starts, so start it again in the new language
      location.reload();
    },
    "segmented",
  );

  const about = itemRow(
    "button",
    { type: "button" },
    "info",
    t("settings.about"),
    t("about.version", { v: version }),
    icon("chevron", 20),
  );
  about.addEventListener("click", () => go({ name: "about" }));

  const report = externalLink("mailto:hello@belun.app", "item");
  report.append(
    tile("mail", 20),
    el(
      "span",
      { class: "item-text" },
      el("span", { class: "item-title" }, t("settings.report")),
      el("span", { class: "item-desc" }, t("settings.reportDesc")),
    ),
    icon("external", 18),
  );

  const main = el(
    "main",
    { class: "content" },
    sectionHead(t("settings.home")),
    el("div", { class: "group" }, customize, setting(t("settings.layout"), layout)),
    sectionHead(t("settings.appearance")),
    el("div", { class: "group" }, setting(t("settings.theme"), theme), setting(t("settings.lang"), language)),
    sectionHead(t("settings.app")),
    el("div", { class: "group" }, about, report),
  );
  return screen(titleBar(t("settings.title")), main, true);
}
