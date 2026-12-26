import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A porcelain bowl of tangyuan, the round rice balls of the Lantern Festival,
 * in warm syrup. (0, 0) is the middle of its mouth.
 */
const BALLS: readonly (readonly [
  x: number,
  y: number,
  r: number,
  color: string,
])[] = [
  [0.6, -4.4, 4.6, "#fffaf0"],
  [-5.4, -2, 4.6, "#ffd3dc"],
  [6, -1.8, 4.4, "#fff4d4"],
];
export const tangyuan = (k: Kit, [x, y]: Pt, ink: string) =>
  group(
    line(
      "M-4 -11Q-6.6 -14.4 -4 -17.4M4 -10.6Q6.6 -13.6 4.4 -17",
      "#ffffff",
      1.7,
      0.75,
    ) +
      k.form("M-5 11H5L4.4 14H-4.4Z", "#d8e4f0", "") +
      path(
        "M-12.4 0A12.4 3.8 0 1 0 12.4 0A12.4 3.8 0 1 0 -12.4 0Z",
        "#f0b765",
      ) +
      BALLS.map(
        ([bx, by, r, color]) =>
          dot(bx, by, r + 0.9, r + 0.9, ink) +
          dot(bx, by, r, r, color) +
          dot(bx - 1.4, by - 1.6, 1.3, 1, "#ffffff"),
      ).join("") +
      k.form(
        "M-12.4 0Q-12.4 7.6 -7 10.8Q-3.6 12.4 0 12.4Q3.6 12.4 7 10.8Q12.4 7.6 12.4 0Q0 5 -12.4 0Z",
        k.linear(
          "porcelain",
          [-12, 0, 12, 8],
          [
            [0, "#e8f0fa"],
            [0.28, "#ffffff"],
            [0.6, "#dfeaf6"],
            [1, "#93a9c8"],
          ],
        ),
        line("M-12.4 1.6Q0 6.8 12.4 1.6", "#d9342f", 1.8) +
          flat("M-6 8.6Q0 11.6 6 8.6L5 10.4Q0 12.6 -5 10.4Z", "#d9342f", 0.85),
      ),
    `translate(${x} ${y})`,
  );
