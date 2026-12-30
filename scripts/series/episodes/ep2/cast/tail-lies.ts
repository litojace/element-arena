/** What of a tail lies on the ground, and where. */

/** So near the ground, in art units, it darkens it. */
const NEAR = 7;

export interface Lies {
  /** The middle of what touches, in art units from the root. */
  middle: number;
  long: number;
}
/** What of a tail touches, link by link: the near ones count for more, so that
 *  it comes and goes with no jump. */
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
  return long > 0.5 ? { middle: turns / long, long } : undefined;
}
