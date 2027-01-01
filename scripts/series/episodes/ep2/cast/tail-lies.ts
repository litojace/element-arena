/** What of a tail lies on the ground, where, and how dark that makes it. */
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

/** Under a tail at rest, in cm: how deep its shadow is, and how far past what
 *  touches it goes. */
const DEEP = 15,
  PAST = 7;
/** With this much on the ground, in cm, a tail lies there: its shadow is as
 *  dark as any. With less it only brushes the ground. */
const AT_REST = 5;
/** Its champion so many cm over the ground, in a hop or a fall, it has no
 *  shadow of its own: there is one only, soft, under the whole figure. */
const IN_THE_AIR = 12;
/** How much of its own shadow it has, its champion `up` cm over the ground. */
const onTheGround = (up: number) => 1 - ease(up, 0, IN_THE_AIR);

/** What of a tail is seen to lie: a flick lifts it or lays it down within a
 *  picture or two, its shadow takes a little longer. */
export interface Lying {
  /** How surely it lies, 0 to 1. */
  lies: number;
  /** How much of its size its shadow has: it grows as it comes, and pales as
   *  it goes, whole to the last (shrunk, it was a dark dot by itself). */
  grown: number;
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
 *  champion `up` cm over that ground: it comes once the feet are down. */
export const lyingNow = (long: number, along: number, up = 0): Lying => {
  const lies = ease(long, 0, AT_REST) * onTheGround(up);
  return { lies, grown: lies, long, along };
};
/** So many seconds after `was`, on its way to `now`. */
export function liesNext(was: Lying, now: Lying, since: number): Lying {
  const lies = toward(was.lies, now.lies, since / COMES_IN),
    // (Off the ground it pales where it lay; it comes where it lies now.)
    { long, along } = now.lies < was.lies ? was : now;
  if (!was.lies) return { ...now, lies, grown: lies };
  return {
    lies,
    grown: Math.max(was.grown, lies),
    long: toward(was.long, long, GROWS * since),
    along: toward(was.along, along, GROWS * since),
  };
}

/** Lifted, a shadow is softer: so much wider at the last than it lay. */
const SPREADS = 0.6;

/** The shadow of a tail that lies so, whose champion is `up` cm over the
 *  ground: it comes from nothing, in strength and size alike. */
export const shadowOfLying = ({ lies, grown, long }: Lying, up = 0) => {
  const softer = 1 + SPREADS * (grown - lies);
  return {
    dark: lies * onTheGround(up),
    size: [(long + PAST * grown) * softer, DEEP * grown * softer] as const,
  };
};
