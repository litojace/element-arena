import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { fading } from "../folds";
import { fabric } from "../fabric";
import type { Kit } from "../types";

/**
 * A taiyaki: a cake baked between two iron molds in the shape of a sea bream,
 * crisp and dark along the seam, still hot, its tail in a paper pocket.
 * Drawn round (0, 0) swimming to the left.
 */
const BATTER = fabric("cotton", "#e2963a", {
  light: "#ffdc8c",
  deep: "#8f4a16",
});
const FISH =
    "M-19.4 0.6Q-16.4 -7.6 -7.4 -9.8Q-3 -13.4 4 -10.4Q9 -8 12 -3.6Q16.6 -9.4 22.6 -9.8Q19.8 -3.8 20 0.4Q20.2 5.6 23 10.4Q16.4 9.8 12 4.8Q7.6 9.4 1 10.2Q-1.6 12.6 -5.4 10.2Q-15.4 8.6 -19.4 0.6Z",
  SCALES =
    "M-4.4 -6.4q3.4 1.4 2.6 4.4M-4.6 -0.6q3.6 1 3 4.2M-3.4 4.6q2.8 0.4 2.6 2.8M1.4 -7q3.2 1.4 2.4 4.2M1.2 -1.6q3.4 1 2.8 4.2M1.8 3.8q2.8 0.4 2.2 3M6.8 -4.2q2.6 1.2 1.8 3.4M6.8 1q2.6 0.8 1.8 3";
const PAPER = {
  /** The side behind the fish, and the one in front of it. */
  back: "M6 -10.4L22 -11.6Q24.4 0 23.4 12.6L5 11.4Z",
  front: "M9.4 -9.6L22.6 -11.2Q25 0 23.8 13L5.4 12Q3.4 5 9.4 -9.6Z",
};
const steam = (k: Kit) =>
  [
    [
      [-9, -13],
      [-12, -17],
      [-7, -21],
      [-10, -26],
    ],
    [
      [0, -14],
      [-2.6, -18],
      [2, -22],
      [-0.6, -27],
    ],
  ]
    .map((run, i) =>
      line(
        `M${run[0].join(" ")}C${run[1].join(" ")} ${run[2].join(" ")} ${run[3].join(" ")}`,
        k.linear(
          `steam${i}`,
          [0, -28, 0, -12],
          [
            [0, "#ffffff", 0],
            [0.5, "#ffffff", 0.85],
            [1, "#ffffff", 0],
          ],
        ),
        2,
      ),
    )
    .join("");
export const taiyaki = (
  k: Kit,
  {
    at,
    turn,
    size = 1,
    ink,
    stripe,
  }: {
    at: Pt;
    turn: number;
    size?: number;
    ink: string;
    /** The stripe printed on its paper. */
    stripe: string;
  },
) =>
  group(
    steam(k) +
      path(PAPER.back, "#e6dcc6", ` stroke="${ink}" stroke-width="1.7"`) +
      k.form(
        FISH,
        k.radial(
          "batter",
          [-5, -4, 22],
          [
            [0, BATTER.light],
            [0.45, BATTER.base],
            [1, "#c06c22"],
          ],
        ),
        line(FISH, BATTER.deep, 3.6, 0.45) +
          line("M-10.4 -8Q-6.6 0 -10 8.4", BATTER.deep, 1.6) +
          line(SCALES, BATTER.deep, 1.3, 0.85) +
          line("M-8 -8.4Q-2 -11.4 5 -8.6", "#fff3c4", 1.5, 0.8) +
          line("M-17.8 2.4Q-16 3.6 -14.4 2.8", BATTER.deep, 1.4),
      ) +
      dot(-13.4, -2, 1.9, 1.9, ink) +
      dot(-14, -2.7, 0.7, 0.7, "#ffffff") +
      k.form(
        PAPER.front,
        "#fffaf0",
        flat("M18 -13H30V15H16Z", "#d8c9a8", 0.45) +
          line("M12.4 -10.4Q6.4 4 8.4 12", stripe, 2) +
          fading(
            k,
            "pocket",
            [
              [22, -12],
              [20, 0],
              [22, 13],
            ],
            -6,
            "#b9a67e",
            0.5,
          ),
        { outline: PAPER.front },
      ),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${size})`,
  );
