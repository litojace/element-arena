/**
 * A quick double tap is one press: where the story is read, the second one
 * would pass a line nobody has seen yet, or answer one just asked.
 */

/** Presses closer together than this are one. */
export const DOUBLE_TAP_MS = 400;

/** Answers, for each press in turn, whether it counts. */
export function pressGuard(now: () => number = () => performance.now()) {
  let last = -Infinity;
  return () => {
    const at = now();
    if (at - last < DOUBLE_TAP_MS) return false;
    last = at;
    return true;
  };
}
