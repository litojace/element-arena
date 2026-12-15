/**
 * How long a match's loading screen waits, and how fast it works.
 *
 * The loading screen (the briefing's held "I'm ready", the PvP Reveal, the
 * practice cover: `arenaLoading` in main.ts) used to let go 20 s after it
 * began, whatever was still coming in, and all-fighter Skins were restyled
 * for 4 ms of every frame, however long the frame. A slow device reached
 * the 20 s with its fighters' art only just in and most Skin layers still
 * to restyle, so they were made in the fight, a dozen in the frame a
 * fighter first turned: the stutter the loading screen is there to prevent
 * (owner, 8 Dec: "preload everything a match needs ... a longer loading
 * screen is fine"). Measured 10 Dec in Chromium with the CPU at a quarter,
 * a Spire climb of two in all-fighter Skins: "I'm ready" opened 28 s in
 * with 0 of 100 layers restyled, and 28 were made in the fight; on CI's
 * renderer `match-nothing-loads.spec.ts` (spire) turned main red with 27.
 *
 * Now the wait ends when nothing new has loaded for `ARENA_WAIT_MAX_MS`
 * (art that never loads must not hold a match for good), and at
 * `ARENA_WAIT_TOTAL_MAX_MS` whatever is still coming in.
 */
export const ARENA_WAIT_MAX_MS = 20_000;
export const ARENA_WAIT_TOTAL_MAX_MS = 60_000;

export class ArenaWait {
  private began = 0;
  private moved = 0;
  private mark = "";
  private over = false;
  /** This device is still loading the match (the screen may have let go). */
  get waiting() {
    return this.began > 0;
  }
  /** Everything is in (or there is nothing to wait for). */
  done() {
    this.began = this.moved = 0;
    this.mark = "";
    this.over = false;
  }
  /**
   * Something is still to come: whether the loading screen still holds.
   * `mark` says how far the load is (any text that changes whenever
   * something more is in). Once it has let go it stays so until `done`:
   * "I'm ready" never closes again under a finger.
   */
  holds(now: number, mark: string) {
    if (!this.began) {
      this.began = this.moved = now;
      this.mark = mark;
    } else if (mark !== this.mark) {
      this.moved = now;
      this.mark = mark;
    }
    if (
      now - this.moved >= ARENA_WAIT_MAX_MS ||
      now - this.began >= ARENA_WAIT_TOTAL_MAX_MS
    )
      this.over = true;
    return !this.over;
  }
}

/** The least a frame gives to restyling all-fighter Skins ahead (ms). */
export const RESTYLE_MS_MIN = 4;
/** The share of a frame's time it gives: 4 ms of a 60 fps frame. */
export const RESTYLE_SHARE = 0.24;

/**
 * The time one frame gives to restyling ahead (scene.restyleAhead), from
 * the time the frame before really took (ms; 0: there was none). 4 ms at
 * 60 frames a second, as it always was, and the same share of a longer
 * frame, so a slow device gets through its layers in the same time on the
 * clock rather than in the same number of frames.
 */
export function restyleBudget(frameMs: number) {
  return Math.max(RESTYLE_MS_MIN, RESTYLE_SHARE * frameMs);
}
