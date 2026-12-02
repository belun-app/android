// The web layer's line to MainActivity, through the app's own plugin (BelunShellPlugin.java):
// "Home is drawn, the splash can go". In a desktop browser there is no native side and the call
// does nothing.
import { Capacitor, registerPlugin } from "@capacitor/core";
import { prefs } from "./prefs";
import { applyBars } from "./theme";

/**
 * MainActivity's answer to ready(). `splash`: the native splash starts to fade out now, so the
 * launch can take over from its "b" (src/lib/intro.ts). `cx`, `cy`: the centre of the splash
 * icon view in physical pixels from the WebView's top left corner; `w`, `h`: its size in physical
 * pixels; `density`: physical pixels per dp. They are missing when the native side could not
 * measure the icon (then the icon is in the middle of the window).
 */
export interface Handover {
  splash: boolean;
  cx?: number;
  cy?: number;
  w?: number;
  h?: number;
  density?: number;
}

interface BelunShell {
  ready(options: { theme: "light" | "dark" | "system" }): Promise<Handover>;
}

const Shell = registerPlugin<BelunShell>("BelunShell");
const native = Capacitor.isNativePlatform();
const NO_SPLASH: Handover = { splash: false };
let readySent: Promise<Handover> | null = null;

/**
 * How long shellReady() waits for the native side before it resolves anyway: the splash lets its
 * 900 ms story finish before it fades, so the answer can take that long after a fast start.
 */
const READY_CAP = 2000;

/**
 * Tells MainActivity that Home is drawn and resolves when the splash starts to fade out (it first
 * lets its story reach the "b"), with where its icon is; or after READY_CAP whatever happens,
 * without a splash to take over from. Safe to call more than once: every call gets the same
 * promise. MainActivity also has a 3 s cap of its own. The bar icons are set again afterwards:
 * removing the splash view resets them below Android 13 (MainActivity puts them back too; this
 * covers the case where the cap removed it first).
 */
export function shellReady(): Promise<Handover> {
  if (!native) return Promise.resolve(NO_SPLASH);
  if (!readySent) {
    const asked = Shell.ready({ theme: prefs.theme }).then(
      (answer) => {
        applyBars();
        return answer && typeof answer.splash === "boolean" ? answer : NO_SPLASH;
      },
      () => NO_SPLASH,
    );
    const late = new Promise<Handover>((resolve) => setTimeout(() => resolve(NO_SPLASH), READY_CAP));
    readySent = Promise.race([asked, late]);
  }
  return readySent;
}
