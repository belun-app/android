// The web layer's line to MainActivity, through the app's own plugin (BelunShellPlugin.java):
// where the WebView sits in the window, and "the first frame is on screen, take the splash
// away". In a desktop browser there is no native side and both calls do nothing.
import { Capacitor, registerPlugin } from "@capacitor/core";
import { prefs } from "./prefs";
import { applyBars } from "./theme";

interface BelunShell {
  ready(options: { theme: "light" | "dark" | "system" }): Promise<void>;
  layout(): Promise<{ dy: number }>;
}

const Shell = registerPlugin<BelunShell>("BelunShell");
const native = Capacitor.isNativePlatform();
let readySent = false;

/**
 * Removes the native splash. Safe to call more than once; MainActivity also has a 3 s cap. The
 * bar icons are set again afterwards: removing the splash view resets them below Android 13
 * (MainActivity puts them back too; this covers the case where the cap removed it first).
 */
export function shellReady(): void {
  if (!native || readySent) return;
  readySent = true;
  Shell.ready({ theme: prefs.theme }).then(applyBars, () => {});
}

/**
 * How far the middle of the WebView is below the middle of the native splash, in CSS px: 0 when
 * the app is edge to edge; on old WebViews, where Capacitor pads the window instead, half the
 * difference of the top and bottom padding. Gives 0 if the answer does not come within 250 ms.
 */
export function shellOffset(): Promise<number> {
  if (!native) return Promise.resolve(0);
  const late = new Promise<number>((resolve) => setTimeout(() => resolve(0), 250));
  const asked = Shell.layout().then(
    (r) => (Number.isFinite(r.dy) && Math.abs(r.dy) < 200 ? r.dy : 0),
    () => 0,
  );
  return Promise.race([asked, late]);
}
