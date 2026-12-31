import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A short practice sword of wood, a ring for its pommel as the swords of the
 * Three Kingdoms had. Its guard is at (0, 0), the grip up to (0, -17), the
 * blade down to (0, 44).
 */
const WOOD = { lit: "#ffe0aa", base: "#c98f52", deep: "#7c4a20" };
export const woodenSword = (k: Kit, ink: string) =>
  k.form(
    "M-4 0H4L3.4 38Q2 43 -1.6 45.4Q-3.6 41 -4 36Z",
    k.linear(
      "wood",
      [-4, 0, 4, 0],
      [
        [0, WOOD.lit],
        [0.5, WOOD.base],
        [1, WOOD.deep],
      ],
    ),
    line("M0.8 3V38", WOOD.deep, 1, 0.7) +
      line("M-1.8 6V34", "#fff3d6", 0.9, 0.7),
    { kind: "seam" },
  );
/** The grip alone, for where the belt hides the rest. */
export const swordGrip = (ink: string) =>
  dot(0, -19.4, 4.8, 4.6, ink) +
  dot(0, -19.4, 3.3, 3.1, "#f3bf3a") +
  dot(0, -19.4, 1.5, 1.4, ink) +
  line("M0 -14.6V-2", ink, 8) +
  line("M0 -14.6V-2", "#9c2636", 5) +
  line("M-2 -13L2 -10.4M-2 -9.4L2 -6.8M-2 -5.8L2 -3.2", "#ff9c86", 1.1) +
  path(
    "M-7 -2.6Q0 -4 7 -2.6V1.4Q0 2.8 -7 1.4Z",
    "#f3bf3a",
    ` stroke="${ink}" stroke-width="1.6"`,
  ) +
  flat("M-5.6 -1.6Q0 -2.6 5.6 -1.6V-0.4Q0 -1.4 -5.6 -0.4Z", "#fff6b8");
