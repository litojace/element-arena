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
 * A penjing: an old pine a hand high, trained to lean and come back, its
 * needles in flat clouds, with a stone in a shallow glazed tray. Drawn from
 * the middle of the tray's foot up.
 */
const CLOUD =
  "M-11 2Q-13.4 -3.4 -8 -4.6Q-6 -9 -0.6 -7.6Q5 -9.4 7.4 -4.8Q13 -3.6 11 2Q0 5 -11 2Z";
const cloud = (k: Kit, name: string, [x, y]: Pt, wide: number, ink: string) =>
  group(
    path(
      CLOUD,
      k.linear(
        name,
        [-8, -8, 6, 4],
        [
          [0, "#a6dc6a"],
          [0.5, "#4d9a4a"],
          [1, "#1f5a38"],
        ],
      ),
      ` stroke="${ink}" stroke-width="1.8"`,
    ) +
      line(
        "M-7 -0.6L-8.4 -3M-3.4 -2L-4 -5M1 -2.4L1.4 -5.6M5 -1.6L6.6 -4.4M-5 1.4L-6 -0.4M3 1L3.6 -1",
        "#d8f59a",
        1,
        0.9,
      ),
    `translate(${x} ${y}) scale(${wide} ${Math.min(1, wide + 0.1)})`,
  );
export const pottedPine = (
  k: Kit,
  [x, y]: Pt,
  { ink, way = 1 }: { ink: string; way?: 1 | -1 },
) => {
  const trunk =
    "M2 -6Q5 -12 0 -16Q-6 -20 -2 -26Q0 -30 3 -32M-3 -20Q-8 -21 -9.6 -23";
  return group(
    line(trunk, ink, 6) +
      line(trunk, "#8a5a34", 3.8) +
      line("M1.4 -7Q3.6 -12 -0.6 -15.4Q-5.6 -19.6 -2.6 -25", "#d9a873", 1.2) +
      cloud(k, "pinea", [-9, -22], 0.72, ink) +
      cloud(k, "pineb", [8, -19], 0.62, ink) +
      cloud(k, "pinec", [2, -32], 0.86, ink) +
      path(
        "M-10 -5.4Q-9.6 -11.4 -6.6 -12.6Q-4 -10 -3 -5.4Z",
        "#aab4b4",
        ` stroke="${ink}" stroke-width="1.5"`,
      ) +
      k.form(
        "M-14 -6.6H14L11 0.4H8.6V2.2H5.4V0.4H-5.4V2.2H-8.6V0.4H-11Z",
        k.linear(
          "tray",
          [-14, -6, 14, 2],
          [
            [0, "#ffffff"],
            [0.5, "#dbe8f4"],
            [1, "#8fa9c8"],
          ],
        ),
        line(
          "M-11 -2.2Q-8.4 -4.4 -6 -2.2Q-3.4 0 -1 -2.2Q1.4 -4.4 4 -2.2Q6.6 0 9.6 -2.4",
          "#3a68b0",
          1.3,
        ) + flat("M-13 -6H13L12.6 -4.8H-12.4Z", "#5c8a3a"),
      ) +
      dot(-10.6, -3.4, 1, 0.7, "#ffffff", 0.9),
    `translate(${x} ${y}) scale(${way} 1)`,
  );
};
