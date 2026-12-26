import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A clay water jar with a round foot in a net of cord, a blue band painted
 * round it: it hangs from the cord's loop, whose top is `at`.
 */
export const waterJar = (
  k: Kit,
  [x, y]: Pt,
  ink: string,
  clay: { lit: string; base: string; deep: string },
) => {
  const loop = "M-6 9Q-8 0 0 -1.4Q8 0 6 9",
    cord = "#f3dca6";
  return `<g transform="translate(${x} ${y})">${
    line(loop, ink, 4.6) +
    line(loop, cord, 2.4) +
    k.form(
      "M-4.4 7H4.4L4 11.4Q12.4 14 12 21Q11 29.6 0 30Q-11 29.6 -12 21Q-12.4 14 -4 11.4Z",
      k.linear(
        "jar",
        [-11, 9, 11, 27],
        [
          [0, clay.lit],
          [0.45, clay.base],
          [1, clay.deep],
        ],
      ),
      flat("M-13 17.4Q0 20.6 13 17.4V21.6Q0 25 -13 21.6Z", "#2f7fd0") +
        line("M-13 17.4Q0 20.6 13 17.4M-13 21.6Q0 25 13 21.6", "#fff3d6", 1) +
        line(
          "M-4 11.4L-9.6 18L-4 26.6L0 30M4 11.4L9.6 18L4 26.6L0 30M-4 11.4L1 19.4L-4 26.6M4 11.4L-1 19.4L4 26.6",
          cord,
          1.3,
        ) +
        line("M-8.4 15.6Q-9.6 19 -8.4 22.6", "#ffffff", 1.3, 0.6),
    ) +
    k.form("M-6 5.6Q0 8 6 5.6V9.4Q0 11.6 -6 9.4Z", clay.base, "", {
      kind: "seam",
    })
  }</g>`;
};
