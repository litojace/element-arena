/**
 * The clock your Plaza sticks, jumps and dashes are stamped on (`t`).
 *
 * The server plays each stamped input at `t` plus a lead it learns while you
 * stand still (apps/server/src/plaza.ts, PLAZA_INPUT), so this clock has to
 * run at the same rate as the server's: real time. It used to count only
 * the steps the browser ran, and those stop while the scene is asleep
 * behind the Shop or Settings, behind the polaroid, in a tab you left, and
 * for whatever a frame ran past one second. The clock then stood that much
 * behind, your next stick looked that late to the server, and it played it
 * (and every input until you next stood still) up to 0.4 s in the past: its
 * copy of you ran up to 96 px ahead, the correction drew you after it, and
 * when you let go it drew you back to where the server had stopped. That
 * was the Plaza's rubber band (owner, 8 Dec).
 *
 * Now the time no step covered goes on the clock as well: the browser stood
 * where it was for that long (asleep, the stick is at rest on the server
 * too; after a frame over a second, the correction brings what the server
 * walked meanwhile).
 */
export class PlazaStepClock {
  /** Ms on the clock: steps run, and the time that passed with none. */
  now = 0;
  /** Real time (ms) the clock started at, once a frame has stepped. */
  private origin: number | null = null;

  /**
   * A frame at real time `at` (ms, the frame's own clock) is about to step
   * `moveDt` seconds. Whatever passed since the last frame beyond that goes
   * on the clock first, so the frame's steps end at `at`. Returns the ms
   * that went on with no step (0 on an ordinary frame): the caller marks
   * where you stood at the end of them (PlazaPrediction.record), or the
   * path it remembers would have you gliding through the gap.
   */
  frame(at: number, moveDt: number) {
    if (this.origin === null) this.origin = at - moveDt * 1000 - this.now;
    const start = at - this.origin - moveDt * 1000,
      skipped = start - this.now;
    // Never back: an input already stamped stays in the past. (A frame's
    // own clock and performance.now() differ by a fraction of a ms.)
    if (skipped < 1) return 0;
    this.now = start;
    return skipped;
  }
  /** The browser stepped you `span` seconds. */
  ran(span: number) {
    this.now += span * 1000;
  }
}
