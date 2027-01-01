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
 * `ARENA_WAIT_TOTAL_MAX_MS` whatever is still coming in, but never before
 * there is a court to stand on: that ends by itself, its pictures' download
 * after PICTURE_TOTAL_MS at the latest (art/picture-download.ts; the ground is
 * then its plain colors) and its painting when it stalls (GROUND_STALL_MS).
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
   * "I'm ready" never closes again under a finger. Without a `ground` it
   * doesn't let go.
   */
  holds(now: number, mark: string, ground = true) {
    if (!this.began) {
      this.began = this.moved = now;
      this.mark = mark;
    } else if (mark !== this.mark) {
      this.moved = now;
      this.mark = mark;
    }
    if (
      ground &&
      (now - this.moved >= ARENA_WAIT_MAX_MS ||
        now - this.began >= ARENA_WAIT_TOTAL_MAX_MS)
    )
      this.over = true;
    return !this.over;
  }
}
