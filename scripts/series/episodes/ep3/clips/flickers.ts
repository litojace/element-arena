/** A small flame's light: never still, never a blink. */
import type { Lit } from "../../ep2/kitchen/surfaces";

export const flickers = (t: number) =>
  1 + 0.045 * Math.sin(t * 7.3) + 0.035 * Math.sin(t * 11.9 + 1);
/** Lights that come from it, `strong` of what they are in the still. */
export const byFlame = (
  lights: readonly Lit[] = [],
  t: number,
  strong = 1,
): Lit[] =>
  lights.map((it) => ({ ...it, power: it.power * strong * flickers(t) }));
/** Where the middle of that flame is, in units off its place: it leans slowly
 *  one way and the other, and licks up a little. */
export const flameLeans = (t: number) => ({
  right: 0.05 * Math.sin(t * 3.4 + 0.4) + 0.02 * Math.sin(t * 7.9),
  up: 0.016 * Math.sin(t * 5.3 + 1) + 0.01 * Math.sin(t * 11.9 + 1),
});
