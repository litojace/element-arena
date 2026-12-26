import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { softGlow } from "../../grand-prix/props/soft-glow";

const INK = "#1a0b3d",
  CASE = { lit: "#8a7ad0", base: "#3b2f78", deep: "#1d1548" };
const button = (x: number, y: number, color: string) =>
  dot(x, y, 3, 1.9, INK) + dot(x, y - 0.8, 2.4, 1.4, color);
/** A chunky cabinet joystick standing on (0, 0): its box, two buttons, and the round knob that shines. */
export const joystick = (k: Kit) =>
  k.form(
    "M-14.6 -8.6L-12 -13.4H12L14.6 -8.6V-1.4Q14.6 1 12 1H-12Q-14.6 1 -14.6 -1.4Z",
    CASE.base,
    flat("M-15 -8.4L-12 -14H12L15 -8.4Z", CASE.lit) +
      flat("M-15 -3H15V2H-15Z", CASE.deep) +
      line("M-13 -5.6H13", "#2ff3ff", 1.8) +
      line("M-11.4 -12.4H4", "#ffffff", 1, 0.6),
  ) +
  button(8.6, -10.6, "#ffd84a") +
  dot(-3, -11, 5.4, 2.4, INK) +
  line("M-3 -11.4V-20", INK, 6.4) +
  line("M-3 -11.4V-20", "#c9cfe8", 3.2) +
  line("M-3.8 -12V-20", "#ffffff", 1, 0.9) +
  softGlow(k, "knob", "#ff7fe4", [-3, -23.4, 15], 0.95) +
  dot(-3, -23.4, 7.6, 7.6, INK) +
  dot(
    -3,
    -23.4,
    6,
    6,
    k.radial(
      "ball",
      [-5, -25.8, 9],
      [
        [0, "#ffd0f4"],
        [0.4, "#ff4fd8"],
        [1, "#a81f9c"],
      ],
    ),
  ) +
  dot(-5, -26, 1.7, 1.3, "#ffffff", 0.95);
