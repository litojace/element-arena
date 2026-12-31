import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { FELT, INK } from "./cloth";

/** A round felt hat, its brim turned up all the way round against the cold. */
const HAT: Record<RedesignView, { crown: string; brim: readonly Pt[] }> = {
  down: {
    crown:
      "M60 74Q60 52 74 45Q86 39 100 39Q114 39 126 45Q140 52 140 74Q100 58 60 74Z",
    brim: [
      [53, 78],
      [72, 68],
      [100, 64],
      [128, 68],
      [147, 78],
    ],
  },
  left: {
    crown:
      "M62 68Q62 50 76 43.6Q88 38.6 102 39.6Q122 42 132.6 56Q139 68 139 84Q104 62 62 68Z",
    brim: [
      [55, 72],
      [78, 65],
      [104, 67],
      [126, 76],
      [146, 91],
    ],
  },
  up: {
    crown:
      "M60 72Q60 52 74 45Q86 39 100 39Q114 39 126 45Q140 52 140 72Q100 92 60 72Z",
    brim: [
      [53, 74],
      [74, 84],
      [100, 87],
      [126, 84],
      [147, 74],
    ],
  },
};
export const feltHat = (dir: RedesignView) => (k: Kit) => {
  const { crown, brim } = HAT[dir],
    d = smooth(brim, false),
    lifted = (dy: number, color: string, w: number, o = 1) =>
      line(
        smooth(
          brim.map(([x, y]): Pt => [x, y + dy]),
          false,
        ),
        color,
        w,
        o,
      );
  return (
    k.form(
      crown,
      clothFill(k, "crown", FELT, [62, 46, 138, 70]),
      line("M84 43Q100 50 116 43", FELT.deep, 1.4, 0.6) +
        lifted(-9, FELT.deep, 6, 0.4) +
        fading(
          k,
          "crownfar",
          [
            [128, 44],
            [139, 60],
            [139, 82],
          ],
          12,
          FELT.deep,
          0.5,
          true,
        ),
    ) +
    k.cut(line(d, INK, 16.4), headPast(dir, 4.6)) +
    k.cut(
      line(d, FELT.base, 12.4) +
        lifted(-3.4, FELT.light, 3, 0.75) +
        lifted(4, FELT.deep, 3, 0.55),
      headPast(dir, 2.7),
    )
  );
};
