import { line, path, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";
import type { Brass } from "./cat-bell";

/**
 * A koban, the oval gold coin of Edo: beaten thin, its face struck across in
 * fine rows. It carries no words and no crest here, so it reads the same from
 * either side.
 */
const FACE = "M0 -14Q9.4 -14 9.4 0Q9.4 14 0 14Q-9.4 14 -9.4 0Q-9.4 -14 0 -14Z",
  RIM =
    "M0 -11.6Q7.2 -11.6 7.2 0Q7.2 11.6 0 11.6Q-7.2 11.6 -7.2 0Q-7.2 -11.6 0 -11.6Z";
const ROWS = [-8, -5, -2, 1, 4, 7]
  .map((y) => {
    const half = +(5.6 * Math.sqrt(1 - (y / 12.4) ** 2)).toFixed(1);
    return `M${-half} ${y}Q0 ${y + 1.2} ${half} ${y}`;
  })
  .join("");
export const koban = (
  k: Kit,
  name: string,
  {
    at,
    turn,
    size,
    narrow = 1,
  }: { at: Pt; turn: number; size: number; narrow?: number },
  { lit, base, deep }: Brass,
) =>
  `<g transform="translate(${at.join(" ")}) rotate(${turn}) scale(${+(size * narrow).toFixed(2)} ${size})">` +
  // Its edge, a coin's thickness behind the face.
  path(FACE, deep, ' transform="translate(1.6 1.2)" stroke-width="2"') +
  path(
    FACE,
    k.linear(
      name,
      [-8, -11, 8, 12],
      [
        [0, lit],
        [0.3, base],
        [0.46, lit],
        [0.6, base],
        [1, deep],
      ],
    ),
    ' stroke-width="1.8"',
  ) +
  line(RIM, deep, 1.1, 0.8) +
  line(ROWS, deep, 1, 0.7) +
  line("M-5.6 -8.4Q-7.6 -4 -7.2 1", "#ffffff", 1.5, 0.85) +
  "</g>";
