import {
  flat,
  group,
  line,
  oval,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD, TURQUOISE } from "../metal";

/** A little gilt oil lamp on a foot: an open bowl, its wick alight. */
export const handLamp = (k: Kit, [x, y]: Pt, ink: string, flame: string) => {
  const burning =
    "M-0.4 -13Q-7 -17 -4 -23.6Q-1.4 -27.4 -1.6 -33Q6.6 -27 6 -19.6Q5.4 -14.4 -0.4 -13Z";
  return group(
    oval(
      0,
      -20,
      17,
      17,
      k.radial(
        "lampglow",
        [0, -20, 17],
        [
          [0, "#ffe08a", 0.7],
          [1, flame, 0],
        ],
      ),
      ' stroke="none"',
    ) +
      lit(
        path(burning, "#ff8f2a", ` stroke="${ink}" stroke-width="1.6"`) +
          flat(
            "M0 -14.4Q-4 -18 -1.6 -22.6Q-0.2 -24.4 0.2 -26.6Q4 -22.6 3.4 -18.6Q2.8 -15.4 0 -14.4Z",
            "#fff3a8",
          ),
        flame,
        "pulse",
      ) +
      k.form(
        "M-12.4 -13.6Q0 -10 12.4 -13.6Q12 -5.4 4.4 -3.6L6.6 0H-6.6L-4.4 -3.6Q-12 -5.4 -12.4 -13.6Z",
        k.linear(
          "lampbowl",
          [-12, -14, 12, 0],
          [
            [0, GOLD.lit],
            [0.45, GOLD.base],
            [1, GOLD.deep],
          ],
        ),
        line("M-11.4 -9.6Q0 -6 11.4 -9.6", TURQUOISE, 2) +
          line("M-4.6 -3.4H4.6", GOLD.deep, 1.2),
      ) +
      line("M-11 -13Q0 -9.8 11 -13", GOLD.lit, 1.2, 0.95),
    `translate(${x} ${y})`,
  );
};
