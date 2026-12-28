/**
 * The outside of an arm that is bent, from its shoulder to its forearm: one
 * full round curve, as the game's own, that never dips in on the way. As
 * points, in the arm's own units.
 */
import type { Point } from "../engine/arms";
import { add, dot, part, runOf } from "./polyline";

/** A place on an edge, and the way it goes on there. */
export interface Leaves {
  at: Point;
  way: Point;
}
const STEPS = 40;
/** So many halvings find a handle's length to a hundredth of a line. */
const HALVINGS = 14;

/** How far along each way the two lines meet, if they do so between them. */
function meet(a: Leaves, b: Leaves) {
  const turn = a.way.x * b.way.y - a.way.y * b.way.x,
    to = add(b.at, a.at, -1);
  if (Math.abs(turn) < 1e-3) return undefined;
  const onA = (to.x * b.way.y - to.y * b.way.x) / turn,
    onB = (a.way.x * to.y - a.way.y * to.x) / turn;
  return onA > 0 && onB > 0 ? { onA, onB } : undefined;
}
/** From `a` to `b` without a dip, `reach` from the elbow at its furthest, the
 *  way `out` goes. None where the two lines never meet. */
export function roundTheElbow(
  a: Leaves,
  b: Leaves,
  { elbow, out, reach }: { elbow: Point; out: Point; reach: number },
): Point[] | undefined {
  const corner = meet(a, b);
  if (!corner) return undefined;
  // (Handles no longer than to the corner: so it only ever turns one way.)
  const curve = (k: number) => {
    const one = add(a.at, a.way, corner.onA * k),
      two = add(b.at, b.way, -corner.onB * k);
    return Array.from({ length: STEPS + 1 }, (_, i) => {
      const u = i / STEPS,
        v = 1 - u,
        [wa, w1, w2, wb] = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3];
      return {
        x: a.at.x * wa + one.x * w1 + two.x * w2 + b.at.x * wb,
        y: a.at.y * wa + one.y * w1 + two.y * w2 + b.at.y * wb,
      };
    });
  };
  const reaches = (line: readonly Point[]) =>
    Math.max(...line.map((at) => dot(add(at, elbow, -1), out)));
  let short = 0,
    long = 1;
  for (let i = 0; i < HALVINGS; i++) {
    const k = (short + long) / 2;
    if (reaches(curve(k)) < reach) short = k;
    else long = k;
  }
  return curve((short + long) / 2);
}
/** Between two lines with the same ends, `k` of the way from one to the
 *  other: point by point, each as far along its own. */
export function between(
  one: readonly Point[],
  other: readonly Point[],
  k: number,
): Point[] {
  const runs = [one, other].map((line) => ({ line, run: runOf(line) }));
  const on = ({ line, run }: (typeof runs)[number], share: number) => {
    const at = share * run[run.length - 1],
      next = Math.max(
        1,
        run.findIndex((it) => it >= at - 1e-6),
      );
    return part(
      line[next - 1],
      line[next],
      (at - run[next - 1]) / (run[next] - run[next - 1] || 1),
    );
  };
  return Array.from({ length: STEPS + 1 }, (_, i) =>
    part(on(runs[0], i / STEPS), on(runs[1], i / STEPS), k),
  );
}
