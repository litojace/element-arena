import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { plumBlossom } from "../props/plum";
import { BLOOM, SCARF, WHITE_BLOOM } from "./cloth";

/** A flowered cotton scarf over the hair, its corners tied behind. */
interface Kerchief {
  cloth: string;
  edge: readonly Pt[];
  folds: readonly (readonly [readonly Pt[], number])[];
  flowers: readonly (readonly [x: number, y: number, r: number])[];
}
const WORN: Record<RedesignView, Kerchief> = {
  down: {
    cloth:
      "M59 80Q58 63 72 55Q85 48.6 100 48.6Q115 48.6 128 55Q142 63 141 80Q122 69.6 100 69.6Q78 69.6 59 80Z",
    edge: [
      [59.6, 78],
      [78, 70],
      [100, 67.8],
      [122, 70],
      [140.4, 78],
    ],
    folds: [
      [
        [
          [70, 54],
          [65, 64],
          [62, 78],
        ],
        5,
      ],
      [
        [
          [130, 54],
          [135, 64],
          [138, 78],
        ],
        -5,
      ],
    ],
    flowers: [
      [74, 62.6, 4.4],
      [92, 57, 4],
      [110, 60, 4.6],
      [127, 63.4, 4],
    ],
  },
  left: {
    cloth:
      "M72 64Q77 54 90 50.4Q106 47.4 119 55Q132 65 133 86Q133 92 131 96Q124 82 108 74.6Q92 68.4 72 64Z",
    edge: [
      [73.4, 63.4],
      [92, 67],
      [109, 73],
      [124, 82],
      [131.6, 93],
    ],
    folds: [
      [
        [
          [96, 50],
          [116, 62],
          [131, 84],
        ],
        -5,
      ],
    ],
    flowers: [
      [86, 58, 4],
      [103, 57, 4.6],
      [115, 69, 4],
      [125, 76, 3.6],
    ],
  },
  up: {
    cloth:
      "M58 78Q57 62 72 54Q85 48 100 48Q115 48 128 54Q143 62 142 78Q122 92 100 99Q78 92 58 78Z",
    edge: [
      [59, 77],
      [78, 89],
      [100, 97],
      [122, 89],
      [141, 77],
    ],
    folds: [
      [
        [
          [70, 56],
          [80, 72],
          [97, 90],
        ],
        -5,
      ],
      [
        [
          [130, 56],
          [120, 72],
          [103, 90],
        ],
        5,
      ],
    ],
    flowers: [
      [76, 64, 4.4],
      [98, 58, 4.6],
      [122, 65, 4.4],
      [88, 78, 4],
      [110, 80, 4.2],
    ],
  },
};
/** Its corners, knotted at the nape. */
const TIED: Partial<Record<RedesignView, readonly [Pt, readonly string[]]>> = {
  left: [
    [130.4, 92],
    [
      "M130 91Q142 90 150 99L144 104.6Q138 97 129 96Z",
      "M129 94Q137 101 137 114L129.4 113Q129 103 126 97Z",
    ],
  ],
  up: [
    [100, 94],
    [
      "M98 94Q88 99 79 109L87 113.6Q95 105 101 98Z",
      "M102 94Q112 99 121 109L113 113.6Q105 105 99 98Z",
    ],
  ],
};
const knot = (k: Kit, dir: RedesignView) => {
  const tied = TIED[dir];
  if (!tied) return "";
  const [[x, y], ends] = tied;
  return (
    ends
      .map((d, i) =>
        k.form(
          d,
          clothFill(k, `end${i}`, SCARF, [x - 16, y, x + 16, y + 18]),
          "",
        ),
      )
      .join("") +
    k.form(
      `M${x - 5} ${y - 4}Q${x} ${y - 6.6} ${x + 5} ${y - 4}Q${x + 7} ${y} ${x + 5} ${y + 4.4}Q${x} ${y + 6.4} ${x - 5} ${y + 4.4}Q${x - 7} ${y} ${x - 5} ${y - 4}Z`,
      clothFill(k, "knot", SCARF, [x - 6, y - 5, x + 6, y + 6]),
      line(
        `M${x - 1.6} ${y - 4.6}Q${x + 0.6} ${y} ${x - 1.6} ${y + 5}`,
        SCARF.deep,
        1,
      ),
    )
  );
};
export const scarf = (dir: RedesignView) => (k: Kit) => {
  const { cloth, edge, folds, flowers } = WORN[dir],
    along = smooth(edge, false);
  return (
    (dir === "left" ? knot(k, dir) : "") +
    k.form(
      cloth,
      clothFill(k, "scarf", SCARF, [66, 50, 136, 82]),
      flowers
        .map(([x, y, r], i) =>
          plumBlossom([x, y], r, i % 2 ? BLOOM : WHITE_BLOOM, i * 26),
        )
        .join("") +
        folds
          .map(([run, wide], i) =>
            fold(k, `s${i}`, run, wide, SCARF, { depth: 0.6 }),
          )
          .join("") +
        flat(
          cloth,
          k.linear(
            "turn",
            [100, 48, 138, 92],
            [
              [0.4, "#7a1f4c", 0],
              [1, "#7a1f4c", 0.42],
            ],
          ),
        ) +
        line(along, SCARF.deep, 1.2, 0.7),
    ) +
    (dir === "up" ? knot(k, dir) : "")
  );
};
