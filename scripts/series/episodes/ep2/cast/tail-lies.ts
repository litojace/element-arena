/** What of a tail lies on the ground, where, and how far the shadow at its
 *  champion's feet reaches out to it. */
import { ease } from "../../../engine/time";

/** So near the ground, in art units, it darkens it. */
const NEAR = 7;

export interface Lies {
  /** The middle of what touches, in art units from the root. */
  middle: number;
  long: number;
}
/** What of a tail touches, link by link: the near ones count for more, so that
 *  it comes and goes with no jump. Undefined if none does. */
export function liesOn(
  chain: readonly { x: number; y: number; half: number }[],
  under: number,
): Lies | undefined {
  let long = 0,
    turns = 0;
  chain.slice(1).forEach(({ x, y, half }, i) => {
    const near = 1 - Math.max(0, under - y - half) / NEAR,
      own = Math.max(0, near) * Math.abs(x - chain[i].x);
    long += own;
    turns += own * x;
  });
  return long > 0 ? { middle: turns / long, long } : undefined;
}

/** So far past what touches, in cm, the shadow's rim is. */
const PAST = 7;
/** With this much on the ground, in cm, a tail lies there. With less it only
 *  brushes the ground. */
const AT_REST = 5;
/** Its champion so many cm over the ground, in a hop or a fall, the shadow is
 *  round again. */
const IN_THE_AIR = 12;
/** How much of its way out to the tail a shadow has, its champion `up` cm over
 *  the ground. */
const onTheGround = (up: number) => 1 - ease(up, 0, IN_THE_AIR);

/** What of a tail is seen to lie: a flick lifts it or lays it down within a
 *  picture or two, the shadow takes a little longer. */
export interface Lying {
  /** How surely it lies, 0 to 1. */
  lies: number;
  /** In cm: what touches, and its middle from the foot. */
  long: number;
  along: number;
}
/** From nothing to whole, in seconds; and so many cm longer in one. */
const COMES_IN = 0.2,
  GROWS = 150;
const toward = (from: number, to: number, most: number) =>
  from + Math.min(most, Math.max(-most, to - from));

/** With `long` cm of it on the ground, its middle `along` from the foot, its
 *  champion `up` cm over that ground. */
export const lyingNow = (long: number, along: number, up = 0): Lying => ({
  ...{ lies: ease(long, 0, AT_REST) * onTheGround(up), long, along },
});
/** So many seconds after `was`, on its way to `now`. */
export function liesNext(was: Lying, now: Lying, since: number): Lying {
  if (!was.lies) return { ...now, lies: toward(0, now.lies, since / COMES_IN) };
  // (Off the ground it goes back from where it lay.)
  const { long, along } = now.lies < was.lies ? was : now;
  return {
    lies: toward(was.lies, now.lies, since / COMES_IN),
    long: toward(was.long, long, GROWS * since),
    along: toward(was.along, along, GROWS * since),
  };
}
/** How far the shadow at the feet, `half` cm from its middle to its rim, goes
 *  out past that rim to a tail that lies so, its champion `up` cm over the
 *  ground; under 0 to the left. */
export const reachesTo = ({ lies, long, along }: Lying, half: number, up = 0) =>
  Math.sign(along) *
  Math.max(0, Math.abs(along) + long / 2 + PAST - half) *
  lies *
  onTheGround(up);
