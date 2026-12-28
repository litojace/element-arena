/**
 * The outline of an arm of two bones, as thick all along but plush: its
 * shoulder is full, its elbow a soft bend, its paw round. And of its
 * forearm alone, which has the very same edges: so the forearm may be laid over
 * a body again, and the two join where nobody sees it, at the elbow.
 */
import type { Point } from "../engine/arms";

const add = (a: Point, b: Point, k = 1): Point => ({
  x: a.x + b.x * k,
  y: a.y + b.y * k,
});
const toward = (a: Point, b: Point): Point => {
  const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / long, y: (b.y - a.y) / long };
};
const angle = (v: Point) => Math.atan2(v.y, v.x);

export interface Jointed {
  shoulder: Point;
  elbow: Point;
  paw: Point;
  half: number;
}
/** How soft the bend is: inside the elbow, and outside it, against half the
 *  arm's thickness. */
const HOLLOW = 9,
  ROUND = 1.9;
/** The upper arm's outer edge swells this much, against the same: a shoulder. */
const FULL = 0.34;
/** The forearm's own edge runs on so far behind the elbow. */
const RUNS_ON = 4;

/** And its outer edge so far up the upper arm, as a share of that. */
const PARTS = 0.6;

/** The two ways its edges lie from it: on the side it bends to, and the other. */
function sides({ shoulder, elbow, paw }: Jointed) {
  const upper = toward(shoulder, elbow),
    fore = toward(elbow, paw),
    turns = upper.x * fore.y - upper.y * fore.x >= 0 ? 1 : -1;
  const across = (d: Point, way: number): Point => ({
    x: -d.y * turns * way,
    y: d.x * turns * way,
  });
  return {
    ...{ upper, fore, turns },
    inner: { upper: across(upper, 1), fore: across(fore, 1) },
    outer: { upper: across(upper, -1), fore: across(fore, -1) },
  };
}
type Sides = ReturnType<typeof sides>;
/** Round the paw, from the inner edge to the outer one. */
const roundPaw = (path: Path2D, { paw, half }: Jointed, s: Sides) =>
  path.arc(
    paw.x,
    paw.y,
    half,
    angle(s.inner.fore),
    angle(s.outer.fore),
    s.turns > 0,
  );
/** Where its two edges on one side meet; past a sharp bend that is far off. */
function cornerOf(
  { elbow, half }: Jointed,
  { upper, fore }: Sides,
  side: Point,
) {
  const bend = upper.x * fore.x + upper.y * fore.y,
    back = half * Math.sqrt((1 - bend) / (1 + bend)),
    inner = side.x * fore.x + side.y * fore.y > 0;
  return add(add(elbow, upper, inner ? -back : back), side, half);
}
/** Back from the paw round the outside of the elbow, and up the shoulder. */
function outerEdge(path: Path2D, arm: Jointed, s: Sides, root: number) {
  const { shoulder, half } = arm,
    corner = cornerOf(arm, s, s.outer.upper),
    end = add(add(shoulder, s.upper, -root), s.outer.upper, half),
    middle = { x: (corner.x + end.x) / 2, y: (corner.y + end.y) / 2 },
    swell = add(middle, s.outer.upper, half * FULL);
  path.arcTo(corner.x, corner.y, swell.x, swell.y, half * ROUND);
  path.quadraticCurveTo(swell.x, swell.y, end.x, end.y);
}

/** All of it, from `root` behind the shoulder's joint (less than 0: past it):
 *  a line that is open there. The two edges may begin apart. */
export function wholeArm(arm: Jointed, inside: number, outside = inside) {
  const s = sides(arm),
    { shoulder, paw, half } = arm,
    path = new Path2D(),
    start = add(add(shoulder, s.upper, -inside), s.inner.upper, half),
    corner = cornerOf(arm, s, s.inner.upper),
    end = add(paw, s.inner.fore, half);
  path.moveTo(start.x, start.y);
  path.arcTo(corner.x, corner.y, end.x, end.y, HOLLOW);
  path.lineTo(end.x, end.y);
  roundPaw(path, arm, s);
  outerEdge(path, arm, s, outside);
  return path;
}
/** From the elbow on. */
export function forearm(arm: Jointed) {
  const s = sides(arm),
    { elbow, half } = arm,
    path = new Path2D(),
    start = add(add(elbow, s.fore, -RUNS_ON), s.inner.fore, half);
  path.moveTo(start.x, start.y);
  roundPaw(path, arm, s);
  outerEdge(path, arm, s, -Math.hypot(elbow.x, elbow.y) * PARTS);
  return path;
}
/** Where each edge of an open shoulder thins to nothing on its way up. */
export function thinEnds(
  arm: Jointed,
  { inside, outside }: { inside: number; outside: number },
  long: number,
  wide: number,
) {
  const s = sides(arm),
    path = new Path2D();
  for (const [from, side] of [
    [inside, s.inner.upper],
    [outside, s.outer.upper],
  ] as const) {
    const foot = add(add(arm.shoulder, s.upper, -from), side, arm.half),
      tip = add(add(foot, s.upper, -long), side, -long * 0.16);
    path.moveTo(foot.x + (side.x * wide) / 2, foot.y + (side.y * wide) / 2);
    path.lineTo(tip.x, tip.y);
    path.lineTo(foot.x - (side.x * wide) / 2, foot.y - (side.y * wide) / 2);
    path.closePath();
  }
  return path;
}
