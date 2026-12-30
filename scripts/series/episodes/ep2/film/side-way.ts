/** The way of somebody who goes to the side while facing us: one foot goes, then
 *  the other comes after it, and whichever stands stays where it stands. */
import { clamp, mix } from "../../../engine/time";

export interface SideSteps {
  /** Along the picture, to the right, in the place's units. */
  from: number;
  to: number;
  start: number;
  end: number;
  steps: number;
}
/** Smooth from 0 to 1. */
const soft = (k: number) => clamp(k) ** 2 * (3 - 2 * clamp(k));
/** The first foot goes in so much of a step, the other in as much at its end:
 *  one is always down. */
const EACH = 0.5;

/** Where its body is at `t`, and each foot's own ground and how high it is
 *  lifted, 0 to 1. */
export function sideWay({ from, to, start, end, steps }: SideSteps, t: number) {
  const long = to - from,
    done = clamp((t - start) / (end - start)) * steps,
    gone = Math.min(steps - 1, Math.floor(done)),
    k = done - gone,
    foot = (side: 1 | -1) => {
      // (The foot on the side it goes to is the first.)
      const own = (side === Math.sign(long) ? k : k - (1 - EACH)) / EACH;
      return {
        at: from + (long * mix(gone, gone + 1, soft(own))) / steps,
        up: Math.sin(Math.PI * clamp(own)),
      };
    };
  return {
    along: from + long * ((gone + soft(k)) / steps),
    left: foot(-1),
    right: foot(1),
    /** 1 in the middle of a step, 0 on both feet. */
    steps: Math.sin(Math.PI * k),
  };
}
