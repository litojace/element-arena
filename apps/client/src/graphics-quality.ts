/**
 * Plaza graphics quality: Settings → Graphics offers Auto, High and
 * Low.
 *
 * High is the living Plaza (animals, night glow, every light) at
 * up to 2× resolution. Low is lighter for older phones: no ambient animals,
 * butterflies or night glow, lighter rain, a 1× canvas, and as many
 * frames as the device holds, stepping down to 30 a second if it can't keep
 * 50 (plaza-low-pace.ts). Battles keep every attack and only trim
 * decorative sparks (battle-quality.ts).
 *
 * Auto starts High and watches the Plaza's real frame rate
 * while you play, four seconds at a time; a device that stays under about 50
 * frames a second for three of those in a row switches to Low and is
 * remembered, with where and how slow (autoLowWhy, shown in Settings and the
 * frame-rate read-out), so its visits for the next week start Low straight
 * away (AUTO_LOW_DAYS; then it measures afresh, as the battle's ceiling
 * does: a verdict kept forever pinned a fast phone that had one slow spell,
 * since the Plaza at Low no longer measures, 15 Dec 2026) (a device
 * reporting 2 GB of memory or less starts Low too, and so does a browser
 * drawing without its graphics card, gpu-check.ts). Choosing High or Low by
 * hand overrides Auto. A slow battle only trims its own decorations
 * (battle-quality.ts).
 *
 * One slow window used to be enough, and a slow battle switched the Lobby
 * and the Plaza (and the hub's other scenes then) too, so an iPad Pro 13" M4 kept landing on Low (owner,
 * 17 Nov 2026) with nothing saying why.
 */
import { softwareRendering } from "./gpu-check";

export type GraphicsSetting = "auto" | "high" | "low";
const SETTING_KEY = "ea-graphics";
const AUTO_KEY = "ea-graphics-auto";
/** Where Auto found the device slow, and how slow ("Plaza ran at 41 fps"). */
const AUTO_WHY_KEY = "ea-graphics-auto-why";
/** When Auto found the device slow (ms since 1970). */
const AUTO_AT_KEY = "ea-graphics-auto-at";
/** Auto's Plaza verdict holds this long, then the Plaza measures afresh. */
export const AUTO_LOW_DAYS = 7;

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* Optional preference. */
  }
}

