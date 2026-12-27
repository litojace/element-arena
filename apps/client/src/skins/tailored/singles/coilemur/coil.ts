import { dot, line, path } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#10141c",
  COPPER = { lit: "#ffd9a8", base: "#dd8238", deep: "#8c4418" };
const copper = (k: Kit, name: string, half: number) =>
  k.linear(
    name,
    [-half, 0, half, 0],
    [
      [0, COPPER.base],
      [0.3, COPPER.lit],
      [0.6, COPPER.base],
      [1, COPPER.deep],
    ],
  );
/** A leather pack hung from a belt at (0, 0), a small copper coil standing on it with its ball lit. */
export const beltCoil = (k: Kit) => {
  const turns = Array.from(
    { length: 5 },
    (_, i) => `M-4.6 ${-4.4 - i * 3}Q0 ${-2.6 - i * 3} 4.6 ${-4.4 - i * 3}`,
  ).join("");
  return (
    // Its light lies round it, not over its turns.
    softGlow(k, "ball", "#7ffbff", [0, -25, 17], 1) +
    path("M-3.6 -2V-20H3.6V-2Z", COPPER.deep, ' stroke-width="1.7"') +
    line(turns, INK, 4) +
    line(turns, copper(k, "turns", 5), 2.5) +
    dot(0, -25, 7.6, 5.6, INK) +
    dot(0, -25, 6.2, 4.3, copper(k, "ball", 6)) +
    dot(-1.8, -26.4, 2.2, 1.1, "#ffffff", 0.95) +
    line("M-4 -21.4Q0 -19.8 4 -21.4", "#7ffbff", 1.4, 0.9) +
    path(
      "M-9.4 -3Q0 -5.4 9.4 -3V8.4Q8.6 12.4 0 12.6Q-8.6 12.4 -9.4 8.4Z",
      "#8f5836",
      ' stroke-width="1.9"',
    ) +
    path(
      "M-10 -3.6Q0 -6 10 -3.6V2.6Q0 7.4 -10 2.6Z",
      "#b87a4c",
      ' stroke-width="1.7"',
    ) +
    line("M-8 -2.4Q0 -4.4 7 -2.6", "#f0c090", 1.1, 0.8) +
    dot(0, 4, 2.4, 2.4, INK) +
    dot(0, 4, 1.5, 1.5, "#f0c060")
  );
};
