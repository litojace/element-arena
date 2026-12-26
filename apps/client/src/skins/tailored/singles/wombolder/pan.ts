import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#2e2012";
const stone = (x: number, y: number, r: number, color: string) =>
  dot(x, y, r + 1.1, r * 0.78 + 1.1, INK) +
  dot(x, y, r, r * 0.78, color) +
  dot(x - r * 0.3, y - r * 0.3, r * 0.36, r * 0.22, "#ffffff", 0.7);
const nugget = (x: number, y: number, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${
    path(
      "M-4 1.6L-3 -2.4L0.4 -3.8L3.8 -1.6L3.4 2L-0.6 3.4Z",
      "#ffc42e",
      ' stroke-width="1.5"',
    ) + flat("M-2.8 -1.8L0.4 -3L1 -0.6L-2 0.4Z", "#fff3b0")
  }</g>`;
/** A river pan standing on (0, 0): dented tin, a little water, stones and three nuggets. */
export const pan = (k: Kit) =>
  k.form(
    "M-20 -10Q-16 0 -9 1H9Q16 0 20 -10Z",
    k.linear(
      "pan",
      [-20, 0, 20, 0],
      [
        [0, "#9aa0ac"],
        [0.3, "#e4e8f0"],
        [0.6, "#8f94a2"],
        [1, "#555a6a"],
      ],
    ),
    line("M-15.6 -4Q0 -0.6 15.6 -4", "#555a6a", 1.3, 0.7),
  ) +
  dot(0, -10, 21.6, 6.8, INK) +
  dot(0, -10.2, 20.2, 5.6, "#dfe4ee") +
  dot(0, -9.8, 17.6, 4.5, "#4f8fa6") +
  line("M-14 -10.6Q-7 -13 0 -12.8", "#b9ecf4", 1.2, 0.9) +
  softGlow(k, "gold", "#ffe27a", [2, -12, 17], 0.95, 0.7) +
  stone(-10.6, -9.6, 3.6, "#8d8378") +
  stone(-4.4, -11.6, 3.2, "#b7a58e") +
  stone(11.6, -10, 3.4, "#77706c") +
  nugget(4.4, -12.2, 1.12) +
  nugget(-0.6, -8.4, 0.9) +
  nugget(7.6, -8, 0.74);
