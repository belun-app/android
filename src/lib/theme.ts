// Light and dark themes. "System" leaves the choice to prefers-color-scheme (styles.css);
// "Light" and "Dark" set data-theme on <html>, which overrides it. The icons of the Android
// status and navigation bars are switched to match, so they stay readable when the app theme
// differs from the phone's.
import { SystemBars, SystemBarsStyle } from "@capacitor/core";
import { prefs } from "./prefs";

export function applyTheme(): void {
  const root = document.documentElement;
  if (prefs.theme === "system") delete root.dataset.theme;
  else root.dataset.theme = prefs.theme;
  applyBars();
}

/**
 * Sets the bar icons for the app's theme. Also called once the native splash has gone
 * (shell.ts): below Android 13 the splash library resets the bars when its view is removed.
 */
export function applyBars(): void {
  const style =
    prefs.theme === "dark"
      ? SystemBarsStyle.Dark
      : prefs.theme === "light"
        ? SystemBarsStyle.Light
        : SystemBarsStyle.Default;
  // in a desktop browser there are no system bars to style
  SystemBars.setStyle({ style }).catch(() => {});
}
