/** The wire brings Voltkit home backward, and its back hits the tail: the same in
 *  the cold open and in shot 27, which are one place seen twice. */
import type { LegPose } from "../../../engine/legs";
import { bump, clamp, swings } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";
import type { HeldBox } from "../cast/the-box";
import { BOX, HITCHED, hangingBy } from "./hangs-by-the-coat";
import type { Swing } from "./swinging";

/** Where it comes from, in heights from its place on the tail, and how high it
 *  goes on the way. */
const COMES = { from: -1, over: 0.13, turn: 16 } as const;
/** How the tail gives when it is hit. */
export const gives = (t: number, thunk: number): Swing => {
  const hit = swings(t, thunk, 11, 2.9);
  return { right: 0.15 * hit, up: -0.05 * hit, turn: 9 * hit };
};
/** On its way, in the air, till it is there. */
export function flownAt(t: number, thunk: number): Swing {
  const k = clamp(t / thunk) ** 1.15;
  return {
    right: COMES.from * (1 - k),
    up: COMES.over * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * k)) * (1 - k),
    turn: COMES.turn * (1 - 0.5 * k) * (t < thunk ? 1 : 0),
  };
}
/** Its feet come last, out ahead of it, until it hangs. */
export function trailingLegs(
  swingAt: (t: number) => Swing,
  t: number,
  thunk: number,
): LegPose[] {
  const trails = t < thunk ? 1 : Math.max(0, 1 - (t - thunk) / 0.14);
  return hangingBy(swingAt, t, bump(t, thunk, thunk + 0.25)).map(
    (leg): LegPose => ({
      ...leg,
      foot: { x: leg.foot.x - 8 * trails, y: leg.foot.y - 4.5 * trails },
      sole: (leg.sole ?? 0) + 0.9 * trails,
    }),
  );
}
/** (Its weight goes on when the back has stopped: into the belly.) */
export const jolted = (t: number, thunk: number): HeldBox => ({
  ...BOX,
  up: HITCHED.up + 1.6 * swings(t, thunk, 15, 5),
  tip: HITCHED.tip - 5 * swings(t, thunk, 13, 4.5),
  x: BOX.x + 1.6 * bump(t, thunk, thunk + 0.29),
});
/** Where the wire is hooked: the back of its coat. */
export const backOf = ({ at }: Actor) => ({
  ...at,
  x: at.x + 0.17,
  up: at.up + 0.27,
});
