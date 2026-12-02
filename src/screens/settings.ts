// Settings: how Home looks and orders its tools, theme and language, and the way to "About".
import { version } from "../../package.json";
import { AVAILABLE, t } from "../i18n";
import { icon } from "../lib/icons";
import {
  type LangChoice,
  type Layout,
  prefs,
  resetUsage,
  setByUsage,
  setLang,
  setLayout,
  setTheme,
  type ThemeChoice,
} from "../lib/prefs";
import { go } from "../lib/router";
import { applyTheme } from "../lib/theme";
import { el } from "../lib/ui";
import { chipRow, externalLink, switchButton, toast } from "../lib/widgets";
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

  // tools opened often move up on Home and in the categories (lib/catalog.ts, rank()); the
  // counts stay on the phone. A tap anywhere on the row flips the switch.
  const usageSwitch = switchButton(t("settings.byUsage"), prefs.byUsage, setByUsage);
  const byUsage = itemRow("div", { class: "item tappable" }, "swap", t("settings.byUsage"), t("settings.byUsageDesc"), usageSwitch);
  byUsage.addEventListener("click", (e) => {
    if (!usageSwitch.contains(e.target as Node)) usageSwitch.click();
  });

  // forgets the counts and the recent tools; the first tap only arms the row, as "Reset Home"
  // does in Customise, so a slip of the thumb does not wipe the history
  const forget = itemRow("button", { type: "button" }, "reset", t("settings.resetUsage"), t("settings.resetUsageDesc"));
  const forgetTitle = forget.querySelector(".item-title") as HTMLElement;
  let armed = 0;
  const disarm = (): void => {
    clearTimeout(armed);
    armed = 0;
    forgetTitle.textContent = t("settings.resetUsage");
    forget.classList.remove("armed");
  };
  forget.addEventListener("click", () => {
    if (!armed) {
      forgetTitle.textContent = t("settings.resetUsageConfirm");
      forget.classList.add("armed");
      armed = window.setTimeout(disarm, 3000);
      return;
    }
    disarm();
    resetUsage();
    toast(t("settings.resetUsageDone"));
  });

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

  // "System", then every language in its own name (src/i18n, LOCALES); a segmented control while
  // they fit, wrapping chips from four choices
  const languages = [
    { id: "system", label: t("lang.system") },
    ...AVAILABLE.map((l) => ({ id: l.code, label: l.name })),
  ];
  const language = chipRow<LangChoice>(
    t("settings.lang"),
    languages,
    languages.some((l) => l.id === prefs.lang) ? prefs.lang : "system",
    (id) => {
      setLang(id);
      // every string is picked when the app starts, so start it again in the new language
      location.reload();
    },
    languages.length > 3 ? "chips" : "segmented",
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
    el("div", { class: "group" }, customize, setting(t("settings.layout"), layout), byUsage, forget),
    sectionHead(t("settings.appearance")),
    el("div", { class: "group" }, setting(t("settings.theme"), theme), setting(t("settings.lang"), language)),
    sectionHead(t("settings.app")),
    el("div", { class: "group" }, about, report),
  );
  return screen(titleBar(t("settings.title")), main, true);
}
