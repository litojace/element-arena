/**
 * How a stiff thing lies still by its own weight on a flat floor. Whichever way
 * of it is down, its weight's middle is so high over the floor; it rolls to
 * where that is lowest nearby, and stays.
 */
import { cross, dot, turned, unit, type Spot } from "./mesh";
import { placedOf } from "./raster";
import type { Thing } from "./thing";
import type { View } from "./view";

type Turn = (spot: Spot) => Spot;
const DEG = Math.PI / 180;
/** To its right, up and toward us, with a level camera. */
export const held = ({ turn = 0, roll = 0, tip = 0 }: View): Turn => {
  const [own, whole] = [turned({ y: roll, x: tip }), turned({ z: turn })];
  return (spot) => whole(own(spot));
};
/** The one `View` that turns a thing so. */
export function viewOf(way: Turn): View {
  const [x, y, z] = [way([1, 0, 0]), way([0, 1, 0]), way([0, 0, 1])];
  return {
    turn: Math.atan2(y[0], y[1]) / DEG,
    roll: Math.atan2(-x[2], z[2]) / DEG,
    tip: Math.asin(Math.max(-1, Math.min(1, y[2]))) / DEG,
  };
}

/** The middle of what its faces go round. */
function middleOf({ pieces }: Thing): Spot {
  const sum = [0, 0, 0];
  let whole = 0;
  for (const piece of pieces) {
    const { points } = placedOf(piece);
    for (const [a, b, c] of piece.mesh.faces) {
      const [p, q, r] = [points[a], points[b], points[c]],
        much = dot(p, cross(q, r));
      whole += much;
      for (const k of [0, 1, 2]) sum[k] += (much * (p[k] + q[k] + r[k])) / 4;
    }
  }
  if (Math.abs(whole) < 1e-6)
    throw new Error(`${pieces[0].name}…: it holds nothing: say its weight`);
  return sum.map((v) => v / whole) as unknown as Spot;
}
/** All its places in cm about its drawing's middle, and its weight's. */
export function bodyOf(thing: Thing) {
  const size = thing.unit,
    inCm = (p: Spot): Spot => [p[0] * size, p[1] * size, p[2] * size];
  if (!thing.weight && thing.pieces.some(({ keeps }) => keeps))
    throw new Error(
      `${thing.pieces[0].name}…: some of it is cut away: say its weight`,
    );
  return {
    points: thing.pieces
      .filter(({ gives, hides }) => !gives && !hides)
      .flatMap((piece) =>
        placedOf(piece)
          .points.filter((_, i) => piece.keeps?.(piece.mesh.points[i]) ?? true)
          .map(inCm),
      ),
    weight: inCm(thing.weight ?? middleOf(thing)),
  };
}

/** The first nudge, in degrees: what stands less firmly than that falls. */
const NUDGE = 3,
  WAYS = 24;
/** Which way of it is down when it has come to rest. */
function settled(points: readonly Spot[], weight: Spot, first: Spot): Spot {
  const high = (down: Spot) =>
    points.reduce((most, p) => Math.max(most, dot(p, down)), -Infinity) -
    dot(weight, down);
  let [down, now] = [first, high(first)];
  for (let step = NUDGE * DEG; step > 1e-4;) {
    const side = unit(
        cross(down, Math.abs(down[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]),
      ),
      other = cross(down, side);
    let best = down;
    for (let i = 0; i < WAYS; i++) {
      const a = (i / WAYS) * 2 * Math.PI,
        [c, s] = [Math.cos(a) * step, Math.sin(a) * step],
        there = unit([
          down[0] + side[0] * c + other[0] * s,
          down[1] + side[1] * c + other[1] * s,
          down[2] + side[2] * c + other[2] * s,
        ]),
        then = high(there);
      if (then < now - 1e-6) [best, now] = [there, then];
    }
    if (best === down) step /= 2;
    else down = best;
  }
  return down;
}
/** Turned the shortest way that brings `from` to straight down. */
function toDown(from: Spot): Turn {
  const axis = cross(from, [0, -1, 0]),
    [s, c] = [Math.hypot(...axis), -from[1]];
  if (s < 1e-9) return c > 0 ? (spot) => spot : turned({ x: 180 });
  const k = unit(axis);
  return (p) => {
    const [side, on] = [cross(k, p), dot(k, p) * (1 - c)];
    return [0, 1, 2].map(
      (i) => p[i] * c + side[i] * s + k[i] * on,
    ) as unknown as Spot;
  };
}

/** A stretch of floor in cm from under the drawing's middle: to the right, and
 *  toward us. */
export interface Stretch {
  x: number;
  z: number;
  wide: number;
  deep: number;
}
export interface Rest {
  /** To draw it with. */
  view: View;
  /** Its drawing's middle over the floor, in cm. */
  up: number;
  /** What of the floor it is over, and where it touches: there its shadow is
   *  darkest. */
  over: Stretch;
  touches: Stretch;
}
/** So near the floor is as good as on it, in cm. */
const TOUCHES = 0.5;
function stretch(places: readonly Spot[]): Stretch {
  const ends = ([0, 2] as const).map((k) => {
    const all = places.map((p) => p[k]);
    return [
      all.reduce((a, b) => Math.min(a, b)),
      all.reduce((a, b) => Math.max(a, b)),
    ];
  });
  const [[left, right], [far, near]] = ends;
  return {
    ...{ x: (left + right) / 2, z: (far + near) / 2 },
    ...{ wide: right - left, deep: near - far },
  };
}
export interface Laid {
  /** Turned so much about the upright then, its right side away from us. */
  heading?: number;
  /** The camera looks down on it by so many degrees. */
  above?: number;
}
/** Held so and let down until it touches. */
export function setDown(
  thing: Thing,
  view: View,
  { heading = 0, above = 0 }: Laid = {},
): Rest {
  return laid(bodyOf(thing).points, held(view), { heading, above });
}
/** Let go of when it was held so: how it then lies. */
export function restOf(
  thing: Thing,
  from: View,
  { heading = 0, above = 0 }: Laid = {},
): Rest {
  const { points, weight } = bodyOf(thing),
    way = held(from),
    // (The way that is down, told by the thing's own sides.)
    first: Spot = [-way([1, 0, 0])[1], -way([0, 1, 0])[1], -way([0, 0, 1])[1]],
    fall = toDown(way(settled(points, weight, first)));
  return laid(points, (p) => fall(way(p)), { heading, above });
}
function laid(
  points: readonly Spot[],
  way: Turn,
  { heading, above }: Required<Laid>,
): Rest {
  const about = turned({ y: heading }),
    [looks, there] = [turned({ x: above }), points.map((p) => about(way(p)))],
    low = there.reduce((least, p) => Math.min(least, p[1]), Infinity);
  return {
    view: viewOf((p) => looks(about(way(p)))),
    ...{ up: -low, over: stretch(there) },
    touches: stretch(there.filter((p) => p[1] < low + TOUCHES)),
  };
}
