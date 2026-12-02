// Navigation on top of the browser history, so the Android back button and the back gesture
// work without extra code: MainActivity sends "back" to the WebView history while there is
// one and closes the app when there is none.
//
// Every history entry remembers its depth (`history.state.d`): Home is 0, a screen opened from
// it is 1, and so on. The depth tells a step back from a step forward (for the transition) and
// lets the Home tab return to the first entry instead of piling Home on top of the stack, so
// "back" on Home always leaves the app and never loops through old screens.
//
// A full-screen layer inside a screen (the screen test's colours) is a history entry too, with
// the same address: "back" closes the layer first and stays in the tool.

export type TabName = "home" | "search" | "settings";
export type RouteName = TabName | "customize" | "about" | "tool";

export interface Route {
  name: RouteName;
  /** Tool id for the "tool" route. */
  id?: string;
}

/** How the new screen comes in. */
export type Motion = "none" | "forward" | "back" | "fade";

type Render = (route: Route, motion: Motion) => void;

const NAMES: readonly RouteName[] = ["home", "search", "settings", "customize", "about", "tool"];

let render: Render = () => {};
let lastDepth = 0;
let nextMotion: Motion | null = null;
/** What the current screen asked to run when it goes away (stop sound, vibration, timers). */
let leaving: (() => void)[] = [];
/** Closes the open layer; set while a layer's history entry is the current one. */
let layerClose: (() => void) | null = null;
/** closeLayer() has closed the layer already: the popstate of its step back only updates the depth. */
let layerStepBack = false;

/** Runs `fn` once when the current screen is replaced by another one. */
export function onLeave(fn: () => void): void {
  leaving.push(fn);
}

function show(route: Route, motion: Motion): void {
  const fns = leaving;
  leaving = [];
  layerClose = null;
  for (const fn of fns) {
    try {
      fn();
    } catch {
      // a screen that fails to clean up must not stop the next one from showing
    }
  }
  render(route, motion);
}

/**
 * Opens a layer over the current screen as one more history entry, so the Android back button
 * (MainActivity walks the WebView history) calls `close` instead of leaving the screen.
 */
export function openLayer(close: () => void): void {
  history.pushState({ d: depth() + 1, layer: true }, "");
  lastDepth = depth();
  layerClose = close;
}

/** Closes the open layer from inside the page (a key or a button): the same step back. */
export function closeLayer(): void {
  if (!layerClose) return;
  // cleared before the step back, so a second quick Escape does not go back twice
  const close = layerClose;
  layerClose = null;
  layerStepBack = true;
  close();
  history.back();
}

function depth(): number {
  const state = history.state as { d?: unknown } | null;
  return typeof state?.d === "number" ? state.d : 0;
}

function parse(hash: string): Route {
  const [name, id] = hash.replace(/^#\/?/, "").split("/");
  if (name === "tool" && id) return { name: "tool", id };
  if (NAMES.includes(name as RouteName) && name !== "tool") return { name: name as RouteName };
  return { name: "home" };
}

function href(route: Route): string {
  if (route.name === "home") return "#/";
  return route.name === "tool" ? `#/tool/${route.id ?? ""}` : `#/${route.name}`;
}

export function current(): Route {
  return parse(location.hash);
}

/** A key of the current history entry's screen, for remembering its scroll position. */
export function routeKey(route: Route): string {
  return href(route);
}

/** Starts routing: draws the current screen and follows the history from now on. */
export function start(fn: Render): void {
  render = fn;
  history.scrollRestoration = "manual";
  // a reload while a layer was open lands on the layer's entry: it becomes the plain tool entry
  // (no layer is open now), so "back" does not try to close a layer that is not there
  history.replaceState({ d: depth() }, "");
  lastDepth = depth();
  window.addEventListener("popstate", () => {
    if (layerStepBack) {
      layerStepBack = false;
      lastDepth = depth();
      return;
    }
    if (layerClose) {
      const close = layerClose;
      layerClose = null;
      lastDepth = depth();
      close();
      return;
    }
    const d = depth();
    const motion: Motion = nextMotion ?? (d < lastDepth ? "back" : "forward");
    nextMotion = null;
    lastDepth = d;
    show(current(), motion);
  });
  show(current(), "none");
}

/** Opens a screen on top of the current one. */
export function go(route: Route, motion: Motion = "forward"): void {
  history.pushState({ d: depth() + 1 }, "", href(route));
  lastDepth = depth();
  show(route, motion);
}

/** Shows another screen in place of the current one: "back" will skip the replaced one. */
export function replace(route: Route, motion: Motion = "fade"): void {
  history.replaceState({ d: depth() }, "", href(route));
  show(route, motion);
}

/** One step back; from a screen opened directly (nothing behind it) goes Home. */
export function back(): void {
  if (depth() > 0) history.back();
  else replace({ name: "home" }, "back");
}

/**
 * Switches a bottom tab. Home is the root: other tabs sit one step above it and replace each
 * other, so from any tab "back" leads to Home and from Home out of the app.
 */
export function tab(name: TabName): void {
  const now = current().name;
  if (now === name) {
    window.scrollTo(0, 0);
    return;
  }
  if (name === "home") {
    if (depth() > 0) {
      nextMotion = "fade";
      history.go(-depth());
    } else {
      replace({ name: "home" });
    }
  } else if (now === "home") {
    go({ name }, "fade");
  } else {
    replace({ name });
  }
}
