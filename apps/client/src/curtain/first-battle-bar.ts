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
/** The first battle opens: `from` is where the bar was, `arena` how far its
 *  arena is, 0 to 1. */
export const firstBattleBar = (arena: number, waited: number, from = 0.5) =>
  goesOn(from + (LAST - from) * arena, LAST, waited);
