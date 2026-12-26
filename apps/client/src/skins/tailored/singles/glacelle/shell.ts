import { dot, line } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#06061a";
/** A scallop, its hinge at (0, 0) and its ribs fanned up from there. */
export const scallop = (k: Kit) => {
  const ribs = [-0.92, -0.46, 0, 0.46, 0.92];
  const rib = ribs
    .map(
      (a) =>
        `M0 -1L${(Math.sin(a) * 16).toFixed(1)} ${(-Math.cos(a) * 16).toFixed(1)}`,
    )
    .join("");
  return (
    k.form(
      "M-3.4 0L-7 -1.6Q-16 -7 -15.4 -12Q-14.6 -16 -10.6 -15.4Q-9.6 -20 -5.4 -19.2Q-3.4 -22 0 -21.4Q3.4 -22 5.4 -19.2Q9.6 -20 10.6 -15.4Q14.6 -16 15.4 -12Q16 -7 7 -1.6L3.4 0Q0 2.4 -3.4 0Z",
      k.linear(
        "shell",
        [0, -21, 0, 0],
        [
          [0, "#fff0f8"],
          [0.45, "#ffb3dd"],
          [1, "#e05cb0"],
        ],
      ),
      line(rib, "#c9429a", 1.6, 0.75) +
        line("M-12 -13.4Q-8 -17.4 -3 -18.6", "#ffffff", 1.8, 0.9),
    ) +
    dot(0, -0.4, 3.4, 2.4, INK) +
    dot(0, -0.6, 2.4, 1.5, "#ffd0ea")
  );
};
/** The pearl at the throat, round (0, 0), its light with it. */
export const pearl = (k: Kit) =>
  softGlow(k, "pearl", "#d8fff8", [0, 0, 18], 1) +
  dot(0, 0, 6.6, 6.6, INK) +
  dot(
    0,
    0,
    5.3,
    5.3,
    k.radial(
      "pearl",
      [-1.6, -1.8, 7.4],
      [
        [0, "#ffffff"],
        [0.5, "#e6fbff"],
        [1, "#a7b6f0"],
      ],
    ),
  ) +
  dot(-1.8, -2, 1.5, 1.2, "#ffffff");
