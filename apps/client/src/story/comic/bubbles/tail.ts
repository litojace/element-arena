/**
 * A bubble's tail: slim and curved, from the rim toward its speaker's
 * mouth, stopping just short of them. It is as short as the bubble's place
 * allows, and long enough to always end beside its speaker. A voice from
 * outside the panel has its tail out over the panel's edge.
 */
import type { FaceSpot } from "../cast/guest";
import type { PanelEdge } from "../comic-types";
import { rimAt, spanAt, type Oval, type Point } from "./oval";
import { BEND_HALF, type TailCurve } from "./outline";
import type { Figure, PanelMap } from "./panel-map";

/** Px at 12 px letters: clear room between the tip and the speaker, */
const GAP = 5;
/** the shortest tail, */
const SHORTEST = 8;
/** and how far from its speaker one may stop before it grows longer. */
const NEAR = 10;
/** Of two who speak in one breath each has a tail this long at most: it
 *  points their way, whoever stands between. */
const SHARED = 26;
/** How far past the panel's edge one from outside goes. */
const PAST_EDGE = 8;

/** Where a bubble's tail goes: a figure, or out over an edge. */
export type TailGoal = { figure: Figure } | { edge: PanelEdge };

export interface Tail extends TailCurve {
  /** Clear px between the bubble and its speaker on the tail's way. */
  clear: number;
}

const goesOut = (body: Oval, edge: PanelEdge, { width, height }: PanelMap) => {
  // A little aside, so it bends rather than spikes.
  const aside = body.a * 0.45 * (body.x < width / 2 ? 1 : -1);
  if (edge === "top") return { x: body.x + aside, y: -PAST_EDGE };
  if (edge === "bottom") return { x: body.x + aside, y: height + PAST_EDGE };
  const y = body.y + body.b * 0.5;
  return { x: edge === "left" ? -PAST_EDGE : width + PAST_EDGE, y };
};

/** Where on the rim a tail to `goal` starts. */
function rootOf(body: Oval, goal: Point): Point {
  const over = goal.x - body.x;
  const under = goal.y - (body.y + body.b);
  // Beside it more than under it: from its side, straight to them. (From its
  // foot it would hook back up.)
  const beside = (Math.abs(over) - body.a * 0.6) * 0.7;
  if (goal.y <= body.y + body.b * 0.6 || under < beside)
    return rimAt(body, Math.atan2(goal.y - body.y, over));
  // From its foot, a little nearer its middle than the speaker is, and off
  // the very middle: a curve swinging over to them, never a spike.
  const aside = Math.max(-0.6, Math.min(0.6, (over * 0.8) / body.a));
  const share = aside + (Math.abs(over) < body.a * 0.15 ? -0.14 : 0);
  return {
    x: body.x + share * body.a,
    y: body.y + body.b * spanAt(share, 1),
  };
}

/** How far from `root` along `way`, `far` px at most, the figure begins, for
 *  a tail `half` px wide to each side: one that brushes past a cheek is on it. */
function clearWay(
  root: Point,
  way: Point,
  far: number,
  half: number,
  { covers, coversIn }: Figure,
) {
  // (Nothing to meet before its box: thousands of tails are tried.)
  const air = Math.max(0, Math.floor((toBox(root, coversIn) - half) / 2));
  for (let d = air * 2; d < far; d += 2)
    for (const side of [0, -half, half])
      if (
        covers({
          x: root.x + way.x * d - way.y * side,
          y: root.y + way.y * d + way.x * side,
        })
      )
        return d;
  return far;
}

/** Everyone with a face but one. */
export const othersThan = (own: Figure | undefined, map: PanelMap) =>
  map.figures.filter((f) => f !== own && !f.faceless);

/** At how many of a few points along it a tail is on someone else. */
export function crossings(tail: Tail, goal: TailGoal, map: PanelMap) {
  const others = othersThan("figure" in goal ? goal.figure : undefined, map);
  if (!others.length) return 0;
  return alongTail(tail, 4).filter((p) => others.some((f) => f.covers(p)))
    .length;
}

/** Everyone a tail to `goal` must keep off. */
export const rivalsOf = (goal: TailGoal, map: PanelMap) =>
  othersThan("figure" in goal ? goal.figure : undefined, map);

/** A tail's edge this near somebody else's head, px at 12 px letters, reads
 *  as on them (up to 3 of it is the squares a head is known by). */
const ON_THEM = 5;
/** Points looked at along a tail: a long one mustn't step over an antenna. */
const LOOKS = 16;

/** How much of a tail is on somebody else's head: for each point along it, 1
 *  on the head itself and less the further off. */
export function brushes(
  tail: TailCurve,
  goal: TailGoal,
  map: PanelMap,
  unit: number,
) {
  const rivals = rivalsOf(goal, map);
  if (!rivals.length) return 0;
  const room = ON_THEM * unit;
  let on = 0;
  for (const p of alongTail(tail, LOOKS)) {
    const near = p.half + room;
    for (const figure of rivals)
      // (Its box first: thousands of tails are tried.)
      if (toBox(p, figure.rimBox) < near)
        on += Math.min(1, Math.max(0, near - toRim(p, figure)) / room);
  }
  return on;
}

