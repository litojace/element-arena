/**
 * The box's whole flight, numbers only: from the head that throws it to where
 * slow time catches it, over a cut (the-trip.ts, the-fall.ts). It is one throw:
 * one pull all the way, fastest as it leaves and as fast again as it comes
 * back, and one turn that never changes its way or its pace. (The owner, 31
 * December: it floated up, and shot down.) In the place's units and seconds.
 */
import type { Point } from "../../engine/arms";
import { ROAD, TOSSED } from "./on-the-road";
import { SLOTH } from "./sloth-time";
import { CAUGHT } from "./the-road";

/** In the air for so long: on the road's clock to its end, and on. */
export const FLIES_S = ROAD.seconds - TOSSED + SLOTH.bubble;
/** What pulls it down all the while, a second and a second again. With so long
 *  in the air it says how fast it must have left: out of the picture within
 *  half a second. */
export const PULLS = 360;
/** Round, as it leaves that head to the left: so many whole turns, and so it
 *  comes to the net a little askew. */
const ROUND = { times: 4, caught: 0.42 } as const;
/** Its lid goes on over, in degrees: so many times, and nearly round again. */
const OVER = { times: 2, caught: -18 } as const;

export interface Flight {
  /** Where its foot is `t` seconds after it left. */
  at(t: number): Point;
  /** How fast it goes there. */
  pace(t: number): Point;
}
/** From that head to the net. */
export function flightFrom(head: Point): Flight {
  const goes = {
    x: (CAUGHT.x - head.x) / FLIES_S,
    y: (CAUGHT.y - head.y) / FLIES_S - (PULLS * FLIES_S) / 2,
  };
  return {
    at: (t) => ({
      x: head.x + goes.x * t,
      y: head.y + goes.y * t + (PULLS / 2) * t * t,
    }),
    pace: (t) => ({ x: goes.x, y: goes.y + PULLS * t }),
  };
}
/** Its turn in the picture, a second, in radians, for one that was turned by
 *  `was` as it left. */
export const spinFrom = (was: number) =>
  (ROUND.caught - 2 * Math.PI * ROUND.times - was) / FLIES_S;
/** How far over its lid is so long after it left, in degrees: as it is caught
 *  nearly level. */
export const overAt = (t: number) =>
  ((360 * OVER.times + OVER.caught) * t) / FLIES_S -
  (t > FLIES_S / 2 ? 360 * OVER.times : 0);
/** As it is caught. */
export const TURNED_IN_THE_NET = ROUND.caught;
