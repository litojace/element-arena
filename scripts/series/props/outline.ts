/**
 * The edge round several soft shapes together, as points in order: for a line
 * that has to know how far along that edge it is (leg-line.ts). Canvas can
 * clip one shape by another, but then a line ends wherever a mask cuts it.
 * Everything is clockwise, as one sees it.
 */
import type { Point } from "../engine/arms";
import { clamp } from "../engine/time";

/** A stretch of limb: the hull of a circle at each end of it, as its arcs. */
export interface Arc {
  at: Point;
  r: number;
  from: number;
  to: number;
}
export function hullOf(a: Point, ra: number, b: Point, rb: number): Arc[] {
  const apart = Math.hypot(b.x - a.x, b.y - a.y),
    way = Math.atan2(b.y - a.y, b.x - a.x);
  if (apart <= Math.abs(ra - rb)) {
    const [at, r] = ra > rb ? [a, ra] : [b, rb];
    return [{ at, r, from: 0, to: Math.PI * 2 }];
  }
  const lean = Math.acos((ra - rb) / apart);
  return [
    { at: a, r: ra, from: way + lean, to: way - lean + Math.PI * 2 },
    { at: b, r: rb, from: way - lean, to: way + lean },
  ];
}
/** So far round a circle from one point to the next. */
const ARC_STEP = 0.07;
export const arcPoints = (arcs: readonly Arc[]): Point[] =>
  arcs.flatMap(({ at, r, from, to }) => {
    const steps = Math.max(1, Math.ceil((to - from) / ARC_STEP)),
      // (A whole circle ends where it begins.)
      last = to - from > Math.PI * 2 - 1e-9 ? steps - 1 : steps;
    return Array.from({ length: last + 1 }, (_, i) => {
      const turn = from + ((to - from) * i) / steps;
      return { x: at.x + r * Math.cos(turn), y: at.y + r * Math.sin(turn) };
    });
  });

const less = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;
const apartOf = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

interface On {
  shape: number;
  /** The corner it goes on to next. */
  next: number;
  at: Point;
}
/** Where that edge, from `on` to its next corner, first goes into another
 *  shape. */
function goesInto(shapes: readonly Point[][], on: On): On | undefined {
  const way = less(shapes[on.shape][on.next], on.at);
  let first: On | undefined,
    soonest = 1;
  shapes.forEach((shape, other) => {
    if (other === on.shape) return;
    shape.forEach((a, i) => {
      const next = (i + 1) % shape.length,
        edge = less(shape[next], a),
        across = cross(edge, way);
      // (The inside of a shape is on the right of its own edge.)
      if (across <= 1e-12) return;
      const from = less(a, on.at),
        k = cross(edge, from) / across,
        along = cross(way, from) / across;
      if (k <= 1e-9 || k >= soonest || along < 0 || along > 1) return;
      soonest = k;
      first = {
        shape: other,
        next,
        at: { x: on.at.x + way.x * k, y: on.at.y + way.y * k },
      };
    });
  });
  return first;
}
/** The edge round all of them, which lie over one another. */
export function aroundAll(shapes: readonly Point[][]): Point[] {
  const on: On = { shape: 0, next: 0, at: shapes[0][0] };
  shapes.forEach((shape, i) =>
    shape.forEach((at, corner) => {
      if (at.x > on.at.x || (!i && !corner))
        Object.assign(on, { shape: i, next: (corner + 1) % shape.length, at });
    }),
  );
  const start = on.at,
    edge = [start],
    most = 4 * shapes.reduce((sum, shape) => sum + shape.length, 0);
  let now: On = { ...on };
  while (edge.length <= most) {
    const into = goesInto(shapes, now);
    if (into) now = into;
    else {
      const shape = shapes[now.shape],
        at = shape[now.next];
      if (at === start) return edge;
      now = { ...now, at, next: (now.next + 1) % shape.length };
    }
    edge.push(now.at);
  }
  throw new Error(
    `No way round ${shapes.length} shapes from ${start.x}, ${start.y}`,
  );
}

/** That closed edge in even steps, from the point of it nearest to `start`. */
export function evenly(
  edge: readonly Point[],
  step: number,
  start: Point,
): Point[] {
  const nearest = edge.reduce(
      (best, at, i) =>
        apartOf(nearestOn(at, edge[(i + 1) % edge.length], start), start) <
        apartOf(
          nearestOn(edge[best], edge[(best + 1) % edge.length], start),
          start,
        )
          ? i
          : best,
      0,
    ),
    first = nearestOn(edge[nearest], edge[(nearest + 1) % edge.length], start),
    round = [
      first,
      ...edge.slice(nearest + 1),
      ...edge.slice(0, nearest + 1),
      first,
    ],
    far = [0];
  for (let i = 1; i < round.length; i++)
    far.push(far[i - 1] + apartOf(round[i - 1], round[i]));
  const long = far[far.length - 1],
    count = Math.round(long / step);
  let i = 1;
  return Array.from({ length: count }, (_, n) => {
    const to = (long * n) / count;
    while (i < far.length - 1 && far[i] < to) i++;
    const part = far[i] - far[i - 1],
      k = part ? (to - far[i - 1]) / part : 0,
      [a, b] = [round[i - 1], round[i]];
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  });
}
function nearestOn(a: Point, b: Point, to: Point): Point {
  const way = less(b, a),
    long = way.x ** 2 + way.y ** 2,
    from = less(to, a),
    k = long
      ? Math.min(1, Math.max(0, (from.x * way.x + from.y * way.y) / long))
      : 0;
  return { x: a.x + way.x * k, y: a.y + way.y * k };
}
/** The way out of that edge at each of its points, one long. */
export const outOf = (edge: readonly Point[]): Point[] =>
  edge.map((_, i) => {
    const way = less(
        edge[(i + 1) % edge.length],
        edge[(i - 1 + edge.length) % edge.length],
      ),
      long = Math.hypot(way.x, way.y) || 1;
    return { x: way.y / long, y: -way.x / long };
  });
/** That edge with each point where those round it are in the middle, `soft`
 *  points either way. */
function softened(edge: readonly Point[], soft: number): Point[] {
  const reach = Math.ceil(soft * 3),
    weights = Array.from({ length: reach * 2 + 1 }, (_, i) =>
      Math.exp(-(((i - reach) / soft) ** 2) / 2),
    ),
    all = weights.reduce((a, b) => a + b);
  return edge.map((_, i) =>
    weights.reduce(
      (sum, weight, n) => {
        const it = edge[(i + n - reach + edge.length * 2) % edge.length];
        return {
          x: sum.x + (it.x * weight) / all,
          y: sum.y + (it.y * weight) / all,
        };
      },
      { x: 0, y: 0 },
    ),
  );
}
/** So far out of its edge a softened one is taken, from none of it to all. */
const TAKEN = 0.4;
/** So few points either way, no more than a hair off, where the two meet. */
const MEETS = 1.5;
/** The same edge with its inner corners filled, as soft fur is; `soft` points
 *  either way. What is round already stays where it is. */
export function filled(edge: readonly Point[], soft: number): Point[] {
  const soften = softened(edge, soft),
    out = outOf(soften);
  const both = edge.map((at, i) => {
    const goes = less(soften[i], at),
      // (Out of a hollow is out of the shape.)
      k = clamp((goes.x * out[i].x + goes.y * out[i].y) / TAKEN);
    return { x: at.x + goes.x * k, y: at.y + goes.y * k };
  });
  return softened(both, MEETS);
}
