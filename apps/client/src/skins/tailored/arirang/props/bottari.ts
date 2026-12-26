import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";

/** A bottari: a traveler's things in a wrapping cloth, its corners knotted on top. */
export interface Bottari {
  at: Pt;
  size: number;
  cloth: Fabric;
  /** How much of its width is seen from here. */
  wide?: number;
}
export function bottari(k: Kit, { at, size, cloth, wide = 1 }: Bottari) {
  const ear = (way: 1 | -1) =>
    k.form(
      `M0 -12Q${way * 5} -21 ${way * 13} -20Q${way * 11} -13 ${way * 2} -9.6Z`,
      clothFill(k, way > 0 ? "earR" : "earL", cloth, [
        way * 2,
        -20,
        way * 12,
        -10,
      ]),
      line(
        `M${way * 2} -11.6Q${way * 6} -16 ${way * 10.4} -17.6`,
        cloth.deep,
        1,
        0.7,
      ),
      { kind: "seam" },
    );
  return group(
    k.form(
      "M0 -12Q12 -11.4 16.6 -3Q20.4 6 15.6 12Q8 15.6 0 15.6Q-8 15.6 -15.6 12Q-20.4 6 -16.6 -3Q-12 -11.4 0 -12Z",
      clothFill(k, "bottari", cloth, [-16, -8, 16, 12]),
      fold(
        k,
        "bt0",
        [
          [-1, -11],
          [-9, -3],
          [-13, 9],
        ],
        5,
        cloth,
        { depth: 0.6 },
      ) +
        fold(
          k,
          "bt1",
          [
            [1, -11],
            [9, -3],
            [12.6, 9],
          ],
          -5,
          cloth,
          { depth: 0.6 },
        ) +
        fold(
          k,
          "bt2",
          [
            [0, -10],
            [1, 0],
            [0, 13],
          ],
          4,
          cloth,
          { depth: 0.45 },
        ) +
        flat("M-17 9Q0 16 17 9V18H-17Z", cloth.deep, 0.3),
    ) +
      ear(-1) +
      ear(1) +
      path(
        "M-4 -14.6Q0 -16.4 4 -14.6Q5.6 -11.6 4 -8.8Q0 -7 -4 -8.8Q-5.6 -11.6 -4 -14.6Z",
        cloth.base,
        ' stroke-width="1.6"',
      ) +
      line("M-1.6 -14Q-0.4 -11.6 -1.6 -9.2", cloth.light, 1, 0.8),
    `translate(${at.join(" ")}) scale(${(size * wide).toFixed(2)} ${size})`,
  );
}
