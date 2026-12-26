import {
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { waves } from "../patterns";
import { FOAM, INK, SEA } from "./cloth";

/**
 * A tenugui, the plain cotton towel, wrapped over the head the way a stall
 * keeper does: drawn back over the crown, its long edge rolled round the brow
 * and its two ends knotted in front.
 */
interface Wrapped {
  crown: string;
  /** The rolled edge, from one side to the other. */
  roll: readonly Pt[];
  on: Drape;
  creases: readonly (readonly Pt[])[];
  knot?: readonly [x: number, y: number, turn: number, wide: number];
}
const WRAPPED: Record<RedesignView, Wrapped> = {
  down: {
    crown:
      "M57 84Q55 68 67 58.6Q80 49.6 100 49.6Q120 49.6 133 58.6Q145 68 143 84Q122 68 100 68Q78 68 57 84Z",
    roll: [
      [55.4, 84],
      [70, 72.4],
      [86, 67.4],
      [100, 66.4],
      [114, 67.4],
      [130, 72.4],
      [144.6, 84],
    ],
    on: drape([
      [46, 70, 130, -3],
      [58, 60, 140, -8],
      [84, 54, 146, -16],
    ]),
    creases: [
      [
        [76, 54],
        [84, 60],
        [92, 66],
      ],
      [
        [118, 53],
        [108, 60],
        [101, 66],
      ],
    ],
    knot: [96, 65, -4, 1],
  },
  left: {
    crown:
      "M59.6 75Q61 66 69 59Q82 49.6 101 49.6Q122 50.6 133.6 66Q142 78 139.6 96Q126 84 104 74Q80 66 59.6 75Z",
    roll: [
      [58.4, 75.6],
      [70, 70.6],
      [84, 69.4],
      [104, 73.4],
      [124, 82.6],
      [141, 96],
    ],
    on: drape([
      [46, 70, 130, 0],
      [62, 60, 138, 2],
      [90, 56, 146, 6],
    ]),
    creases: [
      [
        [84, 53],
        [76, 61],
        [70, 69],
      ],
      [
        [112, 53],
        [94, 60],
        [78, 68],
      ],
    ],
    knot: [68, 69, -14, 0.84],
  },
  up: {
    crown:
      "M57 84Q55 68 67 58.6Q80 49.6 100 49.6Q120 49.6 133 58.6Q145 68 143 84Q124 97 100 98Q76 97 57 84Z",
    roll: [
      [55.4, 83],
      [70, 91.4],
      [86, 95.4],
      [100, 96.4],
      [114, 95.4],
      [130, 91.4],
      [144.6, 83],
    ],
    on: drape([
      [46, 70, 130, 2],
      [58, 60, 140, 8],
      [84, 54, 146, 14],
    ]),
    creases: [
      [
        [84, 94],
        [92, 82],
        [98, 66],
      ],
      [
        [116, 94],
        [108, 82],
        [102, 66],
      ],
    ],
  },
};
/** One end of the towel standing up from the knot: pale, for it shows its back. */
const END = "M0 0Q-4 -7 -12 -13Q-17.4 -13.6 -19 -8.6Q-13 -2 -3 3Z";
const knot = (
  k: Kit,
  [x, y, turn, wide]: readonly [number, number, number, number],
) =>
  group(
    ([1, -1] as const)
      .map((way) =>
        group(
          path(END, SEA.light, ` stroke="${INK}" stroke-width="1.9"`) +
            line("M-3 -1Q-8 -6 -14.6 -9", SEA.base, 1.4) +
            line("M-12.6 -12.4Q-16.4 -12 -17.6 -8.4", SEA.base, 1.6),
          `scale(${way} 1) rotate(${way > 0 ? 8 : 0})`,
        ),
      )
      .join("") +
      path(
        "M-6 -4.6Q0 -7 6 -4.6Q7.4 0 6 4.6Q0 7 -6 4.6Q-7.4 0 -6 -4.6Z",
        clothFill(k, "knot", SEA, [-6, -6, 6, 6]),
        ` stroke="${INK}" stroke-width="1.9"`,
      ) +
      line("M-2 -4.6Q0.4 0 -2 4.6M2.6 -4.6Q4 0 2.6 4.6", SEA.deep, 1.2, 0.8),
    `translate(${x} ${y}) rotate(${turn}) scale(${wide} 1)`,
  );
export const headCloth = (dir: RedesignView) => (k: Kit) => {
  const { crown, roll, on, creases, knot: tied } = WRAPPED[dir];
  const edge = smooth(roll, false);
  return (
    k.form(
      crown,
      clothFill(k, "towel", SEA, [64, 54, 138, 80]),
      waves(
        on,
        { from: 44, rows: 12, tall: 8, count: 7 },
        { ground: SEA.base, foam: FOAM },
      ) +
        creases
          .map((run, i) =>
            fold(k, `t${i}`, run, i % 2 ? -5 : 5, SEA, { depth: 0.65 }),
          )
          .join(""),
    ) +
    k.cut(line(edge, INK, 10.4), headPast(dir, 3.8)) +
    k.cut(
      line(edge, SEA.base, 6.6) +
        line(edge, SEA.deep, 1.4, 0.5).replace(
          "<path",
          '<path transform="translate(0 2.6)"',
        ) +
        line(edge, SEA.light, 2, 0.8),
      headPast(dir, 2.1),
    ) +
    (tied ? knot(k, tied) : "")
  );
};
