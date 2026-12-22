/**
 * At most about 60 frames a second, on any screen.
 *
 * Many Android phones (and iPhones with ProMotion, where the browser allows
 * it) refresh at 90 to 144 Hz, and the browser then calls every animation
 * loop that often. The game looks no smoother past 60 (the server moves
 * everything 30 times a second), but a 120 Hz phone draws twice the pixels
 * a second: its graphics chip heats up and slows down, and the battle
 * stutters. The match reports' one Android phone ran at 61-107 fps with up
 * to 18% of the time stuttering, even at Low (13 Nov 2026).
 *
 * `FrameCap.draw(now)` is called on every animation frame and says whether
 * to draw this one. It learns the screen's refresh from the frames
 * themselves (no browser reports it). On a screen of 100 Hz or more it
 * draws a frame once about 1/60 s has passed since the last one drawn: every
 * other refresh at 120 Hz, never skipping two in a row, and a late frame
 * (a refresh missed) is drawn at once. Below 100 Hz it draws every frame
 * while the device keeps up: a cap there means 45 fps or an uneven 60.
 *
 * A screen of about 90 Hz (85-99) that keeps missing refreshes is held to
 * every other one, an even 45 fps (21 Dec 2026). The owner's Moto G Stylus
 * 2025 (89 Hz, Adreno 710) ran battles at 64-79 fps, a refresh missed every
 * few frames, with our own work at 5 ms a frame: the graphics chip set the
 * pace, and frames of one and two refreshes mixed read as judder. Gated by
 * the misses it measures, never by the system: a device that keeps up
 * draws every refresh. Skipped frames cost nothing; the caller adds their
 * time to the next frame drawn.
 */
export const FRAME_CAP = {
  /** Frames a second to hold a fast screen to. */
  fps: 60,
  /** Screens refreshing faster than this are held to `fps`. */
  fastScreen: 100,
  /** Refresh intervals kept to judge the screen by (about a quarter second). */
  samples: 32,
  /** Intervals longer than this are a pause or a hitch, not the screen. */
  gap: 100,
  /** …and shorter than this are two calls in one frame (Phaser's step can
   * run twice, once on rAF's time and once on performance.now()): no screen
   * refreshes faster than 250 Hz. */
  min: 4,
  /** Screens from this rate up to `fastScreen` are held to every other
   * refresh once they keep missing refreshes (about 90 Hz). */
  halfScreen: 85,
  /** Drawn frames judged at a time for misses (about a second at 90 Hz). */
  missWindow: 90,
  /** …of which this share arriving a refresh late holds the screen to
   * every other refresh, for the rest of this loop's life. */
  missShare: 0.1,
};

/** The refresh rate to report (Hz), or undefined when the measure is not a
 * screen's (a device too slow to draw every refresh measures its own pace). */
export function screenHz(cap: FrameCap | undefined) {
  if (!cap?.refresh) return undefined;
  const hz = Math.round(1000 / cap.refresh);
  return hz >= 30 && hz <= 250 ? hz : undefined;
}

export class FrameCap {
  private last: number | undefined;
  private drawnAt = -Infinity;
  private intervals: number[] = [];
  private next = 0;
  /**
   * The screen's refresh interval (ms) as measured, 0 until known: the
   * shortest quarter of the gaps between calls. A device that misses
   * refreshes is called every two or three of them, so the median read
   * its own pace (an 89 Hz screen reported 45), not the screen's.
   */
  refresh = 0;
  private since = 0;
  /** Held to every other refresh (a ~90 Hz screen that keeps missing). */
  halved = false;
  private misses: boolean[] = [];
  private missAt = 0;
  constructor(private enabled: () => boolean = () => true) {}
  /** Should this animation frame (at `now`, ms) be drawn? */
  draw(now: number): boolean {
    const last = this.last;
    this.last = now;
    if (last !== undefined) {
      const step = now - last;
      if (step >= FRAME_CAP.min && step < FRAME_CAP.gap) {
        if (this.intervals.length < FRAME_CAP.samples)
          this.intervals.push(step);
        else this.intervals[this.next] = step;
        this.next = (this.next + 1) % FRAME_CAP.samples;
        // Judge the screen again every few frames (the shortest quarter of
        // a quarter second's gaps: slow frames do not change it).
        if (++this.since >= 8 || !this.refresh) {
          this.since = 0;
          const sorted = this.intervals.slice().sort((a, b) => a - b);
          this.refresh = sorted[sorted.length >> 2];
        }
      }
    }
    const enabled = this.refresh > 0 && this.enabled();
    const fast = enabled && this.refresh < 1000 / FRAME_CAP.fastScreen;
    // Half a refresh of slack: rAF times wobble around the refresh.
    const slack = this.refresh / 2;
    if (fast && now - this.drawnAt < 1000 / FRAME_CAP.fps - slack) return false;
    if (enabled && this.halved && now - this.drawnAt < 2 * this.refresh - slack)
      return false;
    if (enabled && !fast && !this.halved) this.countMiss(now - this.drawnAt);
    this.drawnAt = now;
    return true;
  }
  /** A ~90 Hz screen's drawn frame `gap` ms after the last: a refresh
   * missed or not; enough misses hold it to every other refresh. */
  private countMiss(gap: number) {
    // Below about 85 Hz, half the refresh is too few frames.
    if (this.refresh > 1000 / FRAME_CAP.halfScreen) return;
    if (!(gap < FRAME_CAP.gap)) return;
    const missed = gap > 1.5 * this.refresh;
    if (this.misses.length < FRAME_CAP.missWindow) this.misses.push(missed);
    else this.misses[this.missAt] = missed;
    this.missAt = (this.missAt + 1) % FRAME_CAP.missWindow;
    if (this.misses.length < FRAME_CAP.missWindow) return;
    const share = this.misses.filter(Boolean).length / this.misses.length;
    if (share >= FRAME_CAP.missShare) this.halved = true;
  }
  /** After a pause (hidden tab, a menu over the scene): learn afresh. */
  reset() {
    this.last = undefined;
    this.drawnAt = -Infinity;
  }
}

/**
 * Hold a Phaser game to `FrameCap` by wrapping its step (call from the game
 * config's `postBoot`, before Phaser starts its loop with `game.step`).
 * Skipped frames' time goes to the next frame drawn, so every clock that
 * runs on Phaser's delta keeps real time.
 */
export function capGameFrames(
  game: {
    step: (time: number, delta: number) => void;
    pendingDestroy?: boolean;
  },
  cap = new FrameCap(),
) {
  const step = game.step.bind(game);
  let owed = 0;
  game.step = (time: number, delta: number) => {
    // Destroying must always run (Phaser does it inside step).
    if (!game.pendingDestroy && !cap.draw(time)) {
      owed += delta;
      return;
    }
    const total = delta + owed;
    owed = 0;
    step(time, total);
  };
  return cap;
}
