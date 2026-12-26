/**
 * How a scene's frame rate held over a whole stay, for the frame-rate
 * read-out (perf-hud.ts): its first minute against its last.
 *
 * A browser tells no temperature. A phone that heats up slows itself down,
 * and that shows here: the same scene, fewer frames than when you came in.
 * Shown on the screen only; nothing of it is sent or saved.
 */
import { PERF_PAUSE } from "../battle-perf";

const MINUTE = 60_000;
/** Left out: the scene is still loading its pictures (ms). */
const SETTLING = 5_000;
/** The last minute is kept in pieces this long (ms). */
const PIECE = 1_000;

/** Some time in view, and the frames drawn in it. */
interface Span {
  ms: number;
  frames: number;
}
const span = (): Span => ({ ms: 0, frames: 0 });
const add = (to: Span, { ms, frames }: Span) => {
  to.ms += ms;
  to.frames += frames;
};
const fps = ({ ms, frames }: Span) => Math.round((frames * 1000) / ms);

export class StayPace {
  private last = 0;
  private settling = SETTLING;
  /** Time in view since it settled (ms). */
  private stayed = 0;
  private first = span();
  /** The last minute, oldest piece first; the newest is still filling. */
  private pieces: Span[] = [span()];

  /**
   * The scene drew a frame at `now` (ms). `covered`: something is open over
   * it, so the time since the last frame says nothing of the scene.
   */
  frame(now: number, covered: boolean) {
    const ms = now - this.last;
    this.last = now;
    // (A longer gap is a hidden page or a phone asleep, not a frame.)
    if (covered || ms > PERF_PAUSE) return;
    if (this.settling > 0) {
      this.settling -= ms;
      return;
    }
    this.stayed += ms;
    const drawn = { ms, frames: 1 };
    if (this.first.ms < MINUTE) add(this.first, drawn);
    if (this.pieces.at(-1)!.ms >= PIECE) this.pieces.push(span());
    add(this.pieces.at(-1)!, drawn);
    if (this.pieces.length > MINUTE / PIECE) this.pieces.shift();
  }

  /** The read-out's line, first minute → last, e.g. "stay 14 min: 60 → 47 fps". */
  line() {
    if (!this.first.ms) return "stay: measuring";
    const minutes = Math.floor(this.stayed / MINUTE),
      first = fps(this.first);
    // (Before that the two minutes would share frames.)
    if (minutes < 2) return `stay ${minutes} min: ${first} fps`;
    const now = span();
    for (const piece of this.pieces) add(now, piece);
    return `stay ${minutes} min: ${first} → ${fps(now)} fps`;
  }
}
