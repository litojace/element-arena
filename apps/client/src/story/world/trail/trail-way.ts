/**
 * The stops of a trail on the road its picture was painted with. A
 * chapter's painting gives a scene to its opening comic and to each stage
 * (`isPainted`); every comic after that is a small book on the way between
 * two of them, on the very same road. So a comic added, moved or dropped
 * never asks for the trail to be painted again.
 *
 * Pure numbers, no DOM: tests/unit/story-trail-way.test.ts.
 */
import type { TrailStop } from "../world-model";
import {
  pointOn,
  trailLayout,
  type RoadBend,
  type TrailLayout,
} from "./trail-layout";
import { TRAIL_SLOPES } from "./trail-slopes";

/** Whether stop `i` has a scene of its own in the painting. */
export const isPainted = (
  stops: readonly Pick<TrailStop, "kind">[],
  i: number,
) => stops[i].kind === "stage" || i === 0;

/** How far past the last painted stop the first comic after it sits, and
 *  each after that from the one before, in heights. */
const PAST_KEEPER = 0.34;
const PAST_STEP = 0.24;

type Point = RoadBend[0];
const between = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** A stretch of road cut in two at `t`: the same road (de Casteljau). */
export function splitBend(
  [a, b, c, d]: RoadBend,
  t: number,
): [RoadBend, RoadBend] {
  const ab = between(a, b, t),
    bc = between(b, c, t),
    cd = between(c, d, t);
  const abc = between(ab, bc, t),
    bcd = between(bc, cd, t);
  const cut = between(abc, bcd, t);
  return [
    [a, ab, abc, cut],
    [cut, bcd, cd, d],
  ];
}

/** Where on a stretch the road is at world x (it always runs east). */
function timeAt(bend: RoadBend, x: number) {
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (pointOn(bend, mid)[0] < x) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** A stretch of road cut in two at world x. */
export const splitAt = (bend: RoadBend, x: number) =>
  splitBend(bend, timeAt(bend, x));

/** The layout of every stop of `chapter`'s trail: the painted ones' own, the
 *  rest between them. */
export function wayLayout(
  stops: readonly Pick<TrailStop, "kind">[],
  chapter?: string,
): TrailLayout {
  const painted = stops.map((_, i) => isPainted(stops, i));
  const road = trailLayout(
    painted.filter(Boolean).length,
    chapter === undefined ? undefined : TRAIL_SLOPES[chapter],
  );
  const bends: RoadBend[] = [];
  let rest = road.bends[0];
  let stretch = 0;
  stops.forEach((_, i) => {
    if (painted[i]) {
      // The rest of this stretch ends at the stop; the next one starts.
      bends.push(rest);
      rest = road.bends[++stretch];
      return;
    }
    const next = painted.indexOf(true, i);
    const last = painted.lastIndexOf(true, i);
    const from = road.bends[stretch][0][0],
      to = road.bends[stretch][3][0];
    const x =
      next < 0
        ? from + PAST_KEEPER + (i - last - 1) * PAST_STEP
        : from + ((to - from) * (i - last)) / (next - last);
    const [before, after] = splitAt(rest, x);
    bends.push(before);
    rest = after;
  });
  bends.push(rest);
  return {
    width: road.width,
    spots: bends.slice(0, -1).map((b) => b[3]),
    keeper: painted.lastIndexOf(true),
    bends,
  };
}
