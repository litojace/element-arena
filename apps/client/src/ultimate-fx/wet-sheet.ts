import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import { fillQuad } from "../graphics-list/band-shape";
import { laneInView, onLane, type Lane } from "./lane";

/** The sheet's own strength where the water has just left it. */
const STRENGTH = 0.34;

/** How wet floor is at `age` (0 just left, 1 dry): it dries evenly. */
export const wetAt = (age: number) => Math.max(0, 1 - age);
/** Where the lane begins it comes in over this far: no floor is wet square. */
const COMES_IN = 70;
/** How strong the sheet is `along` the lane. */
const strengthAt = (along: number, ageAt: (along: number) => number) =>
  STRENGTH * wetAt(ageAt(along)) * Math.min(1, along / COMES_IN);
/**
 * Half the sheet's width at `age`: it drains to the middle, and leaves islands
 * of dry floor, as deep as `island` (0 to 1).
 */
export const wetHalf = (l: Lane, age: number, island: number) =>
  l.half * (1 - 0.1 * age - 0.05 * island);

/**
 * The thin sheet of water on the floor of a lane, from `from` to `to`. It is
 * one long piece that fades, as wide as it is everywhere, and its ragged sides:
 * a piece right across for each step of the sides would paint its two edges
 * and its diagonal, the lane's width each, over and over.
 */
export function wetSheet(
  fx: Fx,
  l: Lane,
  color: number,
  from: number,
  to: number,
  ageAt: (along: number) => number,
) {
  if (!laneInView(fx.scene, l, from, to)) return;
  if (from < COMES_IN && to > COMES_IN) {
    wetSheet(fx, l, color, from, COMES_IN, ageAt);
    wetSheet(fx, l, color, COMES_IN, to, ageAt);
    return;
  }
  const [far, near] = [from, to].map((d) => ({
    alpha: strengthAt(d, ageAt),
    half: wetHalf(l, ageAt(d), 1),
  }));
  // The plain style first: Phaser's Canvas renderer knows no other.
  fx.floorSolid
    .fillStyle(color, (far.alpha + near.alpha) / 2)
    .fillGradientStyle(
      color,
      color,
      color,
      color,
      far.alpha,
      far.alpha,
      near.alpha,
      near.alpha,
    );
  acrossLane(
    fx.floorSolid,
    l,
    from,
    to,
    [-far.half, far.half],
    [-near.half, near.half],
  );
}

/** The sides of one step of it, from its edge out to `far` and `near`. */
export function wetSides(
  g: G,
  l: Lane,
  color: number,
  from: number,
  to: number,
  [far, near]: readonly [number, number],
  ageAt: (along: number) => number,
) {
  const inFar = wetHalf(l, ageAt(from), 1),
    inNear = wetHalf(l, ageAt(to), 1),
    outFar = Math.max(far, inFar),
    outNear = Math.max(near, inNear);
  if (outFar - inFar + outNear - inNear < 1) return;
  g.fillStyle(color, strengthAt((from + to) / 2, ageAt));
  acrossLane(g, l, from, to, [inFar, outFar], [inNear, outNear]);
  acrossLane(g, l, from, to, [-outFar, -inFar], [-outNear, -inNear]);
}

/** A piece of the lane from `far` across it at `from` to `near` at `to`. */
function acrossLane(
  g: G,
  l: Lane,
  from: number,
  to: number,
  far: [number, number],
  near: [number, number],
) {
  const a = onLane(l, from, far[0]),
    b = onLane(l, to, near[0]),
    c = onLane(l, to, near[1]),
    d = onLane(l, from, far[1]);
  fillQuad(g, a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y);
}
