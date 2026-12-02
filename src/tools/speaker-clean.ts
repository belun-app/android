// Speaker cleaner: a low tone that shakes the speaker membrane (water and dust in the grille),
// a left and right channel check, and a sweep that brings out rattles. Web Audio only, made on
// the phone: no sound files. The AudioContext is created and resumed inside the tap, as the
// WebView's autoplay rules want, and the sound stops when the tool closes or the app goes to the
// background.
import { icon } from "../lib/icons";
import { onLeave } from "../lib/router";
import { el, type Key, locale, t } from "../lib/ui";
import { chipRow, note, privacyNote } from "../lib/widgets";

type Mode = "clean" | "stereo" | "sweep";

// 165 Hz: low enough to move the membrane a long way, high enough for a small phone speaker
const CLEAN_HZ = 165;
const CLEAN_S = 30;
const BURST_ON = 1.6; // tone, then a short pause: the change of pressure helps move the drops
const BURST_CYCLE = 2;
const STEREO_HZ = 600;
const STEREO_TONE = 1;
const STEREO_GAP = 0.4;
const SWEEP_FROM = 100;
const SWEEP_TO = 10_000;
const SWEEP_S = 10;
const RAMP = 0.02; // fades in and out, so the tone starts and ends without a click
// moderate levels: the phone's media volume does the rest, and a sine at full scale distorts
const GAIN: Record<Mode, number> = { clean: 0.5, stereo: 0.35, sweep: 0.25 };

const DURATION: Record<Mode, number> = {
  clean: CLEAN_S,
  stereo: 4 * STEREO_TONE + 3 * STEREO_GAP,
  sweep: SWEEP_S,
};

const TEXT: Record<Mode, Key> = { clean: "spk.cleanText", stereo: "spk.stereoText", sweep: "spk.sweepText" };

interface Run {
  mode: Mode;
  t0: number;
  sources: OscillatorNode[];
  gains: GainNode[];
}

type AudioContextClass = typeof AudioContext;

