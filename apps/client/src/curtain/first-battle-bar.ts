/**
 * A new player's one loading, from the guest's tap to their first battle: its
 * bar never stands still (owner, 1 Jan 2027). What it waits for comes in a few
 * big pieces, seconds apart, so between them the bar goes on by itself, ever
 * slower (half of what is left to `to` in PACE_MS); `waited`: since it got here.
 */
const PACE_MS = 5_000;
export const goesOn = (from: number, to: number, waited: number) =>
  from + ((to - from) * waited) / (waited + PACE_MS);

/** Where the bar ends before the curtain lifts. */
const LAST = 0.97;
/** How far the pieces alone take it: the rest it goes on by itself, so the
 *  last second before the curtain lifts moves as well. */
const PIECES = 0.8;
/** It takes this long to make up most of a piece (ms), not a dash and a stop. */
const CATCH_UP_MS = 1_200;
/** Where a first battle's loading begins, and its pace there. */
const START = 0.5;
const PACE = 1 / ((LAST - START) * PACE_MS);

/** The bar `ms` after it was at `value`. `from`: where it was as the first
 *  battle began to open; `arena`: how far its arena is, 0 to 1. */
export function firstBattleBar(
  value: number,
  ms: number,
  arena: number,
  from = START,
) {
  const left = LAST - value;
  if (left <= 0) return value;
  const byItself = LAST - left / (1 + left * PACE * ms),
    piece = from + (PIECES - from) * arena,
    toPiece = value + (piece - value) * (1 - Math.exp(-ms / CATCH_UP_MS));
  return Math.max(byItself, toPiece);
}
