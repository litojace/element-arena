// The cloud on a twin's crown. Fizz's is whipped up and curls back over
// itself; Crackle's is a wave about to break over its brow. In a storm they
// stand on end.
import type { Ctx } from "../kit/brush";
import { lerp, smooth, type Paint } from "../kit/color";
import {
  curveOf,
  paintTubes,
  type Ball,
  type Tube,
  type TubeSkin,
} from "../kit/tube";
import { vec } from "../kit/view";
import { glass } from "./glass";
import type { Glass } from "./palette";
import { TWIN_VIEWS, type Pre } from "./shape";

export const KNOT_BOX: [number, number, number, number] = [-40, -50, 40, 18];
export type Tuft = "soft" | "wild";
export const TUFTS: Tuft[] = ["soft", "wild"];

type Knot = [x: number, y: number, z: number, r: number];
const balls = (at: Knot[]): Ball[] =>
  at.map(([x, y, z, r]) => ({ at: vec(x, y, z), r }));

interface Coil {
  /** Where round it starts, and how many times round it goes. */
  from: number;
  turns: number;
  /** How far out, how high and how thick it is, at its start and its end. */
  out: [number, number];
  up: [number, number];
  thick: [number, number];
}
const STEPS = 48;
/** How many puffs a coil has, and how much each swells. */
const PUFFS = 5.5,
  SWELL = 0.2;
/** Whipped round and round, as from a piping bag. */
const coil = ({ from, turns, out, up, thick }: Coil): Knot[] =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS,
      a = from + turns * t * Math.PI * 2,
      r = lerp(out[0], out[1], t);
    return [
      Math.sin(a) * r,
      lerp(up[0], up[1], t),
      Math.cos(a) * r,
      lerp(thick[0], thick[1], t) *
        (1 + SWELL * Math.sin(turns * t * PUFFS * Math.PI * 2)),
    ];
  });
/** A curl drawn flat, [across, up, thick], stood up facing this way round. */
const curl = (
  way: number,
  middle: [x: number, z: number],
  at: [number, number, number][],
): Knot[] =>
  at.map(([u, y, r]) => [
    middle[0] + Math.cos(way) * u,
    y,
    middle[1] - Math.sin(way) * u,
    r,
  ]);

const LOCKS: Record<Pre, Record<Tuft, Knot[][]>> = {
  fz: {
    soft: [
      coil({
        from: 2.2,
        turns: 1.5,
        out: [15, 9],
        up: [2, 12],
        thick: [6.5, 8],
      }),
      // the top, folding over itself
      curl(
        0.5,
        [0, 0],
        [
          [-9, 12, 7],
          [-3, 17, 8.4],
          [7, 20, 8.4],
          [12, 26, 6.8],
          [6, 31, 5.4],
          [-1, 28, 4.2],
          [1, 24, 3],
        ],
      ),
      curl(
        0.5,
        [0, 2],
        [
          [-13, 6, 6.5],
          [-19, 10, 5.6],
          [-19, 16, 4.4],
          [-14, 17, 3.2],
          [-13, 13.5, 2.2],
        ],
      ),
    ],
    wild: [
      coil({
        from: 2.2,
        turns: 1.2,
        out: [14, 10],
        up: [2, 8],
        thick: [6.5, 7],
      }),
      curl(
        0.3,
        [0, 0],
        [
          [0, 6, 8],
          [2, 16, 7.6],
          [-1, 26, 5.4],
          [2, 33, 2.8],
          [5, 37, 0.7],
        ],
      ),
      ...[1, -1].map((side) =>
        curl(
          0.3,
          [0, 0],
          [
            [side * 4, 5, 7.5],
            [side * 12, 11, 6.6],
            [side * 17, 20, 4.4],
            [side * 23, 26, 2.2],
            [side * 28, 28, 0.6],
          ],
        ),
      ),
    ],
  },
  ck: {
    soft: [
      coil({
        from: -2.4,
        turns: -1.3,
        out: [14, 9],
        up: [1, 9],
        thick: [6.4, 7.6],
      }),
      // a wave of cloud, about to break
      curl(
        -0.45,
        [1, 0],
        [
          [9, 9, 8.5],
          [8, 17, 9.8],
          [0, 24, 10],
          [-10, 26, 8.4],
          [-17, 21, 6.4],
          [-15, 14.5, 4.6],
          [-9.5, 14.5, 3.2],
          [-9, 18, 2],
        ],
      ),
      // the swell behind it, curling the other way
      curl(
        -0.45,
        [0, 4],
        [
          [11, 5, 7.4],
          [19, 8, 6.6],
          [21, 15, 5],
          [16, 18.5, 3.6],
          [13.5, 15, 2.2],
        ],
      ),
      curl(
        -0.45,
        [0, -3],
        [
          [-6, 4, 7],
          [-14, 6, 6],
          [-17.5, 10, 4.4],
        ],
      ),
    ],
    wild: [
      coil({
        from: -2.4,
        turns: -1.1,
        out: [14, 9],
        up: [1, 7],
        thick: [6.4, 7],
      }),
      curl(
        -0.3,
        [0, 0],
        [
          [3, 6, 8],
          [2, 17, 7.6],
          [-4, 27, 5.2],
          [-3, 34, 2.4],
          [-8, 38, 0.6],
        ],
      ),
      curl(
        -0.3,
        [0, 1],
        [
          [-4, 5, 7],
          [-13, 12, 5.8],
          [-15, 21, 3.6],
          [-23, 27, 0.6],
        ],
      ),
      curl(
        -0.3,
        [0, -1],
        [
          [5, 5, 7],
          [14, 10, 5.8],
          [18, 18, 3.4],
          [25, 21, 0.6],
        ],
      ),
    ],
  },
};

/** The groove between two strands, 0..1. */
export const strandAt = (around: number, s: number) =>
  smooth(0.6, 0.98, Math.sin(around * 4 + s * 5) * 0.5 + 0.5);

/** What a cloud is made of, at a point of one of its locks. */
type Stuff = (at: TubeSkin) => Paint;
export const jelly =
  (g: Glass): Stuff =>
  ({ s, around, p, seen, light }) =>
    glass(
      {
        seen,
        light,
        p,
        pool: smooth(0.5, 1, s) * 0.35,
        // The strands it was whipped in run along it.
        fold: strandAt(around, s) * 0.6,
      },
      { ...g, solid: 0.95 },
    );
export function paintKnot(
  ctx: Ctx,
  pre: Pre,
  view: number,
  tuft: Tuft,
  material: Stuff,
) {
  const tubes: Tube[] = LOCKS[pre][tuft].map((lock) => ({
    balls: curveOf(balls(lock), 90),
    material,
  }));
  paintTubes(ctx, tubes, TWIN_VIEWS[view]);
}
