import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { INK } from "../props/paint";
import { BERRY, SNOW } from "./cloth";

/** An ice pop, one bite out of it; its stick is held at (0, 0). */
const pop = (k: Kit) =>
  line("M0 12V-14", INK, 8) +
  line("M0 12V-14", "#e6bd84", 5) +
  line("M-1.2 11V-12", "#fbe2ba", 1.3) +
  plate(
    k,
    "pop",
    "M-10 -13V-33Q-10 -44 0 -44Q3 -44 5 -43Q4 -38.6 8 -37.4Q9 -36.8 10 -37V-13Q10 -10.6 7.6 -10.4Q0 -9.6 -7.6 -10.4Q-10 -10.6 -10 -13Z",
    BERRY,
    {
      span: [-10, -40, 10, -14],
      rim: 1.2,
      inner:
        flat("M-12 -22Q0 -18.6 12 -22V-8H-12Z", SNOW.base) +
        line("M-4 -35V-26M3.4 -33V-26", BERRY.deep, 2, 0.6) +
        line("M-6.8 -36V-28", "#ffffff", 2, 0.9),
    },
  );
/** The tip of the fin folded round its stick. */
const foldedTip = (k: Kit) =>
  k.form(
    "M19 -7Q8 -8.6 -2 -6.6Q-7.4 -5 -7 -.6Q-5.6 4 .6 4.4Q10 5.2 20 7Q24 0 19 -7Z",
    k.linear(
      "fold",
      [-8, -8, 20, 3],
      [
        [0, "#ffd0f0"],
        [1, "#ff8ad8"],
      ],
    ),
    line("M-2.4 -3Q6 -4.4 17 -3M-1.4 1Q8 .4 17 2.4", "#fff0fa", 1.3, 0.85),
  );
const AT: Record<RedesignView, string> = {
  down: "translate(38 141) rotate(-10)",
  left: "translate(54 150) rotate(-26)",
  up: "translate(162 141) rotate(10) scale(-1 1)",
};
export const heldPop = (dir: RedesignView) => (k: Kit) =>
  heldUp(
    slungProp(
      "ice-pop",
      group(pop(k) + (dir === "up" ? "" : foldedTip(k)), AT[dir]),
    ),
  );
