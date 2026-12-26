import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { BRASS, CREAM, INK, LAMP, TEAL } from "./cloth";

/** The staff of a lamp keeper: a glass bud between two moth wings of brass. */
export const lampStaff = (k: Kit, long: number) => {
  const wing = (way: 1 | -1) =>
    path(
      `M${way * 4} -4Q${way * 16} -15 ${way * 17} -5Q${way * 16} 1 ${way * 10} 1.4Q${way * 13} 6 ${way * 8} 7.6Q${way * 5} 7 ${way * 3.4} 2Z`,
      BRASS.mid,
      ' stroke-width="1.8"',
    ) + line(`M${way * 5} -2Q${way * 11} -8 ${way * 14.4} -5`, BRASS.lit, 1.4);
  return (
    line(`M0 0V${-long + 8}`, INK, 6.4) +
    line(`M0 0V${-long + 8}`, TEAL.base, 3.8) +
    line(`M-1 -2V${-long + 10}`, TEAL.light, 1, 0.9) +
    dot(0, 0.4, 4, 3, INK) +
    dot(0, 0.2, 2.7, 1.9, BRASS.mid) +
    group(
      airLight(
        0,
        -9,
        23,
        k.radial(
          "air",
          [0, -9, 23],
          [
            [0.2, LAMP, 0.6],
            [1, LAMP, 0],
          ],
        ),
      ) +
        wing(-1) +
        wing(1) +
        lit(
          k.form(
            "M-7.6 0Q-12 -9 -7 -16Q-3.6 -20 0 -24Q3.6 -20 7 -16Q12 -9 7.6 0Z",
            k.radial(
              "bud",
              [-1.6, -9, 14],
              [
                [0, "#ffffff"],
                [0.4, "#fff6c0"],
                [1, "#ffc93f"],
              ],
            ),
            line("M-5.6 -5Q-7 -11 -3 -16", "#ffffff", 2.2),
          ),
          LAMP,
        ) +
        path(
          "M-6 4H6L8.6 -1.6Q0 1.6 -8.6 -1.6Z",
          BRASS.mid,
          ' stroke-width="1.8"',
        ) +
        line("M-6 .8Q0 3 6 .8", BRASS.lit, 1.2) +
        path(
          "M-4.4 -20Q0 -23 4.4 -20L2 -26.4Q0 -28.6 -2 -26.4Z",
          BRASS.mid,
          ' stroke-width="1.7"',
        ) +
        flat("M-2 -22.4L-.6 -25.6L0 -22Z", CREAM.light, 0.8),
      `translate(0 ${-long + 6})`,
    )
  );
};
