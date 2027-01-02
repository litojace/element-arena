/** Off the tail: both feet against it, its knees bent and then long, pop, and
 *  through the air to the left. In shots 25 and 30. */
import type { LegPose } from "../../../engine/legs";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { ease } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";

export interface PopsOff {
  /** Where it is stuck. */
  x: number;
  /** Its feet are against the tail from here on, and off it here. */
  from: number;
  pops: number;
  /** How far it gets by pushing, and then so many heights a second; faster
   *  than that the eye can't follow. */
  far: number;
  pace: number;
}
export const poppedTo = ({ x, from, pops, far, pace }: PopsOff, t: number) =>
  x - far * ease(t, from, pops) - pace * Math.max(0, t - pops);
/** Its feet on the tail behind it, its knees bent, and then long. */
const pushesWith = (k: number): LegPose[] =>
  [true, false].map((near) => ({
    leg: near ? "legR" : "legL",
    hip: { x: near ? 5 : -2, y: -9 },
    foot: { x: (near ? 10 : 7) + 6 * k, y: near ? -5 : -9 },
    toes: -1,
    sole: -1.2,
    near,
  }));
export const pushing = (still: Actor, off: PopsOff, t: number): Actor => ({
  ...{ ...still, at: { ...still.at, x: poppedTo(off, t) }, mouth: "strained" },
  legs: pushesWith(ease(t, off.from, off.pops)),
  tail: { bends: [-30, -60, -80, -60, -30], edge: 0 },
});
/** How it streams behind it from then on. */
export const streaming = (t: number) => swaying(TAILS.streams, t * 5, 9);
