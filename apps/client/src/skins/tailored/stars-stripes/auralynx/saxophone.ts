import { dot, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD, INK } from "./cloth";

/**
 * A tenor saxophone, upright on its bow at (0, 0), `long` to its crook: the
 * bell opens to the viewer's left, the mouthpiece turns to the right.
 */
export const saxophone = (k: Kit, long: number) => {
  const top = -long;
  const brass = (name: string, x1: number, x2: number) =>
    k.linear(
      name,
      [x1, 0, x2, 0],
      [
        [0, GOLD.mid],
        [0.28, GOLD.lit],
        [0.6, GOLD.mid],
        [1, GOLD.deep],
      ],
    );
  const crook = `M0 ${top + 12}Q-1 ${top + 1} 6 ${top}Q11 ${top} 15 ${top + 6}`;
  const keys = [0.3, 0.42, 0.54, 0.78]
    .map((t, i) => {
      const y = top + long * t,
        r = 2.6 + i * 0.35;
      return (
        dot(-1, y, r + 1.1, r + 0.7, INK) +
        dot(-1, y, r, r - 0.3, "#fff7e2") +
        dot(-1, y, r * 0.45, r * 0.4, GOLD.mid)
      );
    })
    .join("");
  return (
    // The crook, its cork and the black mouthpiece.
    line(crook, INK, 7) +
    line(crook, GOLD.mid, 4.2) +
    line(`M1 ${top + 9}Q1 ${top + 2} 6 ${top + 1}`, GOLD.lit, 1.3) +
    line(`M13 ${top + 4}L19.4 ${top + 11}`, INK, 6.6) +
    line(`M14.4 ${top + 5}L15.6 ${top + 6.4}`, "#e2b98a", 3) +
    // The body widens down to the bow and comes up again as the bell.
    k.form(
      `M-3.6 ${top + 11}H3.8L8 -10Q8.6 4 -5 4.4Q-18.6 4 -20 -10L-21.4 -26Q-23.4 -34 -30 -37Q-19 -43.4 -6.6 -37.6Q-11.4 -33 -11.4 -26L-10.6 -11Q-9.6 -6.6 -6.4 -10Z`,
      brass("brass", -22, 8),
      line(`M5 ${top + 14}L-1.6 -8`, GOLD.deep, 1.3, 0.8) +
        line("M-19 -27.6H-11", GOLD.deep, 1.6, 0.9) +
        line("M-18.4 -22L-17 -9Q-16 -1 -7 0", GOLD.lit, 1.8, 0.95),
    ) +
    path(
      "M-30 -37Q-19 -43.4 -6.6 -37.6Q-17 -32.6 -30 -37Z",
      "#8a4a10",
      ' stroke-width="1.8"',
    ) +
    line(`M4.4 ${top + 16}L9 -14`, INK, 3) +
    line(`M4.4 ${top + 16}L9 -14`, GOLD.lit, 1.4) +
    keys +
    dot(-13.4, -14, 3, 2.8, INK) +
    dot(-13.4, -14, 1.9, 1.7, "#fff7e2")
  );
};
