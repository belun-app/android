// Speaker cleaner: two cleaning modes and a left and right channel check. Pulse plays a tone in
// short bursts at a frequency the user picks (low tones move the membrane the most, which can help
// push water and dust out of the grille); Sweep glides a tone up and down across a range, and its
// full range up to 10 kHz also brings out rattles. Web Audio only, made on the phone: no sound
// files. The AudioContext is created and resumed inside the tap, as the WebView's autoplay rules
// want, and the sound stops when the tool closes or the app goes to the background. Between runs
// the context is suspended, so it does not keep the audio output busy.
import { icon } from "../lib/icons";
import { onLeave } from "../lib/router";
import { el, type Key, locale, t } from "../lib/ui";
import { chipRow, note, privacyNote, selectChip } from "../lib/widgets";

type Mode = "pulse" | "sweep" | "stereo";
type RangeId = "low" | "wide" | "full";

// Pulse: 165 Hz by default, low enough to move the membrane a long way, high enough for a small
// phone speaker; the user may pick anything from 100 to 500 Hz
const PULSE_MIN = 100;
const PULSE_MAX = 500;
const PULSE_STEP = 5;
const PULSE_HZ = 165;
const PRESETS = [120, 165, 200, 300] as const;
const BURST_ON = 1.6; // tone, then a short pause: the change of pressure helps move the drops
const BURST_CYCLE = 2;
/** How fast a running pulse follows the slider: a glide, not a jump (no click). */
const RETUNE_TC = 0.03;

interface Sweep {
  from: number;
  to: number;
  /** Seconds for one way, low to high or back. */
  half: number;
  gain: number;
  label: Key;
}

// exponential glides, so each octave takes the same time; the full range is quieter, as the high
// tones sound much louder than the low ones at the same level
const SWEEPS: Record<RangeId, Sweep> = {
  low: { from: 100, to: 400, half: 4, gain: 0.35, label: "spk.low" },
  wide: { from: 100, to: 1000, half: 5, gain: 0.35, label: "spk.wide" },
  full: { from: 100, to: 10_000, half: 10, gain: 0.25, label: "spk.full" },
};

/** Run lengths for the cleaning modes, in seconds. */
const DURATIONS = [30, 60, 120] as const;
type Duration = (typeof DURATIONS)[number];

const STEREO_HZ = 600;
const STEREO_TONE = 1;
const STEREO_GAP = 0.4;
const STEREO_S = 4 * STEREO_TONE + 3 * STEREO_GAP;

const RAMP = 0.02; // fades in and out, so the tone starts and ends without a click
// moderate levels: the phone's media volume does the rest, and a sine at full scale distorts
const PULSE_GAIN = 0.5;
const STEREO_GAIN = 0.35;

const TEXT: Record<Mode, Key> = { pulse: "spk.pulseText", sweep: "spk.sweepText", stereo: "spk.stereoText" };

const FADE = 0.03; // the fade when the sound is stopped early
/** After the stop fade: then the context may be suspended or closed without a click. */
const AFTER_FADE_MS = 100;
/** How often the sweep's frequency readout may change, in seconds. */
const READOUT_STEP = 0.25;

/** The sweep's frequency for the readout: to 10 Hz below 1 kHz, to 100 Hz above. */
function roundHz(f: number): number {
  const step = f < 1000 ? 10 : 100;
  return Math.round(f / step) * step;
}

/** The sweep's frequency `elapsed` seconds in: up on even legs, down on odd ones. */
function sweepHz(s: Sweep, elapsed: number): number {
  const phase = elapsed / s.half;
  const leg = Math.floor(phase);
  const frac = phase - leg;
  return s.from * (s.to / s.from) ** (leg % 2 === 0 ? frac : 1 - frac);
}

interface Run {
  mode: Mode;
  t0: number;
  total: number;
  osc: OscillatorNode;
  gain: GainNode;
  sweep: Sweep | null;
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
  const khz = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  let mode: Mode = "pulse";
  let pulseHz = PULSE_HZ;
  let range: RangeId = "wide";
  let duration: Duration = 30;
  let ctx: AudioContext | null = null;
  let run: Run | null = null;
  let frame = 0;
  let seq = 0;
  /** From the tap on Start (the context may still be waking up) until the sound ends. */
  let playing = false;

  const fmtHz = (f: number): string =>
    f >= 1000 ? t("spk.khz", { n: khz.format(f / 1000) }) : t("spk.hz", { n: hz.format(f) });

  const lead = el("p", { class: "lead" });
  const how = el("p", { class: "warn" });
  // not a live region: it changes several times a second while playing; `status` speaks instead
  const readout = el("div", { class: "readout", "aria-live": "off" });
  let readoutAt = -1;
  const progress = el("progress", { max: "1", value: "0", "aria-label": t("spk.progress") });
  const toggle = el("button", { class: "btn primary", type: "button" });
  const status = el("p", { class: "verdict", role: "status", "aria-live": "polite" });
  const after = note(t("spk.after"));

