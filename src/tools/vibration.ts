// Vibration test: single pulses, rhythms, the haptic feedback styles and a pulse of any length.
// @capacitor/haptics drives the motor (its manifest brings VIBRATE). A rhythm is a chain of
// short one-shot pulses started by timers, so Stop can cancel what has not started yet. A pulse
// already running cannot be cancelled through Haptics; Stop sends a 1 ms pulse, which replaces
// the running one on most phones, and the rhythms keep every pulse short anyway.
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { icon } from "../lib/icons";
import { onLeave } from "../lib/router";
import { el, type Key, locale, t } from "../lib/ui";
import { note, privacyNote } from "../lib/widgets";

/** Pulse, pause, pulse, pause, … in milliseconds: even positions vibrate, odd ones wait. */
type Rhythm = readonly number[];

const DOT = 150;
const DASH = 3 * DOT;

/** · · · — — — · · · with Morse timing: one unit inside a letter, three between letters. */
function sos(): number[] {
  const letter = (len: number): number[] => [len, DOT, len, DOT, len];
  return [...letter(DOT), DASH, ...letter(DASH), DASH, ...letter(DOT)];
}

const BEAT = [70, 110, 140];

const PATTERNS: readonly { label: Key; steps: Rhythm }[] = [
  { label: "vib.double", steps: [60, 120, 60] },
  { label: "vib.triple", steps: [200, 150, 200, 150, 200] },
  { label: "vib.heartbeat", steps: [...BEAT, 600, ...BEAT, 600, ...BEAT] },
  { label: "vib.sos", steps: sos() },
];

const PULSES = [50, 500, 1000, 3000] as const;

const MIN_MS = 50;
const MAX_MS = 5000;

export function renderVibration(root: HTMLElement): void {
  const seconds = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const millis = new Intl.NumberFormat(locale);
  let timers: number[] = [];
  let running = false;

  const status = el("p", { class: "verdict", role: "status", "aria-live": "polite" });
  const stop = el("button", { class: "btn", type: "button", disabled: "" }, icon("stop", 18), t("vib.stop"));

  /** The button that started the last pulse or rhythm: focus goes back there after Stop. */
  let lastTrigger: HTMLButtonElement | null = null;

  function setRunning(on: boolean, text = ""): void {
    running = on;
    // a disabled button drops the focus to the page: hand it to the button that started the run
    if (!on && document.activeElement === stop) (lastTrigger ?? custom).focus({ preventScroll: true });
    stop.disabled = !on;
    status.classList.remove("bad");
    status.textContent = text;
  }

  function clearTimers(): void {
    for (const id of timers) clearTimeout(id);
    timers = [];
  }

  function fail(): void {
    clearTimers();
    setRunning(false, t("vib.error"));
    status.classList.add("bad");
  }

  function pulse(ms: number): void {
    Haptics.vibrate({ duration: ms }).catch(fail);
  }

  /** Plays a rhythm; a new one replaces whatever is playing. */
  function play(steps: Rhythm, name: string): void {
    clearTimers();
    let at = 0;
    steps.forEach((ms, i) => {
      if (i % 2 === 0) {
        if (at === 0) pulse(ms);
        else timers.push(window.setTimeout(() => pulse(ms), at));
      }
      at += ms;
    });
    timers.push(window.setTimeout(() => setRunning(false), at + 100));
    setRunning(true, t("vib.playing", { name }));
  }

  function halt(announce: boolean): void {
    if (!running) return;
    clearTimers();
    // cuts a long pulse short where the phone lets a new vibration replace the running one
    Haptics.vibrate({ duration: 1 }).catch(() => {});
    setRunning(false, announce ? t("vib.stopped") : "");
  }

  stop.addEventListener("click", () => halt(true));

  function button(label: string, onClick: () => void): HTMLButtonElement {
    const btn = el("button", { class: "btn", type: "button" }, label);
    btn.addEventListener("click", () => {
      lastTrigger = btn;
      onClick();
    });
    return btn;
  }

  // the shortest pulse in milliseconds: short in both languages, so four fit in a row at 320 px
  const pulseLabel = (ms: number): string =>
    ms < 100 ? t("vib.ms", { n: millis.format(ms) }) : t("vib.sec", { n: seconds.format(ms / 1000) });

  const single = el(
    "div",
    { class: "btn-grid cols-4", role: "group", "aria-label": t("vib.single") },
    ...PULSES.map((ms) => button(pulseLabel(ms), () => play([ms], pulseLabel(ms)))),
  );

  const patterns = el(
    "div",
    { class: "btn-grid", role: "group", "aria-label": t("vib.patterns") },
    ...PATTERNS.map((p) => button(t(p.label), () => play(p.steps, t(p.label)))),
  );

  // the styles of the Haptics plugin: fixed short waveforms at different amplitudes
  const once = (run: () => Promise<void>): void => {
    halt(false);
    status.classList.remove("bad");
    status.textContent = "";
    run().catch(fail);
  };
  const strength = el(
    "div",
    { class: "btn-grid cols-3", role: "group", "aria-label": t("vib.strength") },
    button(t("vib.light"), () => once(() => Haptics.impact({ style: ImpactStyle.Light }))),
    button(t("vib.medium"), () => once(() => Haptics.impact({ style: ImpactStyle.Medium }))),
    button(t("vib.heavy"), () => once(() => Haptics.impact({ style: ImpactStyle.Heavy }))),
  );
  const alerts = el(
    "div",
    { class: "btn-grid cols-3", role: "group", "aria-label": t("vib.alerts") },
    button(t("vib.success"), () => once(() => Haptics.notification({ type: NotificationType.Success }))),
    button(t("vib.warning"), () => once(() => Haptics.notification({ type: NotificationType.Warning }))),
    button(t("vib.errorType"), () => once(() => Haptics.notification({ type: NotificationType.Error }))),
  );

  const lengthLabel = el("label", { class: "label", for: "vib-length" });
  const slider = el("input", {
    id: "vib-length",
    class: "range",
    type: "range",
    min: String(MIN_MS),
    max: String(MAX_MS),
    step: "50",
    value: "1000",
  });
  const showLength = (): void => {
    lengthLabel.textContent = t("vib.duration", { n: millis.format(Number(slider.value)) });
  };
  slider.addEventListener("input", showLength);
  showLength();
  const custom = el("button", { class: "btn primary", type: "button" }, icon("play", 18), t("vib.play"));
  custom.addEventListener("click", () => {
    lastTrigger = custom;
    const ms = Math.min(MAX_MS, Math.max(MIN_MS, Number(slider.value) || 1000));
    play([ms], t("vib.ms", { n: millis.format(ms) }));
  });

  // the motor must not keep going behind the app or after leaving the tool
  const onHidden = (): void => {
    if (document.hidden) halt(false);
  };
  document.addEventListener("visibilitychange", onHidden);
  onLeave(() => {
    document.removeEventListener("visibilitychange", onHidden);
    halt(false);
  });

  root.append(
    el("p", { class: "lead" }, t("vib.lead")),
    el("div", { class: "label" }, t("vib.single")),
    single,
    el("div", { class: "label" }, t("vib.patterns")),
    patterns,
    lengthLabel,
    slider,
    el("div", { class: "actions" }, custom, stop),
    status,
    note(t("vib.stopNote")),
    el("div", { class: "label" }, t("vib.strength")),
    strength,
    el("div", { class: "label" }, t("vib.alerts")),
    alerts,
    note(t("vib.strengthNote")),
    note(t("vib.tips")),
    privacyNote(),
  );
}
