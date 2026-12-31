import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import type { Kit } from "../../types";
import { INK, SASH } from "./cloth";

const RED = { lit: "#ff8a68", mid: "#e8352f", deep: "#9c1526" },
  LEAF = "#35b25a",
  SKY = "#2f7fd6";
/** The first mate: a small round parrot sitting on (0, 0), looking left. */
const parrot = (k: Kit) =>
  // Its tail, long feathers behind its perch.
  path("M4 -7Q10 4 11 16Q7 17 5 12Q3 4 0 -4Z", SKY, ' stroke-width="1.7"') +
  path("M1 -6Q5 4 4 13Q0 13 -1 7Q-2 0 -3 -5Z", RED.mid, ' stroke-width="1.7"') +
  k.form(
    "M-9 -20Q-10 -31 0 -32Q10 -31 11 -20Q12 -8 7 -2Q1 2 -5 -2Q-10 -9 -9 -20Z",
    k.linear(
      "parrot",
      [-8, -30, 10, -2],
      [
        [0, RED.lit],
        [0.45, RED.mid],
        [1, RED.deep],
      ],
    ),
    flat("M-9 -9Q-2 -4 3 -4L2 3H-8Z", SASH.base, 0.9),
  ) +
  // A wing folded on its side, in three colors.
  k.form(
    "M1 -19Q9 -21 11.6 -13Q13 -5 9 2Q3 -3 1 -9Q0 -14 1 -19Z",
    LEAF,
    flat("M1 -20Q8 -22 11 -15L2 -13Z", SASH.base) +
      flat("M2 -8Q8 -7 14 -8L9 4Q4 -1 2 -8Z", SKY) +
      line("M4 -7Q6 -3 8 0", INK, 1, 0.5),
    { extra: ' stroke-width="1.7"' },
  ) +
  // A crest, its white cheek, an eye and a big beak.
  path("M0 -31Q2 -38 7 -38Q5 -34 5 -30.6Z", SASH.base, ' stroke-width="1.7"') +
  dot(-4, -22, 4.4, 4.8, "#ffffff") +
  dot(-4, -22.6, 1.9, 2.2, INK) +
  dot(-4.6, -23.4, 0.7, 0.7, "#ffffff") +
  path(
    "M-8.6 -24Q-15 -23.6 -14.4 -15.4Q-12 -17.4 -8.4 -17Z",
    "#ffcf5a",
    ' stroke-width="1.7"',
  ) +
  // Its feet round the seam of the shoulder.
  line("M-3 -1V2M2 -1V2", INK, 3.4) +
  line("M-3 -1V1.6M2 -1V1.6", SASH.deep, 1.6);
/** On its hat brim, at its left side: a shoulder is all under its cheeks. */
const PERCH: Record<RedesignView, string> = {
  down: "translate(131 60) scale(.92)",
  left: "translate(119 63) scale(.92)",
  up: "translate(69 60) scale(-.92 .92)",
};
export const firstMate = (k: Kit, dir: RedesignView) =>
  slungProp("parrot", group(parrot(k), PERCH[dir]));
