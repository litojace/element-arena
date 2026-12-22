// The cloud on a twin's crown. Fizz's is whipped up and curls back over
// itself; Crackle's is a wave about to break over its brow. In a storm they
// stand on end.
import type { Ctx } from "../kit/brush";
import { smooth } from "../kit/color";
import { curveOf, paintTubes, type Ball, type Tube } from "../kit/tube";
import { vec } from "../kit/view";
import { glass } from "./glass";
import { COLORS, type Mood } from "./palette";
import { TWIN_VIEWS, type Pre } from "./shape";

export const KNOT_BOX: [number, number, number, number] = [-36, -50, 36, 16];
export type Tuft = "soft" | "wild";
export const TUFTS: Tuft[] = ["soft", "wild"];

type Knot = [x: number, y: number, z: number, r: number][];
const balls = (at: Knot): Ball[] =>
  at.map(([x, y, z, r]) => ({ at: vec(x, y, z), r }));
/** A puff each side, one the other's mirror. */
const both = (at: Knot): Knot[] => [
  at,
  at.map(([x, y, z, r]) => [-x, y, z, r]),
];
const LOCKS: Record<Pre, Record<Tuft, Knot[]>> = {
  fz: {
    soft: [
      // the big curl, up from the front and back over itself
      [
        [0, 0, 5, 8],
        [0, 9, 11, 9],
        [0, 20, 9, 9.5],
        [0, 27, -1, 9],
        [0, 23, -11, 7],
        [0, 15, -11, 5],
        [0, 13.5, -5.5, 3.4],
      ],
      ...both([
        [3, 0, -2, 8],
        [11, 2, 1, 8],
        [15, 8, 2, 6.5],
        [11.5, 12, 3, 4.6],
        [8.5, 9, 6, 3],
      ]),
      [
        [0, 0, -4, 9],
        [0, 3, -13, 7.5],
        [0, 9, -16, 5],
        [0, 11, -12, 3],
      ],
    ],
    wild: [
      [
        [0, 0, 4, 8],
        [0, 11, 8, 8.5],
        [0, 24, 5, 7.5],
        [0, 35, -3, 5],
        [0, 41, -11, 2.6],
        [0, 43, -17, 0.8],
      ],
      ...both([
        [3, 0, -1, 8],
        [11, 5, 1, 7.4],
        [18, 14, 0, 5],
        [22, 23, -3, 2.6],
        [24, 29, -5, 0.8],
      ]),
      [
        [0, 0, -5, 8.5],
        [0, 8, -14, 6.6],
        [0, 17, -20, 3.8],
        [0, 24, -25, 0.9],
      ],
    ],
  },
  ck: {
    soft: [
      // the wave: up its back, over the top and down to a point in front
      [
        [0, 0, -6, 8.5],
        [0, 11, -10, 9],
        [0, 22, -5, 8.8],
        [0, 27, 5, 7.4],
        [0, 23, 14, 5.2],
        [0, 16, 16, 3.2],
        [0, 13.5, 11.5, 1.6],
      ],
      ...both([
        [2, 0, 0, 8],
        [9, 3, -3, 7.4],
        [14, 9, -5, 5.4],
        [14.5, 15, -3, 3.4],
        [11.5, 17, 1, 1.4],
      ]),
      [
        [0, 1, 4, 7.5],
        [0, 6, 11, 5.4],
        [0, 10, 14, 3],
      ],
    ],
    wild: [
      [
        [0, 0, -6, 8.5],
        [0, 13, -9, 8.4],
        [0, 26, -4, 7],
        [0, 36, 5, 4.4],
        [0, 41, 14, 1],
      ],
      ...both([
        [2, 0, 0, 8],
        [10, 7, -4, 6.8],
        [17, 17, -8, 4.2],
        [21, 27, -11, 0.9],
      ]),
      [
        [0, 1, 5, 7.5],
        [0, 11, 14, 5],
        [0, 20, 20, 0.9],
      ],
    ],
  },
};

export function paintKnot(
  ctx: Ctx,
  pre: Pre,
  view: number,
  tuft: Tuft,
  mood: Mood,
) {
  const g = COLORS[pre].glass[mood],
    tubes: Tube[] = LOCKS[pre][tuft].map((lock) => ({
      balls: curveOf(balls(lock), 60),
      material: ({ s, around, p, seen, light }) =>
        glass(
          {
            seen,
            light,
            p,
            pool: smooth(0.5, 1, s) * 0.35,
            // The strands of a brushed cloud.
            fold:
              smooth(0.55, 0.95, Math.sin(around * 4 + s * 7) * 0.5 + 0.5) *
              0.4,
          },
          { ...g, solid: 0.95 },
        ),
    }));
  paintTubes(ctx, tubes, TWIN_VIEWS[view]);
}
