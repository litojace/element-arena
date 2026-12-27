import { dot, line, path } from "../../../../champion-redesign/kit";
import { hungFromPaw } from "../../alma-mexicana/held";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { BRASS, STEEL } from "../props/metal";
import { INK, LEATHER, PAW } from "./cloth";

/** A heavy hand drill for the seabed, held by its crossbar at (0, 0). */
const drill = (k: Kit) => {
  const bar = "M-13 0H13";
  return (
    line("M0 0V11", INK, 8) +
    line("M0 0V11", BRASS.base, 4.8) +
    line(bar, INK, 9) +
    line(bar, LEATHER.base, 5.8) +
    line("M-12 -1.4H12", LEATHER.light, 1.2, 0.8) +
    dot(-13.4, 0, 3.6, 4.6, INK) +
    dot(13.4, 0, 3.6, 4.6, INK) +
    dot(-13.4, 0, 2.2, 3.2, BRASS.base) +
    dot(13.4, 0, 2.2, 3.2, BRASS.base) +
    k.form(
      "M-6 9H6V14H-6Z",
      clothFill(k, "chuck", BRASS, [-6, 0, 6, 0]),
      line("M-2 9V14M2 9V14", BRASS.deep, 1.1),
    ) +
    // The bit: a steel cone with a thread cut round it.
    k.form(
      "M-7 14H7Q6 22 0 30Q-6 22 -7 14Z",
      clothFill(k, "bit", STEEL, [-7, 0, 7, 0]),
      line(
        "M-8 19.4Q0 19 8 14.6M-6 24.6Q0 23.6 7 18.6M-3 28.4Q1 27 5 23",
        STEEL.deep,
        1.7,
      ),
    ) +
    path(
      "M-3.6 15.6Q-3.8 19 -2.4 22",
      "none",
      ' stroke="#ffffff" stroke-width="1.2"',
    )
  );
};
/** Its thick cuff comes down aslant on the mitt itself. */
const CUFFED = { ...PAW, crossed: true };
export const heldDrill = hungFromPaw("hand-drill", CUFFED, drill, {
  down: { at: [51.3, 141.8], wrist: [61, 131] },
  left: { at: [57.6, 141.4], wrist: [68, 131] },
  up: { at: [148.7, 141.8], wrist: [139, 131] },
});
