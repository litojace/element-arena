import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A little clay horse from the pits: cropped mane, tied tail, a painted
 * saddle, on its own base. It stands at `at` and looks to the viewer's left.
 */
const CLAY = { lit: "#f3c79a", base: "#c98552", deep: "#7c4024" };
export const clayHorse = (
  k: Kit,
  [x, y]: Pt,
  { ink, saddle, way = 1 }: { ink: string; saddle: string; way?: 1 | -1 },
) =>
  group(
    k.form(
      // Legs, body, neck and head in one piece of clay.
      "M-8 -1V-9Q-10 -13 -9 -17L-13 -20Q-17 -19.4 -19 -21.4Q-19.4 -24 -16.4 -25.4L-11 -29.4L-9.4 -33L-7 -29.4Q-3 -26.4 -1.4 -19.6H6Q12 -20 12.4 -14L11 -9V-1H6.4V-8.4Q1 -7 -3.4 -8.4V-1Z",
      k.linear(
        "horse",
        [-12, -28, 10, -4],
        [
          [0, CLAY.lit],
          [0.5, CLAY.base],
          [1, CLAY.deep],
        ],
      ),
      flat("M-1.6 -20H6.6L7.4 -13Q2.4 -11.4 -2 -13Z", saddle) +
        line("M-1.6 -13.4Q3 -11.8 7.4 -13.4", "#fbe3bb", 1.2) +
        line("M-8.6 -29Q-4.6 -26 -3.2 -20", CLAY.deep, 2.4) +
        dot(-12.4, -25, 1.2, 1.3, ink) +
        dot(-17.4, -22.4, 0.6, 0.6, ink),
    ) +
      line("M12 -16Q16.4 -14 14.6 -7", ink, 4) +
      line("M12 -16Q16.4 -14 14.6 -7", CLAY.deep, 1.8) +
      k.form("M-11 -2H14V1.6H-11Z", CLAY.base, line("M-10 -1H8", CLAY.lit, 1)),
    `translate(${x} ${y}) scale(${way} 1)`,
  );
