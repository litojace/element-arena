/**
 * How often the Plaza draws at Low graphics.
 *
 * Low used to draw at most 30 frames a second, whatever the device could
 * do. On the owner's phone (Moto G Stylus 2025, 21 Dec) the Plaza at Low
 * drew 28 fps with its main thread 3% busy: the cap, not the work, set the
 * pace, and the Plaza felt laggy. Low is already light (a 1x canvas, no
 * animals or night glow), so it now draws every frame the screen gives
 * (through the scene's FrameCap, about 60 a second), and watches the pace
 * it really gets, as Auto does at High (FrameRateProbe): a device that
 * can't keep 40 frames a second for two windows in a row (about 8 s)
 * steps down to an even 30 for the rest of the visit, steadier than a
 * ragged 35. (Not Auto's 50: a phone holding 45 is better left there.)
 */
import { FrameRateProbe } from "../graphics-quality";

/** Frames drawn at least this far apart once Low steps down (~30 fps). */
export const LOW_STEP_MS = 30;
/** Slow windows in a row before Low steps down to 30. */
export const LOW_SLOW_WINDOWS = 2;
/** Under this many frames a second, a window is slow. */
export const LOW_MIN_FPS = 40;
const watch = (warmup: number) =>
  new FrameRateProbe(warmup, 4000, LOW_SLOW_WINDOWS, 1000, LOW_MIN_FPS);

export class LowPace {
  /** Stepped down to 30 frames a second, for the rest of the visit. */
  stepped = false;
  private lastDrawn = -Infinity;
  private probe = watch(2000);
  /** `every`: the scene's own frame cap (FrameCap.draw), ~60 a second. */
  constructor(private every: (now: number) => boolean) {}
  /**
   * Should this animation frame (at `now`, ms) be drawn? `paused`: the
   * Plaza is covered or hidden, so this frame says nothing of the device.
   */
  draw(now: number, paused: boolean): boolean {
    if (this.stepped) {
      if (now - this.lastDrawn < LOW_STEP_MS) return false;
      this.lastDrawn = now;
      return true;
    }
    if (!this.every(now)) return false;
    this.lastDrawn = now;
    if (paused) this.probe.pause();
    else {
      const verdict = this.probe.frame(now);
      if (verdict === "low") this.stepped = true;
      // Keep watching: a busier Plaza later can still be too much.
      else if (verdict === "ok") this.probe = watch(0);
    }
    return true;
  }
  /** What the frame-rate read-out says of it. */
  describe() {
    return this.stepped
      ? `low: 30 fps (stepped down at ${Math.round(this.probe.lastFps)} fps)`
      : `low: every frame${this.probe.lastFps ? `, ${Math.round(this.probe.lastFps)} fps` : ""}`;
  }
}
