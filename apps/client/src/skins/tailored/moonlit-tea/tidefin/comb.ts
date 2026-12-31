import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom } from "../bloom";

export const INK = "#551332";
/** A half-moon comb of boxwood (kushi), its teeth sunk in the skin's soft top, foam painted on it. */
const BACK = "M-17 5Q-17.6 -13 0 -13.4Q17.6 -13 17 5Q0 8.4 -17 5Z";
const PETAL =
  "M0 1Q-5.4 -3 -4.4 -9.4Q-2.4 -12.6 0 -12.6Q2.4 -12.6 4.4 -9.4Q5.4 -3 0 1Z";
const teeth = Array.from({ length: 10 }, (_, i) => {
  const x = -14.4 + i * 3.2;
  return `M${x.toFixed(1)} 4V${(8.6 - Math.abs(x) * 0.12).toFixed(1)}`;
}).join("");
export const comb = (k: Kit) =>
  // Where the teeth go in, the fur closes over them.
  dot(0, 8, 16, 3, INK, 0.28) +
  line(teeth, INK, 3.6) +
  line(teeth, "#c98a4c", 1.7) +
  k.form(
    BACK,
    k.linear(
      "boxwood",
      [-8, -13, 8, 7],
      [
        [0, "#ffe2a8"],
        [0.5, "#edb768"],
        [1, "#b9763a"],
      ],
    ),
    line("M-14 2.4Q0 5.6 14 2.4", "#a8652e", 1.3, 0.7) +
      line("M-12.6 -4Q-9 -10.4 0 -10.8", "#fff3d2", 1.6, 0.8) +
      flat(
        "M-16 5Q-14 -1.4 -9.6 0Q-8 -4 -4.4 -1.4L-3 6ZM16 5Q14.4 -2.4 10 -0.6L8 6Z",
        "#f8fdff",
        0.95,
      ),
  ) +
  group(
    bloom(k, "foamflower", {
      petal: PETAL,
      count: 5,
      reach: 12.6,
      colors: ["#bfe6ee", "#ffffff", "#f4fcff"],
      ink: INK,
    }) +
      dot(0, 0, 3, 3, "#ffd75e") +
      dot(-0.8, -0.8, 1, 1, "#fff6cf"),
    "translate(4 -5) scale(.78)",
  );
/** On the cloth: a cluster of bubbles, the largest with its own glint. */
const bubble = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff1fb" fill-opacity=".45" stroke="#f8fdff" stroke-width="1.1"/>`;
export const PRINT =
  bubble(-1.2, 0.8, 2.9) +
  bubble(3.4, -1.8, 1.7) +
  bubble(3, 2.6, 1) +
  dot(-2.2, -0.4, 0.7, 0.7, "#ffffff");
