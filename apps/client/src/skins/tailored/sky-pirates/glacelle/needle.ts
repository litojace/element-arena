import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { FROST, INK, SILVER } from "./cloth";

/**
 * A sailmaker's needle, held at (0, 0): long and stout, its eye at the top and
 * a length of frost thread through it.
 */
const needle = (k: Kit) => {
  const thread =
    "M-.4 -37Q-12 -46 -15 -33Q-17 -22 -10 -17Q-4 -12 -9 -4Q-14 3 -10 11";
  return (
    airLight(
      -4,
      -20,
      24,
      k.radial(
        "air",
        [-4, -20, 24],
        [
          [0.2, FROST, 0.5],
          [1, FROST, 0],
        ],
      ),
    ) +
    line(thread, INK, 4.6) +
    lit(line(thread, FROST, 2.4) + line(thread, "#ffffff", 0.9), FROST) +
    path(
      "M0 20Q-3.4 8 -3.6 -8Q-5.4 -30 -4.6 -38Q-3.4 -46 0 -46Q3.4 -46 4.6 -38Q5.4 -30 3.6 -8Q3.4 8 0 20Z",
      k.linear(
        "steel",
        [-4, 0, 4, 0],
        [
          [0, SILVER.lit],
          [0.45, SILVER.mid],
          [1, SILVER.deep],
        ],
      ),
      ' stroke-width="1.9"',
    ) +
    dot(0, -37, 1.9, 4.6, INK) +
    line("M-.2 -36.6L-4 -40", FROST, 2.4) +
    flat("M-2 -28Q-1.6 -8 -.6 8L-1.8 -6Q-2.8 -20 -2 -28Z", "#ffffff", 0.9)
  );
};
/** The tip of the fin folded round it. */
const foldedTip = (k: Kit) =>
  k.form(
    "M19 -7Q8 -8.6 -2 -6.6Q-7.4 -5 -7 -.6Q-5.6 4 .6 4.4Q10 5.2 20 7Q24 0 19 -7Z",
    k.linear(
      "fold",
      [-8, -8, 20, 3],
      [
        [0, "#ffc3a0"],
        [1, "#ff9a6b"],
      ],
    ),
    line("M-2.4 -3Q6 -4.4 17 -3M-1.4 1Q8 .4 17 2.4", "#ffe9d6", 1.3, 0.85),
  );
const AT: Record<RedesignView, string> = {
  down: "translate(38 141) rotate(-10)",
  left: "translate(54 150) rotate(-26)",
  up: "translate(162 141) rotate(10) scale(-1 1)",
};
export const heldNeedle = (dir: RedesignView) => (k: Kit) =>
  heldUp(
    slungProp(
      "sail-needle",
      group(needle(k) + (dir === "up" ? "" : foldedTip(k)), AT[dir]),
    ),
  );
