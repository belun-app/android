// The web layer's line to MainActivity, through the app's own plugin (BelunShellPlugin.java):
// "Home is drawn, the splash can go". In a desktop browser there is no native side and the call
// does nothing.
import { Capacitor, registerPlugin } from "@capacitor/core";
import { prefs } from "./prefs";
import { applyBars } from "./theme";

interface BelunShell {
  ready(options: { theme: "light" | "dark" | "system" }): Promise<void>;
}

const Shell = registerPlugin<BelunShell>("BelunShell");
const native = Capacitor.isNativePlatform();
let readySent: Promise<void> | null = null;

/**
 * How long shellReady() waits for the native side before it resolves anyway: the splash lets its
 * 950 ms animation finish and holds the wordmark 200 ms before it fades, so the answer can take
 * that long after a fast start.
 */
const READY_CAP = 2000;

/**
 * Tells MainActivity that Home is drawn and resolves when the splash starts to fade out (it first
 * lets its animation reach the wordmark and holds it), or after READY_CAP whatever happens. Safe
 * to call more than once: every call gets the same promise. MainActivity also has a 3 s cap of
 * its own. The bar icons are set again afterwards: removing the splash view resets them below
 * Android 13 (MainActivity puts them back too; this covers the case where the cap removed it
 * first).
 */
export function shellReady(): Promise<void> {
  if (!native) return Promise.resolve();
  if (!readySent) {
    const asked = Shell.ready({ theme: prefs.theme }).then(applyBars, () => {});
    const late = new Promise<void>((resolve) => setTimeout(resolve, READY_CAP));
    readySent = Promise.race([asked, late]);
  }
  return readySent;
}
