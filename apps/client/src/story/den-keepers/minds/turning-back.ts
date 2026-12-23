/**
 * Out on a stroll as friends come in (docs/den-keepers.md, "Friends come
 * in"): it turns where it is and goes back the way it came, so nobody has to
 * wait till it has been all the way. Pure.
 */
import type { Leg, Point } from "../moves/paths";

/** This near one of its legs it is on it, units. */
const ON_IT = 3;

const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
/** Out, and back along the same line. */
export const isStroll = (legs: readonly Leg[]) =>
  legs.length > 1 && same(legs[0].from, legs[legs.length - 1].to);

/** How far `at` is from the line between two points. */
function offLine([x, y]: Point, a: Point, b: Point) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]],
    length = dx * dx + dy * dy,
    t = length ? ((x - a[0]) * dx + (y - a[1]) * dy) / length : 0,
    on = Math.min(1, Math.max(0, t));
  return Math.hypot(x - a[0] - dx * on, y - a[1] - dy * on);
}

/** The way back from `at`, on leg `on` of a stroll's; undefined: no stroll. */
export function backFrom(
  legs: readonly Leg[],
  at: Point,
): readonly Leg[] | undefined {
  if (!isStroll(legs)) return undefined;
  const out = legs.slice(0, legs.length / 2),
    on = out.findIndex((l) => offLine(at, l.from, l.to) <= ON_IT);
  if (on < 0) return undefined;
  // What is left of the way back: its legs are those out, the last first.
  const [first, ...rest] = legs.slice(legs.length - 1 - on);
  const far = (p: Point) => Math.hypot(first.to[0] - p[0], first.to[1] - p[1]),
    left = far(at) / (far(first.from) || 1);
  return [{ ...first, from: at, ms: first.ms * left }, ...rest];
}
