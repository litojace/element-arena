import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { flying } from "../../ribbon";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { BLACK, INK } from "./cloth";

/**
 * A soft futou: a black kerchief bound over the hair, which lifts it at the
 * back of the crown, tied behind with its two ends hanging.
 */
interface Scarf {
  cloth: string;
  brow: readonly Pt[];
  folds: readonly (readonly Pt[])[];
  ends: readonly (readonly Pt[])[];
}
const SCARF: Record<RedesignView, Scarf> = {
  down: {
    cloth:
      "M58 78Q59 58 74 51Q78 40 92 39.4Q100 43.4 108 39.4Q122 40 126 51Q141 58 142 78Q100 58 58 78Z",
    brow: [
      [50, 81],
      [76, 70],
      [100, 67],
      [124, 70],
      [150, 81],
    ],
    folds: [
      [
        [74, 52],
        [88, 58],
        [98, 50],
        [100, 43],
      ],
      [
        [126, 52],
        [112, 58],
        [103, 51],
      ],
    ],
    ends: [],
  },
  left: {
    cloth:
      "M58 74Q63 56 88 52Q98 42 113 43Q130 47 134 60Q143 70 144 88Q104 62 58 74Z",
    brow: [
      [50, 77],
      [76, 68.6],
      [102, 69],
      [126, 77],
      [150, 91],
    ],
    folds: [
      [
        [90, 52],
        [108, 58],
        [131, 59],
      ],
    ],
    ends: [
      [
        [141, 84],
        [152, 90],
        [157, 106],
      ],
      [
        [141, 84],
        [147, 97],
        [146, 113],
      ],
    ],
  },
  up: {
    cloth:
      "M57 76Q59 58 74 51Q78 40 92 39.4Q100 43.4 108 39.4Q122 40 126 51Q141 58 143 76Q100 96 57 76Z",
    brow: [
      [50, 76],
      [78, 86],
      [100, 88],
      [122, 86],
      [150, 76],
    ],
    folds: [
      [
        [78, 54],
        [100, 61],
        [122, 54],
      ],
      [
        [84, 62],
        [92, 74],
        [99, 85],
      ],
      [
        [116, 62],
        [108, 74],
        [101, 85],
      ],
    ],
    ends: [
      [
        [100, 88],
        [89, 97],
        [85, 113],
      ],
      [
        [100, 88],
        [111, 97],
        [115, 113],
      ],
    ],
  },
};
export const headscarf = (dir: RedesignView) => (k: Kit) => {
  const { cloth, brow, folds, ends } = SCARF[dir],
    d = smooth(brow, false);
  return (
    ends.map((run, i) => flying(k, `end${i}`, run, [4, 9], BLACK)).join("") +
    k.form(
      cloth,
      clothFill(k, "scarf", BLACK, [64, 42, 136, 76]),
      folds.map((run, i) => fold(k, `s${i}`, run, 7, BLACK)).join("") +
        line("M82 45Q87 42.4 92 42.8", BLACK.light, 1.8, 0.8),
    ) +
    k.cut(line(d, INK, 10.4), headPast(dir, 2.6)) +
    k.cut(
      line(d, BLACK.base, 7) +
        line(d, BLACK.light, 1.4, 0.8).replace(
          "<path ",
          '<path transform="translate(0 -2.2)" ',
        ),
      headPast(dir, 0.8),
    ) +
    (dir === "down"
      ? ""
      : k.form(
          dir === "left"
            ? "M136 80Q142 77 147 81Q148.6 87 145 90.6Q139 91.6 135.6 87.6Q134 83 136 80Z"
            : "M93.6 84Q100 81 106.4 84Q108 88.6 106.4 93Q100 95.6 93.6 93Q92 88.6 93.6 84Z",
          BLACK.base,
          "",
        ))
  );
};
