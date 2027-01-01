/** How far the one shadow at a champion's feet reaches out to its tail. */
import { clamp, ease } from "../../../engine/time";

/** So far past the tail's end, in cm, the shadow's rim is: it is pale there. */
const PAST = 12;
/** Its lowest spot so many cm over the ground, a tail darkens it as one that
 *  lies there, and from so many on not at all. */
const NEAR = { lies: 5, none: 18 } as const;
/** Its champion so many cm over the ground, in a hop or a fall, the shadow is
 *  round. */
const IN_THE_AIR = 12;
/** So many cm a second it goes out or back: a flick lifts a tail or lays it
 *  down within a picture or two. */
const MOVES = 120;

export interface TailOverGround {
  /** From the feet to its farthest spot, in cm; under 0 to the left. */
  out: number;
  /** Its lowest spot over the ground, in cm. */
  gap: number;
}
/** How far the shadow, `half` cm from its middle to its rim, goes past that rim
 *  on the tail's side, its champion `up` cm over the ground. */
export const reachFor = ({ out, gap }: TailOverGround, half: number, up = 0) =>
  Math.sign(out) *
  Math.max(0, Math.abs(out) + PAST - half) *
  (1 - ease(gap, NEAR.lies, NEAR.none)) *
  (1 - ease(up, 0, IN_THE_AIR));
/** So many seconds after it was `was`, on its way to `now`. */
export const reachNext = (was: number, now: number, since: number) =>
  was + clamp(now - was, -MOVES * since, MOVES * since);
