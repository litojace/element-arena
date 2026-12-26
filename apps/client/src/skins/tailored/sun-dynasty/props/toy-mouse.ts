import { dot, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { CARNELIAN, TURQUOISE } from "../metal";

/**
 * A pull-along toy: a painted wooden mouse on a little board with wheels, a
 * leather tail. It stands on `at` and looks to the left.
 */
const WOOD = { lit: "#ffd9a0", base: "#cf8f4c", deep: "#80491d" };
export const toyMouse = (k: Kit, [x, y]: Pt, ink: string, way = 1) => {
  const wood = k.linear(
    "wood",
    [-8, -18, 8, -2],
    [
      [0, WOOD.lit],
      [0.45, WOOD.base],
      [1, WOOD.deep],
    ],
  );
  const wheel = (cx: number) =>
    dot(cx, -3.4, 4.4, 4.4, ink) +
    dot(cx, -3.4, 3, 3, TURQUOISE) +
    dot(cx - 0.5, -4.1, 1.6, 1.4, "#c8fff2") +
    dot(cx, -3.4, 0.9, 0.9, ink);
  return group(
    line("M10 -11Q17 -12 16.4 -18Q16 -21.6 12.8 -20.6", ink, 3.6) +
      line("M10 -11Q17 -12 16.4 -18Q16 -21.6 12.8 -20.6", "#c0553a", 1.6) +
      k.form(
        "M-12.4 -8.6H12.4Q13.4 -6.6 12.4 -4.6H-12.4Q-13.4 -6.6 -12.4 -8.6Z",
        WOOD.base,
        line("M-11 -7.6H11", WOOD.lit, 1, 0.8),
      ) +
      wheel(-7.6) +
      wheel(7.6) +
      k.form(
        "M-15.4 -10.4Q-12.6 -17.6 -5 -19.8Q4 -22.4 9.6 -17Q13.4 -12.8 11 -8.8Q-4 -7.6 -12.6 -8.8Q-15 -9 -15.4 -10.4Z",
        wood,
        // Painted bands round its back.
        line("M2.6 -21.4Q6 -15 3.4 -8.4", CARNELIAN, 2) +
          line("M6.6 -20Q9.6 -14.6 7.4 -8.6", TURQUOISE, 1.6),
      ) +
      k.form(
        "M-3.4 -17.4Q-7.4 -22 -4 -25.4Q1 -27 2 -22.4Q2.2 -18.4 -3.4 -17.4Z",
        WOOD.base,
        dot(-1.4, -21.8, 1.9, 2.1, "#e98a72"),
      ) +
      dot(-8.6, -14.4, 1.5, 1.7, ink) +
      dot(-9.1, -15, 0.5, 0.5, "#fff") +
      dot(-15, -10.8, 1.5, 1.3, ink),
    `translate(${x} ${y}) scale(${way} 1)`,
  );
};
