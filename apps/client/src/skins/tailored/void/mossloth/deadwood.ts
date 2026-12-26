import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { plate, type Steel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Blight Sentinel's armor: wood dead so long that it turned to iron. */
export const BARK: Steel = {
  deep: "#12110c",
  base: "#4a4236",
  light: "#a3967d",
  edge: "#efe4ca",
  rune: "#3affc0",
  hot: "#e6fff6",
};
export const INK = "#0a0b08";
/** The moss-gray coat under it. */
export const FELT = fabric("hemp", "#3d4a3f", {
  light: "#7f9280",
  deep: "#161d17",
});
/** Bark's grain: long cracks, each with its lit lip. */
export const grain = (d: string) =>
  line(d, BARK.deep, 2.4, 0.9) +
  group(line(d, BARK.light, 0.9, 0.7), "translate(1.3 .4)");

export interface Crystal {
  x: number;
  y: number;
  tall: number;
  half: number;
  turn: number;
}
/** A crystal from its foot at (x, y): two faces, a ridge, its light inside. */
export const crystal = (
  k: Kit,
  name: string,
  { x, y, tall, half, turn }: Crystal,
) => {
  const shoulder = -tall * 0.72;
  return group(
    k.form(
      `M${-half * 0.7} 3L${-half} ${shoulder}L${-half * 0.1} ${-tall}L${half} ${shoulder + 3}L${half * 0.7} 3Z`,
      k.linear(
        name,
        [0, 3, 0, -tall],
        [
          [0, "#0e6f58"],
          [0.45, BARK.rune],
          [1, BARK.hot],
        ],
      ),
      flat(
        `M${half * 0.1} 3L${half * 0.2} ${shoulder + 4}L${-half * 0.1} ${-tall}L${half} ${shoulder + 3}L${half * 0.7} 3Z`,
        "#0b8f6e",
        0.6,
      ) +
        line(
          `M${-half * 0.62} ${-tall * 0.1}L${-half * 0.68} ${shoulder + 2}`,
          "#ffffff",
          1.8,
          0.9,
        ),
    ),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};
/** A shelf of bracket fungus, seen a little from above, its gills alight. */
export const bracket = (k: Kit, name: string) => {
  const cap = "M-17 0Q-18 -12 0 -13Q18 -12 17 0Q9 4.6 0 4.6Q-9 4.6 -17 0Z";
  return (
    path(
      "M-15 0Q-9 10 0 10Q9 10 15 0Z",
      k.linear(
        `${name}g`,
        [0, 2, 0, 10],
        [
          [0, BARK.hot],
          [1, BARK.rune],
        ],
      ),
      ' stroke-width="1.8"',
    ) +
    line("M-8 4L-5 8.6M0 5V9.6M8 4L5 8.6", "#0b7a5e", 1.4) +
    plate(k, name, cap, BARK, {
      span: [-14, -10, 14, 4],
      rim: 1.2,
      inner:
        line(
          "M-13 -1.6Q-12 -8.6 0 -9.4Q12 -8.6 13 -1.6",
          "#d9c8a0",
          2.4,
          0.75,
        ) + line("M-8 -0.4Q-7 -5 0 -5.4Q7 -5 8 -0.4", BARK.deep, 2, 0.8),
    })
  );
};
/** A little mushroom that glows, its cap's foot at (0, 0). */
export const mushroom = (k: Kit, name: string) =>
  path(
    "M-3 1Q-2.4 8 -4.4 14H4.4Q2.4 8 3 1Z",
    "#d8e8d6",
    ' stroke-width="1.8"',
  ) +
  k.form(
    "M-13 0Q-13.6 -13 0 -16Q13.6 -13 13 0Q7 4 0 4Q-7 4 -13 0Z",
    k.radial(
      name,
      [-4, -9, 20],
      [
        [0, BARK.hot],
        [0.45, BARK.rune],
        [1, "#0c6f5a"],
      ],
    ),
    dot(-5, -8, 2.4, 2, "#ffffff", 0.95) +
      dot(4.6, -9.4, 1.8, 1.5, "#ffffff", 0.9) +
      dot(1, -3.6, 1.9, 1.5, "#ffffff", 0.85) +
      dot(9, -3.4, 1.4, 1.2, "#ffffff", 0.8),
  );
