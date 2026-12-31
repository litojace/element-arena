/**
 * How often a comic's live cast is drawn: as often as anything the game
 * draws (frame-cap.ts), but less while `eased` says so: about ten times a
 * second, or fewer where each frame takes long, so that most of the time
 * goes to other work.
 *
 * On a slow phone a crowded panel's live cast takes every moment the browser
 * has, breathing where it stands, and the next pages are never painted
 * behind it: the reader of the finale's reveal waited 5 s for the page with
 * everybody on it, however long they had read (31 Dec 2026, slowed 4 times:
 * 21 frames a second, 57 with the cast asleep). So a panel that has played
 * out makes room (comic-stage.ts).
 */
import { FrameCap } from "../../frame-cap";

/** Between two frames of an eased cast, ms: at least, and at most. */
const EASED_MS = 100;
const EASED_MOST_MS = 400;
/** …and as many times as long as a frame takes, in between. */
const EASED_TIMES = 4;

export class LiveFrames extends FrameCap {
  private shownAt = -Infinity;
  /** What the last frame drawn took: until the browser asked for the next. */
  private took: number | undefined;
  constructor(private readonly eased: () => boolean) {
    super();
  }
  override draw(now: number) {
    // (Asked every time: it learns the screen's refresh from the calls.)
    const due = super.draw(now);
    const since = now - this.shownAt;
    this.took ??= since;
    if (!due || (this.eased() && since < this.rest(this.took))) return false;
    this.shownAt = now;
    this.took = undefined;
    return true;
  }
  /** From one eased frame to the next, when one took `took` ms. */
  private rest(took: number) {
    return Math.min(EASED_MOST_MS, Math.max(EASED_MS, took * EASED_TIMES));
  }
}
