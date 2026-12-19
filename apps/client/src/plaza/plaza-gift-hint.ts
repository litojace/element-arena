/**
 * The gift boxes' hint: once per device, with boxes to toss, what they are
 * for (How to play, Plaza & friends, has the rest).
 *
 * It is said once the Plaza has been seen for a moment: whole on screen and
 * uncovered. Never under the hub's loading cover (the boxes arrive there,
 * and on a slow open the toast's time was spent before the cover came down:
 * the issue #1470), and never behind the Lobby. It counts as said only once
 * it has been.
 *
 * The moment is counted in the Plaza's own frames, not by a clock from when
 * it was whole: between a Plaza whole and its cover gone, and between a tap
 * on the Lobby and the Plaza hidden, there are frames to paint, and a slow
 * machine spent the clock's 3.5 s there, so the hint was said under a cover
 * (the issue #1478).
 */

/** What says, on this device, that the hint has been said. */
export const GIFT_HINT_KEY = "ea-plaza-gift-hint";
/** How long the Plaza is seen before the hint. */
export const GIFT_HINT_WAIT_MS = 3500;
/** The most one frame counts for: a page that stood still (a tab left, a
 *  frozen frame) wasn't seen for all that time. */
export const GIFT_HINT_FRAME_MAX_MS = 250;

export interface GiftHint {
  /** There are boxes to toss: the hint is due, if never said here. */
  ask(): void;
  /** A frame of the Plaza was drawn whole and uncovered, `ms` after the
   *  frame before it. */
  seen(ms: number): void;
  /** The Plaza is hidden or covered: the wait starts over. */
  pause(): void;
  /** The Plaza is closed: no hint from it any more. */
  stop(): void;
}

/** Whether this device has had the hint (yes where nothing can be kept:
 *  a hint that can't be counted would be said at every visit). */
function hinted() {
  try {
    return localStorage.getItem(GIFT_HINT_KEY) === "1";
  } catch {
    return true;
  }
}

/** @param say says the hint. */
export function giftHint(say: () => void): GiftHint {
  let asked = false,
    due = false,
    waited = 0,
    /** Whether the frame before this one was seen too. */
    running = false;
  return {
    ask() {
      if (asked) return;
      asked = true;
      due = !hinted();
    },
    seen(ms) {
      if (!due) return;
      // The first frame seen starts the wait: the time before it was not.
      if (running) waited += Math.min(Math.max(ms, 0), GIFT_HINT_FRAME_MAX_MS);
      running = true;
      if (waited < GIFT_HINT_WAIT_MS) return;
      due = false;
      if (hinted()) return;
      try {
        localStorage.setItem(GIFT_HINT_KEY, "1");
      } catch {
        return;
      }
      say();
    },
    pause() {
      waited = 0;
      running = false;
    },
    stop() {
      due = false;
    },
  };
}
