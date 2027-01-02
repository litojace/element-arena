/**
 * The push of the stick or the keys that starts time again (the training's
 * `heal` step). A player is often still walking when time stops: that walk is
 * not the answer to what has just come up, so a push counts once the stop has
 * been seen, and one held all along a little later. No DOM.
 */

/** The stop has been seen after this long; a push held since before it
 *  counts after `HELD_MS`, so a thumb that never lifts isn't stuck (ms). */
export const SEEN_MS = 450;
export const HELD_MS = 1200;

let stop: { step: number; at: number; rested: boolean } | undefined;

/** With every input while time stands still for a push. */
export function pushStarts(
  step: number,
  pushing: boolean,
  now = performance.now(),
): boolean {
  if (stop?.step !== step) stop = { step, at: now, rested: false };
  if (!pushing) stop.rested = true;
  return pushing && now - stop.at >= (stop.rested ? SEEN_MS : HELD_MS);
}
/** A new room, or none. */
export const resetPush = () => void (stop = undefined);