/** The look of a voice's tail, and whether two share the bubble. */
interface TailLook {
  half: number;
  longest: number;
  shared: boolean;
}

/** How far out of the rim a tail goes before it turns, of its length: */
const SWING = 0.54;
/** and one that would swing into someone standing under its bubble. */
const TAUT = 0.16;

/** A bubble's tail to its speaker: to the mouth, or, with someone else in
 *  the way there, higher on the head or nearly straight. */
export function tailTo(
  body: Oval,
  goal: TailGoal,
  look: TailLook,
  unit: number,
  map: PanelMap,
): Tail {
  if ("edge" in goal)
    return tailAt(body, goal, goesOut(body, goal.edge, map), look, unit);
  const tail = tailAt(body, goal, goal.figure.mouth, look, unit);
  const inTheWay = (t: Tail) =>
    crossings(t, goal, map) + brushes(t, goal, map, unit);
  let [best, least] = [tail, inTheWay(tail)];
  const { mouth, brow } = goal.figure;
  for (const [to, swing] of [
    [brow, SWING],
    [mouth, TAUT],
    [brow, TAUT],
  ] as const) {
    if (!least) break;
    const other = tailAt(body, goal, to, look, unit, swing);
    const count = inTheWay(other);
    if (count < least) [best, least] = [other, count];
  }
  return best;
}

function tailAt(
  body: Oval,
  to: TailGoal,
  goal: Point,
  { half, longest, shared }: TailLook,
  unit: number,
  swing = SWING,
): Tail {
  const root = rootOf(body, goal);
  const far = Math.hypot(goal.x - root.x, goal.y - root.y) || 1;
  const way = { x: (goal.x - root.x) / far, y: (goal.y - root.y) / far };
  let length = far;
  let clear = far;
  if ("figure" in to) {
    clear = clearWay(root, way, far, half * unit, to.figure);
    const room = clear - GAP * unit;
    length = Math.max(
      SHORTEST * unit,
      shared
        ? Math.min(room, SHARED * unit)
        : Math.min(room, Math.max(longest * unit, room - NEAR * unit)),
    );
  }
  const tip = { x: root.x + way.x * length, y: root.y + way.y * length };
  // It leaves the rim straight out and turns toward the speaker.
  const out = Math.atan2(
    (root.y - body.y) / body.b ** 2,
    (root.x - body.x) / body.a ** 2,
  );
  const straight = 0.05 * length,
    leaving = swing * length;
  const bend = {
    x: root.x + way.x * straight + Math.cos(out) * leaving,
    y: root.y + way.y * straight + Math.sin(out) * leaving,
  };
  const slim = length < 11 * unit ? 0.9 : 1;
  return { root, bend, tip, half: half * unit * slim, clear };
}

/** How far a point is from a figure's head, px (0: on it), */
export const toHead = (p: Point, { head }: Figure) => toNearest(p, head);
/** and from its thinnest part up there: an antenna, an ear's tip. */
export const toRim = (p: Point, { rim }: Figure) => toNearest(p, rim);
function toNearest(p: Point, points: readonly Point[]) {
  let least = Infinity;
  for (const h of points)
    least = Math.min(least, (h.x - p.x) ** 2 + (h.y - p.y) ** 2);
  return Math.sqrt(least);
}

/** How far a point is from a box, px (0: in it). With the box a head is in,
 *  nearly as good as toHead, and quick enough for every place tried. */
export function toBox(p: Point, box: FaceSpot) {
  return Math.hypot(
    Math.max(0, box.left - p.x, p.x - box.right),
    Math.max(0, box.top - p.y, p.y - box.bottom),
  );
}

/** Whether two tails run across each other. */
export function tailsCross(one: TailCurve, other: TailCurve) {
  const ways = [one, other].map((tail) => [tail.root, ...alongTail(tail)]);
  const side = (a: Point, b: Point, p: Point) =>
    Math.sign((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x));
  return ways[0].some((b, i) => {
    const a = ways[0][i - 1];
    return (
      a !== undefined &&
      ways[1].some((d, j) => {
        const c = ways[1][j - 1];
        return (
          c !== undefined &&
          side(a, b, c) !== side(a, b, d) &&
          side(c, d, a) !== side(c, d, b)
        );
      })
    );
  });
}

/** Points along a tail's middle, from its root to its tip, and how far its
 *  edges are to each side there (as outline.ts, tailPath, draws them). */
export function alongTail(
  { root, bend, tip, half }: TailCurve,
  count = 8,
): (Point & { half: number })[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / count,
      u = 1 - t;
    return {
      x: u * u * root.x + 2 * u * t * bend.x + t * t * tip.x,
      y: u * u * root.y + 2 * u * t * bend.y + t * t * tip.y,
      half: (u * u + 2 * u * t * BEND_HALF) * half,
    };
  });
}