  // Pulse: the frequency slider and the quick picks that set it
  const freqLabel = el("label", { class: "label", for: "spk-freq" }, t("spk.freq"));
  const slider = el("input", {
    id: "spk-freq",
    class: "range",
    type: "range",
    min: String(PULSE_MIN),
    max: String(PULSE_MAX),
    step: String(PULSE_STEP),
    value: String(pulseHz),
  });
  const presets = chipRow<string>(
    t("spk.presets"),
    PRESETS.map((f) => ({ id: String(f), label: t("spk.hz", { n: hz.format(f) }) })),
    String(pulseHz),
    (id) => setPulseHz(Number(id)),
  );
  const pulseBox = el("div", { class: "panel" }, freqLabel, slider, presets);

  // Sweep: the range
  const ranges = chipRow<RangeId>(
    t("spk.rangeLabel"),
    (Object.keys(SWEEPS) as RangeId[]).map((id) => ({ id, label: t(SWEEPS[id].label) })),
    range,
    (id) => {
      range = id;
      showMode();
      restartIfPlaying();
    },
  );
  const sweepBox = el("div", { class: "panel" }, el("div", { class: "label" }, t("spk.rangeLabel")), ranges);

  // both cleaning modes: how long the run lasts
  const durations = chipRow<string>(
    t("spk.duration"),
    DURATIONS.map((s) => ({
      id: String(s),
      label: s > 60 ? t("spk.min", { n: s / 60 }) : t("spk.sec", { n: s }), // 30 s, 60 s, 2 min
    })),
    String(duration),
    (id) => {
      duration = Number(id) as Duration;
      restartIfPlaying();
    },
  );
  const durationBox = el("div", { class: "panel" }, el("div", { class: "label" }, t("spk.duration")), durations);

  function idleReadout(): string {
    if (mode === "pulse") return fmtHz(pulseHz);
    if (mode === "stereo") return t("spk.lr");
    const s = SWEEPS[range];
    return t("spk.range", { a: fmtHz(s.from), b: fmtHz(s.to) });
  }

  /** Writes the readout only when its text changes. */
  function setReadout(text: string): void {
    if (readout.textContent !== text) readout.textContent = text;
  }

  function showIdle(): void {
    toggle.replaceChildren(icon("play", 18), t("spk.start"));
    setReadout(idleReadout());
    readoutAt = -1;
    progress.value = 0;
  }

  function showMode(): void {
    lead.textContent = t(TEXT[mode]);
    // the hearing-safety box: no headphones for the loud cleaning modes, volume down for stereo
    how.textContent =
      mode === "stereo"
        ? t("spk.stereoHow")
        : mode === "sweep" && range === "full"
          ? `${t("spk.cleanHow")} ${t("spk.rattle")}`
          : t("spk.cleanHow");
    pulseBox.hidden = mode !== "pulse";
    sweepBox.hidden = mode !== "sweep";
    durationBox.hidden = mode === "stereo";
    after.hidden = mode === "stereo";
    if (!playing) showIdle();
  }

  /** Moves a running pulse to the new frequency with a short glide, so there is no click. */
  function setPulseHz(f: number): void {
    pulseHz = Math.min(PULSE_MAX, Math.max(PULSE_MIN, Math.round(f / PULSE_STEP) * PULSE_STEP));
    slider.value = String(pulseHz);
    const text = t("spk.hz", { n: hz.format(pulseHz) });
    slider.setAttribute("aria-valuetext", text);
    selectChip(presets, String(pulseHz)); // none is marked when the slider sits between them
    if (mode === "pulse") setReadout(fmtHz(pulseHz));
    if (run?.mode === "pulse" && ctx) {
      run.osc.frequency.setTargetAtTime(pulseHz, Math.max(ctx.currentTime, run.t0), RETUNE_TC);
    }
  }

  slider.addEventListener("input", () => setPulseHz(Number(slider.value)));

  /** A new range or duration while the sound plays starts it again with the new setting. */
  function restartIfPlaying(): void {
    if (!playing) return;
    finish("");
    void start();
  }

  /** Suspends the context once the stop fade is over, unless a new sound started meanwhile. */
  function suspendSoon(): void {
    const audio = ctx;
    if (!audio) return;
    window.setTimeout(() => {
      if (ctx === audio && !playing && audio.state === "running") audio.suspend().catch(() => {});
    }, AFTER_FADE_MS);
  }

