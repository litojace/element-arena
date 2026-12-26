import { dot, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, ROPE } from "./cloth";
import { leaf } from "./plants";

/** The ship's bell on a loop of rope, hung from the fist at (0, 0). */
export const shipsBell = (k: Kit) => {
  const loop = "M0 1Q-7 0 -5.6 7Q-4 12 0 13Q4 12 5.6 7Q7 0 0 1";
  return (
    line(loop, INK, 5.4) +
    line(loop, ROPE.mid, 3) +
    `<path d="${loop}" fill="none" stroke="${ROPE.deep}" stroke-width="3" stroke-linecap="butt" stroke-dasharray="1 2.8"/>` +
    // The clapper, below the mouth.
    dot(0, 35, 3.8, 3.8, INK) +
    dot(0, 35, 2.5, 2.5, GOLD.deep) +
    k.form(
      "M-4 13Q0 11 4 13Q9.6 15 10 23Q10.4 28 14 31.4Q0 36.6 -14 31.4Q-10.4 28 -10 23Q-9.6 15 -4 13Z",
      k.linear(
        "bell",
        [-12, 0, 12, 0],
        [
          [0, GOLD.mid],
          [0.3, GOLD.lit],
          [0.55, GOLD.mid],
          [1, GOLD.deep],
        ],
      ),
      line("M-14 28.6Q0 33.6 14 28.6", GOLD.deep, 1.5) +
        line("M-10 19.4Q0 22 10 19.4", GOLD.deep, 1.3, 0.8) +
        line("M-5.6 16.4Q-7 20 -6.8 25", "#ffffff", 2, 0.9),
    ) +
    path(
      "M-4.4 14Q0 16 4.4 14L3.4 10.4H-3.4Z",
      GOLD.mid,
      ' stroke-width="1.7"',
    ) +
    `<g transform="translate(3 12)">${leaf(9, 74)}</g>`
  );
};
