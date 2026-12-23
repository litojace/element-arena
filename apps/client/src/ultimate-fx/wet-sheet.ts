import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import { fillQuad } from "../graphics-list/band-shape";
import { laneInView, onLane, type Lane } from "./lane";

/** The sheet's own strength where the water has just left it. */
const STRENGTH = 0.34;
/** Pieces it fades in: straight fades this short follow the curve closely. */
const PIECES = 3;

/** How wet floor is at `age` (0 just left, 1 dry). */
export const wetAt = (age: number) => Math.max(0, 1 - age) ** 1.4;
/**
 * Half the sheet's width at `age`: it drains to the middle, and leaves islands
 * of dry floor, as deep as `island` (0 to 1).
 */
export const wetHalf = (l: Lane, age: number, island: number) =>
  l.half * (1 - 0.1 * age - 0.05 * island);

/**
 * The thin sheet of water on the floor of a lane, from `from` to `to`. It is a
 * few long pieces that fade, as wide as it is everywhere, and its ragged sides:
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
  const g = fx.floorSolid;
  for (let i = 0; i < PIECES; i++) {
    const d0 = from + ((to - from) * i) / PIECES,
      d1 = from + ((to - from) * (i + 1)) / PIECES;
    if (!laneInView(fx.scene, l, d0, d1)) continue;
    const [far, near] = [d0, d1].map((d) => ({
      alpha: STRENGTH * wetAt(ageAt(d)),
      half: wetHalf(l, ageAt(d), 1),
    }));
    // The plain style first: Phaser's Canvas renderer knows no other.
    g.fillStyle(color, (far.alpha + near.alpha) / 2).fillGradientStyle(
      color,
      color,
      color,
      color,
      far.alpha,
      far.alpha,
      near.alpha,
      near.alpha,
    );
    acrossLane(g, l, d0, d1, [-far.half, far.half], [-near.half, near.half]);
  }
}

/** The sides of one step of it, from the sheet's edge out to `half`. */
export function wetSides(
  g: G,
  l: Lane,
  color: number,
  from: number,
  to: number,
  half: number,
  ageAt: (along: number) => number,
) {
  const inFar = wetHalf(l, ageAt(from), 1),
    inNear = wetHalf(l, ageAt(to), 1),
    outFar = Math.max(half, inFar),
    outNear = Math.max(half, inNear);
  if (outFar - inFar + outNear - inNear < 1) return;
  g.fillStyle(color, STRENGTH * wetAt(ageAt((from + to) / 2)));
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
