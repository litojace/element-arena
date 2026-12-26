import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A picker's round bamboo basket, heaped with new shoots: two young leaves and
 * a bud. Drawn from the top of its hoop, where it is carried, down.
 */
const shoot = (x: number, y: number, turn: number, size = 1) =>
  group(
    path(
      "M0 0Q-8 -1.6 -9 -9.4Q-1.6 -8 0 0Z",
      "#7cc23e",
      ' stroke="#2f5a1a" stroke-width="1.3"',
    ) +
      path(
        "M0 0Q8 -2.6 8.4 -10.4Q0.8 -8 0 0Z",
        "#a5dd57",
        ' stroke="#2f5a1a" stroke-width="1.3"',
      ) +
      path(
        "M0 -1Q-2.4 -7 0.4 -12Q2.8 -6.6 0 -1Z",
        "#e1f79a",
        ' stroke="#2f5a1a" stroke-width="1.1"',
      ),
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
export const teaBasket = (
  k: Kit,
  [x, y]: Pt,
  { ink, size = 1 }: { ink: string; size?: number },
) => {
  const hoop = "M-12.6 13Q-12 0.6 0 0Q12 0.6 12.6 13";
  return group(
    line(hoop, ink, 5) +
      line(hoop, "#c58d45", 2.8) +
      line("M-10.6 7Q-8 2 -1 1", "#ffe3a4", 1) +
      shoot(-8, 13, -26, 0.8) +
      shoot(8, 13, 24, 0.8) +
      shoot(0, 13, 0, 0.92) +
      k.form(
        "M-14 12Q0 16.6 14 12Q13.8 22 9.8 28Q0 31.4 -9.8 28Q-13.8 22 -14 12Z",
        k.linear(
          "basket",
          [-14, 14, 14, 26],
          [
            [0, "#ffe0a0"],
            [0.45, "#d59c50"],
            [1, "#865422"],
          ],
        ),
        line(
          "M-9.6 14L-7 29M-4.8 15L-3.4 30M0 15.6V30M4.8 15L3.4 30M9.6 14L7 29",
          "#6e421a",
          1.1,
          0.8,
        ) +
          line(
            "M-13.4 18.6Q0 23 13.4 18.6M-12 23.4Q0 27.6 12 23.4",
            "#6e421a",
            1.3,
            0.8,
          ) +
          flat("M-12 16Q-11.4 22 -8.6 26Q-9.4 20 -9.4 16.6Z", "#ffffff", 0.45),
      ) +
      line("M-14 12.4Q0 17 14 12.4", ink, 5) +
      line("M-14 12.2Q0 16.8 14 12.2", "#e0ac5e", 2.8),
    `translate(${x} ${y}) scale(${size})`,
  );
};
