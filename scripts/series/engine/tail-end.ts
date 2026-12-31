/**
 * The end of a tail that bears fire, numbers only. It is round and whole by
 * itself, with no flame at all, and the flame stands on the middle of it: on
 * top of an end that points up, as the game draws it, and round one that lies,
 * so that the end never stands out beside it as a corner or a shoulder.
 */
import type { Point } from "./arms";
import type { FlameArt, FlameShape } from "./flame-art";
import type { Spine } from "./tail-chain";
import { ease } from "./time";

/** Where a tail ends: which way it points, in degrees (90 is up), and how far its
 *  round end reaches past the last point of its spine, in art units. */
export interface TailEnd {
  heading: number;
  reach: number;
}
/** One whose flame stands on it just as the game draws it. */
export const AS_DRAWN: TailEnd = { heading: 90, reach: 0 };

/** So many points round an end, near enough that the line through them has no
 *  corner; the last, in radians, just short of its very tip. */
const POINTS = 3,
  LAST = (75 * Math.PI) / 180;

/** The circle that closes a spine: both its sides run into it without a corner,
 *  so it is a little wider than the last point, and its middle further back. */
function endOf(spine: Spine) {
  const [x, y, half] = spine[spine.length - 1],
    [beforeX, beforeY, was] = spine[spine.length - 2],
    long = Math.hypot(x - beforeX, y - beforeY),
    narrows = Math.max(0, Math.atan((was - half) / long)),
    round = half / Math.cos(narrows);
  return {
    ...{ x, y, narrows, round },
    way: { x: (x - beforeX) / long, y: (y - beforeY) / long },
    /** How far past the last point it is that far round. */
    past: (turn: number) => round * (Math.sin(turn) - Math.sin(narrows)),
  };
}
export const reachOf = (spine: Spine) => endOf(spine).past(Math.PI / 2);
/** That spine with its end closed in a round tip. */
export function roundEnded(spine: Spine): Spine {
  const { x, y, way, narrows, round, past } = endOf(spine);
  return [
    ...spine,
    ...Array.from({ length: POINTS }, (_, i) => {
      const turn = narrows + ((LAST - narrows) * (i + 1)) / POINTS,
        on = past(turn);
      return [x + way.x * on, y + way.y * on, round * Math.cos(turn)] as const;
    }),
  ];
}

const between = (points: readonly Point[], k: number): Point =>
  points.length === 1
    ? points[0]
    : between(
        points.slice(1).map((b, i) => ({
          x: points[i].x + (b.x - points[i].x) * k,
          y: points[i].y + (b.y - points[i].y) * k,
        })),
        k,
      );
/** An outline as points close together. */
export function pointsAlong(strokes: FlameShape["strokes"]): Point[] {
  const STEPS = 24,
    points: Point[] = [];
  for (const { how, by } of strokes) {
    if (how === "Z") continue;
    if (how === "M") points.push(by[0]);
    else {
      const from = points[points.length - 1];
      for (let i = 1; i <= STEPS; i++)
        points.push(between([from, ...by], i / STEPS));
    }
  }
  return points;
}
/** The round lower part of a flame: its middle, and half as wide as it is. */
export function bellyOf({ shapes }: Pick<FlameArt, "shapes">) {
  const edge = pointsAlong(shapes[0].strokes),
    left = edge.reduce((a, b) => (b.x < a.x ? b : a)),
    right = edge.reduce((a, b) => (b.x > a.x ? b : a));
  return {
    x: (left.x + right.x) / 2,
    y: (left.y + right.y) / 2,
    half: (right.x - left.x) / 2,
  };
}
/** An end that points up at least so steeply bears its flame on top; one that
 *  lies flatter than the other is in the middle of it. In degrees. */
const ON_TOP = 72,
  ROUND_IT = 40;
const steep = (degrees: number) => Math.sin((degrees * Math.PI) / 180);

/** How far a flame of that `size` (1 is the game's) goes from where the game has
 *  it, in art units, to sit on such an end: `at` is where the last point of the
 *  tail's spine is in the flame's own drawing. A small one goes out to the very
 *  tip. */
export function sitsBy(
  flame: Pick<FlameArt, "shapes">,
  at: Point,
  { heading, reach }: TailEnd,
  size: number,
): Point {
  const lies = 1 - ease(steep(heading), steep(ROUND_IT), steep(ON_TOP)),
    belly = bellyOf(flame),
    out = reach * (1 - Math.min(1, size)),
    way = (heading * Math.PI) / 180;
  return {
    x: size * lies * (at.x - belly.x) + out * Math.cos(way),
    y: size * lies * (at.y - belly.y) - out * Math.sin(way),
  };
}
