/**
 * Whether this device draws the film's first pictures too slowly for every
 * pixel of its screen. Then the rest is drawn at two to a CSS px
 * (EASED_FILM_SHARPNESS), from the next cut on: never within a picture, and
 * not back again.
 */
import { FrameRateProbe } from "../../graphics-quality";

/** Under this many frames a second it is eased: clearly under 30. */
export const EASE_UNDER_FPS = 26;
/** The film's first moment isn't counted (its pictures come to the screen),
 *  and then this long is: the first picture's own time holds both, ms. */
const SETTLES_MS = 1000,
  COUNTS_MS = 4000;

export class FilmEase {
  private readonly probe = new FrameRateProbe(
    SETTLES_MS,
    COUNTS_MS,
    1,
    SETTLES_MS,
    EASE_UNDER_FPS,
  );
  private next = 0;
  private eased = false;

  /** Watch the frames from now, until there is an answer. */
  watch() {
    const frame = (now: number) => {
      if (this.frame(now)) return;
      this.next = requestAnimationFrame(frame);
    };
    this.next = requestAnimationFrame(frame);
  }
  /** A frame came; true once it has its answer. */
  frame(now: number) {
    return this.probe.frame(now) !== undefined;
  }
  /** At a cut: whether the film is to be eased now. Yes once at most. */
  atCut() {
    if (this.eased || this.probe.verdict !== "low") return false;
    return (this.eased = true);
  }
  stop() {
    cancelAnimationFrame(this.next);
  }
}
