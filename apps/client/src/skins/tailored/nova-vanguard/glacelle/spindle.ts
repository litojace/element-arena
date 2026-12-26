import {
  airLight,
  dot,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { INK, SILVER, THREAD } from "./cloth";

/** A drop spindle: a silver shaft and whorl, wound full of glowing thread; held at (0, 0). */
const spindle = (k: Kit) => {
  const cone =
    "M-3 -34Q-12 -26 -10.6 -16Q-8 -11 0 -11Q8 -11 10.6 -16Q12 -26 3 -34Z";
  return (
    airLight(
      0,
      -22,
      24,
      k.radial(
        "air",
        [0, -22, 24],
        [
          [0.25, THREAD, 0.6],
          [1, THREAD, 0],
        ],
      ),
    ) +
    line("M0 13V-44", INK, 5.6) +
    line("M0 13V-44", SILVER.mid, 3) +
    line("M-.7 11V-42", SILVER.lit, 0.9) +
    lit(
      k.form(
        cone,
        k.linear(
          "thread",
          [-11, 0, 11, 0],
          [
            [0, "#ffffff"],
            [0.5, THREAD],
            [1, "#5fb2ee"],
          ],
        ),
        line(
          "M-12 -29Q0 -23 12 -31M-13 -24Q0 -17 13 -26M-13 -19Q0 -12 13 -21M-10 -14Q2 -9 12 -16M-8 -33Q0 -28 8 -34",
          "#3f8ed6",
          1.2,
          0.75,
        ),
      ),
      THREAD,
    ) +
    path(
      "M-10.6 -11Q0 -8 10.6 -11V-7.4Q0 -4 -10.6 -7.4Z",
      SILVER.mid,
      ' stroke-width="1.8"',
    ) +
    line("M-8 -9Q0 -6.8 8 -9", SILVER.lit, 1.2) +
    line("M0 -42Q5 -48 1.6 -50Q-2.6 -50 -1 -46", INK, 4.6) +
    line("M0 -42Q5 -48 1.6 -50Q-2.6 -50 -1 -46", SILVER.mid, 2.2) +
    dot(0, 13.4, 3, 3, INK) +
    dot(0, 13.2, 1.7, 1.7, SILVER.lit)
  );
};
/** The tip of the fin folded round its shaft. */
const foldedTip = (k: Kit) =>
  k.form(
    "M19 -7Q8 -8.6 -2 -6.6Q-7.4 -5 -7 -.6Q-5.6 4 .6 4.4Q10 5.2 20 7Q24 0 19 -7Z",
    k.linear(
      "fold",
      [-8, -8, 20, 3],
      [
        [0, "#ffd9b0"],
        [1, "#ff9f78"],
      ],
    ),
    line("M-2.4 -3Q6 -4.4 17 -3M-1.4 1Q8 .4 17 2.4", "#fff0dc", 1.3, 0.85),
  );
const AT: Record<RedesignView, string> = {
  down: "translate(38 141) rotate(-10)",
  left: "translate(54 150) rotate(-26)",
  up: "translate(162 141) rotate(10) scale(-1 1)",
};
export const heldSpindle = (dir: RedesignView) => (k: Kit) =>
  heldUp(
    slungProp(
      "spindle",
      group(spindle(k) + (dir === "up" ? "" : foldedTip(k)), AT[dir]),
    ),
  );
