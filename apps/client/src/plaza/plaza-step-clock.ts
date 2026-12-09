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
import { PLAZA_STEP_MS } from "../../../../packages/shared/src/plaza";

export class PlazaStepClock {
  /** Ms on the clock: steps run, and the time that passed with none. */
  now = 0;
  /**
   * The moment your body is stepped to (ms on the clock): whole steps of
   * PLAZA_STEP_MS, so up to one step short of `now`. Your inputs are stamped
   * with it (the next step is the first to feel them), and the server steps
   * its copy of you on the same grid (PLAZA_STEP_MS). The part of a step
   * between it and `now` is only drawn (`rest`), from the body as stepped,
   * afresh each frame.
   */
  core = 0;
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
    // You stood through it: the grid carries on from the last whole step.
    this.core = Math.floor(start / PLAZA_STEP_MS) * PLAZA_STEP_MS;
    return skipped;
  }
  /** `span` seconds went by with their steps run (`due`, `stepped`). */
  ran(span: number) {
    this.now += span * 1000;
  }
  /** A whole step ends by `until` (ms on the clock): run it, then `stepped`. */
  due(until: number) {
    return this.core + PLAZA_STEP_MS <= until + 1e-6;
  }
  stepped() {
    this.core += PLAZA_STEP_MS;
  }
  /** The part of a step past `core` (s): drawn, not stepped yet. */
  get rest() {
    return Math.max(0, Math.min(PLAZA_STEP_MS, this.now - this.core)) / 1000;
  }
}
