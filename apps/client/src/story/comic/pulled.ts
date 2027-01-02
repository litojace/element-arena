/**
 * How a magnet drags somebody over the ground (ComicActor.walkIn, `pulled`):
 * a tug it still holds out against, then faster and faster, for a magnet
 * pulls harder the nearer it is; it bumps against it, bounces off a little,
 * and sticks.
 */

/** The tug: how much of the way it goes, in how much of the time, and until
 *  when it holds out. */
const TUG = { goes: 0.045, in: 0.07, holds: 0.34 } as const;
/** How much harder it is pulled as it comes near: 1 would be one pace. */
const HARDER = 2.3;
/** How far past its place it comes, of its way, as it runs into the magnet and
 *  both give. */
const PRESSES = 0.04;
/** Each bounce off it: how far, of its way, and how long, ms. */
const BOUNCES = [
  { by: 0.05, ms: 260 },
  { by: 0.014, ms: 170 },
] as const;

/** How much of its way is left `ms` after it began, of the `lasts` it takes:
 *  1 before, 0 once it sticks, and a little under as it runs into it. */
export function pulledAt(ms: number, lasts: number): number {
  const k = ms / lasts;
  if (k <= 0) return 1;
  if (k < TUG.holds)
    return 1 - TUG.goes * (1 - (1 - Math.min(1, k / TUG.in)) ** 2);
  if (k < 1)
    return (
      (1 - TUG.goes + PRESSES) *
        (1 - ((k - TUG.holds) / (1 - TUG.holds)) ** HARDER) -
      PRESSES
    );
  let since = ms - lasts;
  const pressed = PRESSES * Math.max(0, 1 - since / BOUNCES[0].ms);
  for (const bounce of BOUNCES) {
    if (since < bounce.ms)
      return bounce.by * Math.sin((Math.PI * since) / bounce.ms) - pressed;
    since -= bounce.ms;
  }
  return 0;
}