export function graphicsSetting(): GraphicsSetting {
  const v = read(SETTING_KEY);
  return v === "high" || v === "low" ? v : "auto";
}
export function setGraphicsSetting(value: GraphicsSetting) {
  write(SETTING_KEY, value === "auto" ? null : value);
  // Picking Auto again measures afresh.
  if (value === "auto") {
    forgetAutoLow();
  }
}
function forgetAutoLow() {
  write(AUTO_KEY, null);
  write(AUTO_WHY_KEY, null);
  write(AUTO_AT_KEY, null);
}
/** Why Auto starts this device at Low before measuring it, or null. */
export type AutoLowReason = "plaza" | "memory" | "software";
/** The Plaza found this device slow within the last AUTO_LOW_DAYS. */
function plazaFoundSlow(now: number) {
  if (read(AUTO_KEY) !== "low") return false;
  const at = Number(read(AUTO_AT_KEY));
  if (!at) {
    // A verdict from before verdicts had a date: its week starts now.
    write(AUTO_AT_KEY, String(now));
    return true;
  }
  if (now - at <= AUTO_LOW_DAYS * 86_400_000) return true;
  forgetAutoLow();
  return false;
}
/** Why Auto starts this device at Low (before any measuring), or null. */
export function autoLowReason(
  memory = typeof navigator === "undefined"
    ? undefined
    : (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
  software: () => boolean = softwareRendering,
  now = Date.now(),
): AutoLowReason | null {
  if (plazaFoundSlow(now)) return "plaza";
  if (typeof memory === "number" && memory > 0 && memory <= 2) return "memory";
  // Drawing on the processor: start Low rather than lag while Auto measures.
  return software() ? "software" : null;
}
/** What Auto has settled on for this device (before any measuring). */
export function autoChoosesLow(
  memory?: number,
  software?: () => boolean,
  now?: number,
) {
  // Left out (undefined), each takes autoLowReason's default.
  return autoLowReason(memory, software, now) !== null;
}
/** Auto found this device slow: Low from now on. `why`: where and how slow
 *  ("Plaza ran at 41 fps"), for Settings and the frame-rate read-out. */
export function rememberAutoLow(why = "") {
  write(AUTO_KEY, "low");
  write(AUTO_WHY_KEY, why || null);
  write(AUTO_AT_KEY, String(Date.now()));
}
/** Why Auto chose Low on this device, if it measured it (else ""). */
export function autoLowWhy() {
  return read(AUTO_KEY) === "low" ? (read(AUTO_WHY_KEY) ?? "") : "";
}
/** The Plaza should be drawn at Low quality right now. */
export function lowGraphics(setting = graphicsSetting()) {
  return setting === "low" || (setting === "auto" && autoChoosesLow());
}

/** Below this many frames a second, Auto switches to Low. */
export const AUTO_MIN_FPS = 50;

/** Slow windows in a row before Auto switches to Low (FrameRateProbe). */
export const AUTO_SLOW_WINDOWS = 3;

/**
 * Measures the Plaza's frame rate for Auto. Feed it the time
 * of every frame (ms). Loading and the first moments are skipped; gaps over
 * a second (a panel open, the tab in the background) are not counted against
 * the device. It measures four seconds of counted frames at a time
 * (`lastFps`): a window at 50 frames a second or more answers "ok"; it
 * answers "low" only after AUTO_SLOW_WINDOWS slow windows in a row (about 12
 * seconds of slow play), so a moment of heavy loading, a hot spell or a busy
 * Orb Shower does not decide for good. It answers once.
 *
 * A pause (the screen left, a panel over it) also drops the window it was
 * counting, and the first second after it is not counted: coming back to
 * the Plaza repaints its ground (let go while away on an
 * iPhone) in one long frame, and the screen switch moves the page. Those
 * returns used to add up across visits: a phone drawing 60 frames a
 * second that hops between the hub's scenes could measure under 50 and go
 * Low for good (an iPhone said it "ran at 47 fps", owner,
 * 19 Nov 2026).
 */
export class FrameRateProbe {
  private last: number | undefined;
  private started: number | undefined;
  private counted = 0;
  private frames = 0;
  /** Paused since the last frame: the next one starts the settling time. */
  private paused = false;
  private resumed: number | undefined;
  /** Slow windows in a row so far. */
  slow = 0;
  /** The frame rate of the last window measured (0 before the first). */
  lastFps = 0;
  verdict: "low" | "ok" | undefined;
  constructor(
    private warmup = 2000,
    private window = 4000,
    private strikes = AUTO_SLOW_WINDOWS,
    /** Not counted after a pause (ms). */
    private settle = 1000,
    /** A window under this many frames a second is slow. */
    private min = AUTO_MIN_FPS,
  ) {}
  /** A pause (the screen left, a panel open, scene asleep): the window being
   *  counted is dropped, and counting starts again `settle` ms after the
   *  next frame. Slow windows already counted stay. */
  pause() {
    this.last = undefined;
    this.counted = this.frames = 0;
    this.paused = true;
  }
  frame(now: number) {
    if (this.verdict) return this.verdict;
    this.started ??= now;
    if (this.paused) {
      this.paused = false;
      this.resumed = now;
    }
    const last = this.last;
    this.last = now;
    if (
      now - this.started < this.warmup ||
      (this.resumed !== undefined && now - this.resumed < this.settle) ||
      last === undefined
    )
      return;
    const step = now - last;
    // Longer than a second is a stall or a pause, not the device's pace
    // (a panel or hidden tab also calls pause()).
    if (step > 1000) return;
    this.counted += step;
    this.frames++;
    if (this.counted < this.window) return;
    this.lastFps = (this.frames * 1000) / this.counted;
    this.counted = this.frames = 0;
    if (this.lastFps >= this.min) return (this.verdict = "ok");
    if (++this.slow < this.strikes) return;
    return (this.verdict = "low");
  }
}
