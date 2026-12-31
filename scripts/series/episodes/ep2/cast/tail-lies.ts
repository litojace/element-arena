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
const AT_REST = 6;
/** This high over the ground, in cm, its shadow is gone. */
const HIGH = 30;

/** The shadow of a tail with `long` cm on the ground, whose champion is `up`
 *  cm over it: it grows from nothing, in strength and size alike. */
export function shadowOfLying(long: number, up = 0) {
  const lies = ease(long, 0, AT_REST);
  return {
    dark: lies * (1 - ease(up, 0, HIGH)),
    size: [long + PAST * lies, DEEP * lies] as const,
  };
}
