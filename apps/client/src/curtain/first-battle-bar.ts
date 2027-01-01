/**
 * The bar while a new player's first battle opens (from their "profile" in
 * STEPS on). Its arena comes in a few big pieces, seconds apart, so between them
 * the bar goes on by itself towards the end, ever slower (half of the way in
 * FIRST_BATTLE_PACE_MS): it never stands still or goes back (owner, 1 Jan
 * 2027). `arena`: how far that is, 0 to 1; `waited`: since the bar got here.
 */
const FIRST_BATTLE_BAR = { from: 0.5, to: 0.97 };
const FIRST_BATTLE_PACE_MS = 5_000;
export function firstBattleBar(arena: number, waited: number): number {
  const { from, to } = FIRST_BATTLE_BAR,
    loaded = from + (to - from) * arena;
  return loaded + ((to - loaded) * waited) / (waited + FIRST_BATTLE_PACE_MS);
}
