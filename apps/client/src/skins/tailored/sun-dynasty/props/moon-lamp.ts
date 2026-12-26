import { dot, line, oval, type Pt } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { crescent } from "../crescent";

/** A lamp hung from a chain: a silver crescent, a pearl of light lying in it. */
export const moonLamp = (
  k: Kit,
  [x, y]: Pt,
  ink: string,
  { silver, light }: { silver: { lit: string; base: string }; light: string },
) =>
  `<g transform="translate(${x} ${y})">${
    oval(
      0,
      19,
      21,
      21,
      k.radial(
        "moonglow",
        [0, 19, 21],
        [
          [0, light, 0.8],
          [1, light, 0],
        ],
      ),
      ' stroke="none"',
    ) +
    line("M0 0V9M0 9L-13 17M0 9L13 17", ink, 2.8) +
    line("M0 0V9M0 9L-13 17M0 9L13 17", silver.base, 1.2) +
    lit(
      dot(0, 19.6, 7.6, 7.6, ink) +
        dot(0, 19.6, 6, 6, light) +
        dot(-1.8, 17.4, 2.2, 1.9, "#ffffff"),
      light,
      "pulse",
    ) +
    `<g transform="translate(0 23) scale(1.24)">${crescent(ink, silver)}</g>`
  }</g>`;
