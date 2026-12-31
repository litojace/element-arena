import { flat, group, line, type Pt } from "../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../fabric";
import { fold } from "../folds";
import type { Kit } from "../types";
import { widened, widenedRun } from "../widened";

/**
 * The bows a yukata's soft half-width obi is really tied in, seen from behind,
 * their middle at (0, 0). None has the broad stiff wings of the formal bow
 * (wa-no-kokoro/obi.ts): these are light, everyday knots.
 */
export interface Knotted {
  cloth: Fabric;
  /** What shows inside its loops and along its ends. */
  lining: string;
  /** 1 as from behind; less in profile. */
  wide: number;
}
export type Knot = (k: Kit, made: Knotted) => string;

/** One piece of the sash: its outline, the folds in it and its lit edge. */
interface Piece {
  shape: string;
  span: readonly [number, number, number, number];
  folds?: readonly (readonly [run: readonly Pt[], width: number])[];
  inside?: string;
  edge?: string;
}
const piece = (
  k: Kit,
  name: string,
  { shape, span, folds = [], inside, edge }: Piece,
  { cloth, lining }: Knotted,
  by: number,
) => {
  const [x1, y1, x2, y2] = span;
  return k.form(
    widened(shape, by),
    // The light comes from the left on either side of the knot.
    clothFill(k, name, cloth, by > 0 ? [x1, y1, x2, y2] : [-x2, y1, -x1, y2]),
    (inside ? flat(widened(inside, by), cloth.deep, 0.75) : "") +
      folds
        .map(([run, width], i) =>
          fold(
            k,
            `${name}f${i}`,
            widenedRun(run, by),
            width * Math.sign(by),
            cloth,
            { depth: 0.6, crease: 1.1 },
          ),
        )
        .join("") +
      (edge ? line(widened(edge, by), lining, 1.7) : ""),
  );
};
/** The turn of the sash that holds it all. */
const turned = (k: Kit, { cloth, wide }: Knotted, tall = 7.4) =>
  k.form(
    widened(
      `M-5.4 ${-tall}Q0 ${-tall - 2} 5.4 ${-tall}Q6.8 0 5.4 ${tall}Q0 ${tall + 2} -5.4 ${tall}Q-6.8 0 -5.4 ${-tall}Z`,
      Math.max(0.62, wide),
    ),
    clothFill(k, "knot", cloth, [-6, -7, 6, 7]),
    line(
      `M-1.8 ${-tall}Q0 0 -1.6 ${tall}M2.4 ${-tall}Q3.2 0 2.4 ${tall}`,
      cloth.deep,
      1,
      0.7,
    ),
  );
const pair = (k: Kit, name: string, made: Piece, knot: Knotted) =>
  piece(k, `${name}r`, made, knot, knot.wide) +
  piece(k, `${name}l`, made, knot, -knot.wide);

const LOOP: Piece = {
    shape: "M1 -5Q12 -15 23 -11.6Q30.6 -8 29 1.4Q27 9.6 17 9Q8 8 1 4.6Z",
    span: [2, -12, 26, 9],
    inside: "M23 -8.4Q28 -5.4 26.4 0.8Q25 6.4 19.6 6.4Q24.6 -0.6 23 -8.4Z",
    folds: [
      [
        [
          [3, -1.6],
          [11, -5.4],
          [20, -6.4],
        ],
        4,
      ],
      [
        [
          [3, 1.6],
          [11, 2.6],
          [18, 5.4],
        ],
        3,
      ],
    ],
  },
  TAIL: Piece = {
    shape: "M-1 2Q4 10 5.4 25L17.6 21.4Q14 9.4 6.4 1Z",
    span: [0, 4, 15, 22],
    folds: [
      [
        [
          [3, 5],
          [8.4, 13],
          [10.6, 23],
        ],
        3,
      ],
    ],
    edge: "M5.4 23.4L17 20",
  };
/** Chō-chō, the butterfly: two round loops and two ends that hang. */
export const butterfly: Knot = (k, made) =>
  pair(k, "tail", TAIL, made) + pair(k, "loop", LOOP, made) + turned(k, made);

/** Tateya, the standing arrow: one flat bow that flares to its ends, set aslant. */
const ARROW: Piece = {
  shape:
    "M0 -4.4Q12 -7.4 22 -13Q27.4 -4 26.4 5.6Q25.6 10.4 23.4 13.4Q12 7 0 4.4Z",
  span: [2, -10, 25, 11],
  inside: "M21.6 -9.6Q24.8 -2.6 24 4.6Q23.4 8 22 10.4Q18.4 0 21.6 -9.6Z",
  folds: [
    [
      [
        [2, -1],
        [10, -3],
        [18, -6],
      ],
      3.4,
    ],
    [
      [
        [2, 1.6],
        [10, 3],
        [18, 6],
      ],
      3,
    ],
  ],
};
export const arrow: Knot = (k, made) =>
  group(pair(k, "arrow", ARROW, made), "rotate(-26)") + turned(k, made, 8);

/** Heko: a soft crinkled sash, puffed out in two gathered rounds over a frill. */
const PUFF: Piece = {
    shape:
      "M0 -4Q5 -13.4 13 -14.6Q18 -16 21.4 -11.4Q27.4 -9.4 26 -3Q28 3.4 21.6 6.4Q16 10.8 9.6 8.4Q4 8 0 4Z",
    span: [2, -13, 23, 8],
    folds: [
      [
        [
          [2, -2.4],
          [9, -8],
          [15.6, -12],
        ],
        3,
      ],
      [
        [
          [3, 0],
          [12, -2.6],
          [21, -5],
        ],
        3,
      ],
      [
        [
          [2, 2],
          [10, 3.4],
          [18, 5],
        ],
        3,
      ],
    ],
  },
  FRILL: Piece = {
    shape:
      "M0 3Q9 6 16.4 14Q15.6 17.4 12.6 17Q11.4 20.6 8 19Q5.4 22 2.6 19.6Q0.4 14 0 3Z",
    span: [0, 4, 14, 18],
    folds: [
      [
        [
          [1.6, 5],
          [6, 11],
          [8, 17],
        ],
        3,
      ],
    ],
    edge: "M16 13.4Q14.8 16 12 15.6Q10.8 19 7.8 17.4Q5.4 20.2 2.8 18",
  };
export const puffs: Knot = (k, made) =>
  pair(k, "frill", FRILL, made) +
  pair(k, "puff", PUFF, made) +
  turned(k, made, 5.6);

/** Karuta-like long ends: a small bow whose two flat ends fall to the knees. */
const SMALL: Piece = {
    shape: "M1 -4Q9 -12 18 -9.6Q23.4 -7 22 0.6Q20 7 12 6.4Q6 6 1 3.6Z",
    span: [2, -10, 20, 7],
    inside: "M17.6 -7Q21 -4.6 19.8 0.4Q18.6 4 15 4Q18.8 -1 17.6 -7Z",
    folds: [
      [
        [
          [2, -0.6],
          [9, -3],
          [15, -4],
        ],
        3,
      ],
    ],
  },
  LONG: Piece = {
    shape: "M-0.6 2Q2.2 12 1.8 27L12.6 25.4Q13.4 12 7.4 1Z",
    span: [0, 6, 13, 26],
    folds: [
      [
        [
          [2.6, 5],
          [7, 16],
          [8, 25],
        ],
        3.4,
      ],
    ],
    edge: "M1.8 25.4L12.6 23.8",
  };
export const longEnds: Knot = (k, made) =>
  pair(k, "long", LONG, made) +
  pair(k, "small", SMALL, made) +
  turned(k, made, 6.4);