  function tick(): void {
    if (!run || !ctx) return;
    const elapsed = Math.max(0, ctx.currentTime - run.t0);
    if (elapsed >= run.total) {
      finish("spk.done");
      return;
    }
    progress.value = elapsed / run.total;
    if (run.sweep) {
      if (readoutAt < 0 || elapsed - readoutAt >= READOUT_STEP) {
        readoutAt = elapsed;
        setReadout(fmtHz(roundHz(sweepHz(run.sweep, elapsed))));
      }
    } else if (run.mode === "stereo") {
      const right = elapsed % (2 * (STEREO_TONE + STEREO_GAP)) >= STEREO_TONE + STEREO_GAP;
      setReadout(t(right ? "spk.right" : "spk.left"));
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
      // a context that is no longer running (a call took the audio) gets no fade: it would play
      // out as a short blip on the next resume
      const fade = ctx.state === "running" ? FADE : 0;
      const p = run.gain.gain;
      if (fade === 0) {
        p.cancelScheduledValues(now);
        p.setValueAtTime(0, now);
      } else if (typeof p.cancelAndHoldAtTime === "function") {
        p.cancelAndHoldAtTime(now); // holds the value the envelope has reached right now
        p.linearRampToValueAtTime(0, now + fade);
      } else {
        const level = p.value;
        p.cancelScheduledValues(now);
        p.setValueAtTime(level, now);
        p.linearRampToValueAtTime(0, now + fade);
      }
      try {
        run.osc.stop(now + fade + 0.02);
      } catch {
        // already stopped
      }
    }
    run = null;
    suspendSoon();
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
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    gain.gain.value = 0;
    let out: AudioNode = gain;
    let total: number = duration;
    let sweep: Sweep | null = null;

    if (mode === "pulse") {
      // a plain value, not an event: a retune before t0 then glides from it
      osc.frequency.value = pulseHz;
      for (let s = 0; s < total; s += BURST_CYCLE) {
        envelope(gain.gain, PULSE_GAIN, t0 + s, t0 + Math.min(s + BURST_ON, total));
      }
    } else if (mode === "sweep") {
      sweep = SWEEPS[range];
      osc.frequency.setValueAtTime(sweep.from, t0);
      for (let leg = 1; (leg - 1) * sweep.half < total; leg++) {
        osc.frequency.exponentialRampToValueAtTime(leg % 2 === 1 ? sweep.to : sweep.from, t0 + leg * sweep.half);
      }
      envelope(gain.gain, sweep.gain, t0, t0 + total);
    } else {
      total = STEREO_S;
      osc.frequency.value = STEREO_HZ;
      const pan = audio.createStereoPanner();
      for (let i = 0; i < 4; i++) {
        const from = t0 + i * (STEREO_TONE + STEREO_GAP);
        pan.pan.setValueAtTime(i % 2 === 0 ? -1 : 1, from);
        envelope(gain.gain, STEREO_GAIN, from, from + STEREO_TONE);
      }
      gain.connect(pan);
      out = pan;
    }

    osc.connect(gain);
    out.connect(audio.destination);
    osc.onended = () => {
      osc.disconnect();
      out.disconnect();
      if (out !== gain) gain.disconnect();
    };
    osc.start(t0);
    osc.stop(t0 + total + 0.05);
    return { mode, t0, total, osc, gain, sweep };
  }

  async function start(): Promise<void> {
    const Ctor = audioContextClass();
    if (!Ctor) {
      fail("spk.noAudio");
      return;
    }
    if (!ctx) {
      try {
        ctx = new Ctor();
      } catch {
        fail("spk.noAudio");
        return;
      }
      const created = ctx;
      // a phone call or another app taking the audio suspends the context: end the run, or the
      // screen would keep saying "Playing" over silence
      created.onstatechange = () => {
        if (ctx === created && run && created.state !== "running") finish("spk.stopped");
      };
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
      { id: "pulse", label: t("spk.pulse") },
      { id: "sweep", label: t("spk.sweep") },
      { id: "stereo", label: t("spk.stereo") },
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
    if (!document.hidden) return;
    if (playing) finish("spk.stopped"); // suspends the context after the fade
    else suspendSoon();
  };
  document.addEventListener("visibilitychange", onHidden);
  onLeave(() => {
    document.removeEventListener("visibilitychange", onHidden);
    finish("");
    // closed after the stop fade, so the sound does not end with a click
    const audio = ctx;
    ctx = null;
    if (audio) {
      audio.onstatechange = null;
      window.setTimeout(() => void audio.close().catch(() => {}), AFTER_FADE_MS);
    }
  });

  slider.setAttribute("aria-valuetext", t("spk.hz", { n: hz.format(pulseHz) }));
  showMode();
  root.append(
    modes,
    lead,
    how,
    readout,
    progress,
    pulseBox,
    sweepBox,
    durationBox,
    el("div", { class: "actions" }, toggle),
    status,
    after,
    privacyNote(t("spk.note")),
  );
}