function audioContextClass(): AudioContextClass | null {
  const w = window as unknown as { AudioContext?: AudioContextClass; webkitAudioContext?: AudioContextClass };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** A gain that is silent, rises to `level` at `from`, holds, and falls back to silence at `to`. */
function envelope(gain: AudioParam, level: number, from: number, to: number): void {
  gain.setValueAtTime(0, from);
  gain.linearRampToValueAtTime(level, from + RAMP);
  gain.setValueAtTime(level, to - RAMP);
  gain.linearRampToValueAtTime(0, to);
}

export function renderSpeakerClean(root: HTMLElement): void {
  const hz = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  let mode: Mode = "clean";
  let ctx: AudioContext | null = null;
  let run: Run | null = null;
  let frame = 0;
  let seq = 0;
  /** From the tap on Start (the context may still be waking up) until the sound ends. */
  let playing = false;

  const lead = el("p", { class: "lead" });
  const how = el("p", { class: "warn" }, t("spk.cleanHow"));
  const readout = el("output", { class: "readout" });
  const progress = el("progress", { max: "1", value: "0", "aria-label": t("spk.progress") });
  const toggle = el("button", { class: "btn primary", type: "button" });
  const status = el("p", { class: "verdict", role: "status", "aria-live": "polite" });
  const after = note(t("spk.after"));

  function idleReadout(): string {
    if (mode === "clean") return t("spk.hz", { n: hz.format(CLEAN_HZ) });
    if (mode === "stereo") return t("spk.lr");
    return t("spk.range", { a: hz.format(SWEEP_FROM), b: hz.format(SWEEP_TO / 1000) });
  }

  function showIdle(): void {
    toggle.replaceChildren(icon("play", 18), t("spk.start"));
    readout.textContent = idleReadout();
    progress.value = 0;
  }

  function showMode(): void {
    lead.textContent = t(TEXT[mode]);
    how.hidden = mode !== "clean";
    after.hidden = mode !== "clean";
    showIdle();
  }

  function tick(): void {
    if (!run || !ctx) return;
    const elapsed = Math.max(0, ctx.currentTime - run.t0);
    const total = DURATION[run.mode];
    if (elapsed >= total) {
      finish("spk.done");
      return;
    }
    progress.value = elapsed / total;
    if (run.mode === "sweep") {
      const f = SWEEP_FROM * (SWEEP_TO / SWEEP_FROM) ** (elapsed / SWEEP_S);
      readout.textContent = t("spk.hz", { n: hz.format(f) });
    } else if (run.mode === "stereo") {
      const right = elapsed % (2 * (STEREO_TONE + STEREO_GAP)) >= STEREO_TONE + STEREO_GAP;
      readout.textContent = t(right ? "spk.right" : "spk.left");
    }
    frame = requestAnimationFrame(tick);
  }

  /** Ends the sound now (a short fade, no click) or after it played to the end. */
  function finish(message: Key | ""): void {
    seq++;
    playing = false;
    cancelAnimationFrame(frame);
    if (run && ctx) {
      const now = ctx.currentTime;
      for (const g of run.gains) {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(g.gain.value, now);
        g.gain.linearRampToValueAtTime(0, now + 0.03);
      }
      for (const s of run.sources) {
        try {
          s.stop(now + 0.05);
        } catch {
          // already stopped
        }
      }
    }
    run = null;
    showIdle();
    status.classList.remove("bad");
    status.textContent = message ? t(message) : "";
  }

  function fail(message: Key): void {
    finish("");
    status.textContent = t(message);
    status.classList.add("bad");
  }

  function schedule(audio: AudioContext): Run {
    const t0 = audio.currentTime + 0.05;
    const level = GAIN[mode];
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    gain.gain.value = 0;
    let out: AudioNode = gain;

    if (mode === "clean") {
      osc.frequency.value = CLEAN_HZ;
      for (let s = 0; s < CLEAN_S; s += BURST_CYCLE) {
        envelope(gain.gain, level, t0 + s, t0 + Math.min(s + BURST_ON, CLEAN_S));
      }
    } else if (mode === "stereo") {
      osc.frequency.value = STEREO_HZ;
      const pan = audio.createStereoPanner();
      for (let i = 0; i < 4; i++) {
        const from = t0 + i * (STEREO_TONE + STEREO_GAP);
        pan.pan.setValueAtTime(i % 2 === 0 ? -1 : 1, from);
        envelope(gain.gain, level, from, from + STEREO_TONE);
      }
      gain.connect(pan);
      out = pan;
    } else {
      osc.frequency.setValueAtTime(SWEEP_FROM, t0);
      osc.frequency.exponentialRampToValueAtTime(SWEEP_TO, t0 + SWEEP_S);
      envelope(gain.gain, level, t0, t0 + SWEEP_S);
    }

    osc.connect(gain);
    out.connect(audio.destination);
    osc.onended = () => {
      osc.disconnect();
      out.disconnect();
      if (out !== gain) gain.disconnect();
    };
    osc.start(t0);
    osc.stop(t0 + DURATION[mode] + 0.05);
    return { mode, t0, sources: [osc], gains: [gain] };
  }

  async function start(): Promise<void> {
    const Ctor = audioContextClass();
    if (!Ctor) {
      fail("spk.noAudio");
      return;
    }
    try {
      ctx ??= new Ctor();
    } catch {
      fail("spk.noAudio");
      return;
    }
    const audio = ctx;
    if (mode === "stereo" && typeof audio.createStereoPanner !== "function") {
      fail("spk.noStereo");
      return;
    }
    const mine = ++seq;
    playing = true;
    // resume() is called inside the tap; the WebView may keep a new context suspended otherwise
    const resumed = audio.state === "running" ? Promise.resolve() : audio.resume();
    toggle.replaceChildren(icon("stop", 18), t("spk.stop"));
    status.classList.remove("bad");
    status.textContent = t("spk.playing");
    try {
      await resumed;
    } catch {
      if (mine === seq) fail("spk.noAudio");
      return;
    }
    if (mine !== seq) return; // stopped while the context was waking up
    run = schedule(audio);
    frame = requestAnimationFrame(tick);
  }

  toggle.addEventListener("click", () => {
    if (playing) finish("spk.stopped");
    else void start();
  });

  const modes = chipRow<Mode>(
    t("spk.mode"),
    [
      { id: "clean", label: t("spk.clean") },
      { id: "stereo", label: t("spk.stereo") },
      { id: "sweep", label: t("spk.sweep") },
    ],
    mode,
    (id) => {
      if (playing) finish("");
      mode = id;
      status.textContent = "";
      showMode();
    },
    "segmented",
  );

  const onHidden = (): void => {
    if (document.hidden && playing) finish("spk.stopped");
  };
  document.addEventListener("visibilitychange", onHidden);
  onLeave(() => {
    document.removeEventListener("visibilitychange", onHidden);
    finish("");
    void ctx?.close().catch(() => {});
    ctx = null;
  });

  showMode();
  root.append(
    modes,
    lead,
    how,
    readout,
    progress,
    el("div", { class: "actions" }, toggle),
    status,
    after,
    privacyNote(t("spk.note")),
  );
}
