/**
 * How far something soft lags behind what carries it: an ear behind its head,
 * a hem behind its coat, a tail behind its body. It follows like a weight on a
 * spring: a moment late, a little too far, then at rest. It comes of what was
 * told before `t` alone, so any frame can be drawn alone.
 */

export interface Spring {
  /** Radians a second: the lower, the later and the heavier. */
  swings: number;
  /** 1 comes to rest without going past; below that it swings on. */
  dies: number;
}
const STEP = 1 / 30,
  /** What was longer ago than this is forgotten, in seconds. */
  RECALLS = 0.8;

/** How much of a step in what carries it a spring has taken after `s`. */
function taken({ swings, dies }: Spring, s: number) {
  const free = swings * Math.sqrt(1 - dies * dies),
    at = free * s;
  return (
    1 -
    Math.exp(-dies * swings * s) *
      (Math.cos(at) + ((dies * swings) / free) * Math.sin(at))
  );
}
/** How much each moment before now counts; together 1. */
const weighed = new Map<Spring, readonly number[]>();
function weightsOf(spring: Spring) {
  const known = weighed.get(spring);
  if (known) return known;
  const steps = Math.round(RECALLS / STEP),
    all = Array.from(
      { length: steps },
      (_, i) => taken(spring, (i + 1) * STEP) - taken(spring, i * STEP),
    ),
    sum = all.reduce((a, b) => a + b, 0),
    weights = all.map((it) => it / sum);
  weighed.set(spring, weights);
  return weights;
}
/** Where it is at `t` against `told`, which carries it. */
export function lagsBehind(
  told: (t: number) => number,
  t: number,
  spring: Spring,
) {
  const now = told(t);
  return weightsOf(spring).reduce(
    (sum, k, i) => sum + k * (told(t - (i + 0.5) * STEP) - now),
    0,
  );
}
