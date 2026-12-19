/**
 * The gift boxes' hint: once per device, with boxes to toss, what they are
 * for (How to play, Plaza & friends, has the rest).
 *
 * It is said a moment after the Plaza is whole on screen, never under its
 * loading cover (the boxes arrive there, and on a slow open the toast's time
 * was spent before the cover came down: the issue #1470), and never behind
 * the Lobby: the wait stops when the Plaza is hidden and starts again the
 * next time it is whole. It counts as said only once it has been.
 */

/** What says, on this device, that the hint has been said. */
export const GIFT_HINT_KEY = "ea-plaza-gift-hint";
/** How long the Plaza is on screen before the hint. */
export const GIFT_HINT_WAIT_MS = 3500;

export interface GiftHint {
  /** There are boxes to toss: the hint is due, if never said here. */
  ask(): void;
  /** The Plaza is hidden: no hint until it is whole on screen again. */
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

/**
 * @param whenWhole calls back once the Plaza is whole on screen (the next
 *   time, if it is hidden now).
 * @param say says the hint.
 */
export function giftHint(
  whenWhole: (cb: () => void) => void,
  say: () => void,
): GiftHint {
  let asked = false,
    stopped = false,
    timer: ReturnType<typeof setTimeout> | undefined;
  function wait() {
    if (stopped) return;
    timer = setTimeout(() => {
      timer = undefined;
      if (hinted()) return;
      try {
        localStorage.setItem(GIFT_HINT_KEY, "1");
      } catch {
        return;
      }
      say();
    }, GIFT_HINT_WAIT_MS);
  }
  function clear() {
    const waiting = timer !== undefined;
    clearTimeout(timer);
    timer = undefined;
    return waiting;
  }
  return {
    ask() {
      if (asked) return;
      asked = true;
      if (!hinted()) whenWhole(wait);
    },
    pause() {
      if (clear()) whenWhole(wait);
    },
    stop() {
      stopped = true;
      clear();
    },
  };
}
