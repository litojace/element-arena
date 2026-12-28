import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { star } from "../../stars-stripes/props/star";
import type { Kit } from "../../types";
import { GOLD, INK, STRAP } from "./cloth";
import { softLight } from "../props/soft-light";

/** One book lying flat, its spine to us, `y` the top of it. */
const book = (
  k: Kit,
  name: string,
  y: number,
  half: number,
  [lit, mid, deep]: readonly [string, string, string],
) =>
  k.form(
    `M${-half + 1.6} ${y}H${half}V${y + 9}H${-half + 1.6}Q${-half - 1.6} ${y + 4.5} ${-half + 1.6} ${y}Z`,
    k.linear(
      name,
      [-half, y, half * 0.6, y + 9],
      [
        [0, lit],
        [0.4, mid],
        [1, deep],
      ],
    ),
    // The pages, in from the covers.
    flat(
      `M${half - 5} ${y + 1.8}H${half + 2}V${y + 7.2}H${half - 5}Z`,
      "#fff6df",
    ) +
      line(
        `M${half - 4} ${y + 3.6}H${half}M${half - 4} ${y + 5.4}H${half}`,
        "#cdb892",
        0.8,
      ) +
      line(
        `M${-half + 4.4} ${y}V${y + 9}M${half - 8} ${y}V${y + 9}`,
        GOLD,
        1.3,
      ),
  );
/** Three books in a strap, a star on the ribbon that marks the page. */
const stack = (k: Kit) =>
  softLight(k, [16.4, -21, 15], "#fff0a0") +
  path(
    "M7 -13Q12 -20 9.6 -27L15 -25.4L18.4 -28Q20 -19 13 -12Z",
    "#ff6f8f",
    ' stroke-width="1.8"',
  ) +
  book(k, "b1", -14, 13, ["#7fd49a", "#2f8f5e", "#175238"]) +
  book(k, "b2", -5, 15, ["#ff9a8c", "#d2404a", "#7c1a30"]) +
  book(k, "b3", 4, 14, ["#8fc0ff", "#3b6fc8", "#1c3878"]) +
  line("M-2 -14V13", INK, 6) +
  line("M-2 -14V13", STRAP, 3.8) +
  line("M-3 -13V12", "#d99a62", 0.9) +
  line("M-10 -14Q-9 -23 -2 -23Q5 -23 6 -14", INK, 5) +
  line("M-10 -14Q-9 -23 -2 -23Q5 -23 6 -14", STRAP, 2.8) +
  dot(-2, -0.4, 3.4, 3.4, INK) +
  dot(-2, -0.4, 2.3, 2.3, GOLD) +
  path(star(5), GOLD, ' stroke-width="1.7" transform="translate(16.4 -21)"');
/** A feather of the wing over the strap's handle. */
const feather =
  path(
    "M9 -21Q4 -31 -7 -29Q-12 -25 -9 -20Q-2 -15 4 -16Q8 -17 9 -21Z",
    "#a57ac0",
  ) +
  line("M6 -21Q1 -26 -6 -25", "#dcc0ec", 1.3) +
  line("M1 -24L0 -20.6M5 -20.6L3 -17.6", INK, 1.1, 0.7);
const PLACE: Record<RedesignView, string> = {
  down: "translate(43 160)",
  left: "translate(58 160)",
  up: "translate(157 160)",
};
export const heldBooks = (k: Kit, dir: RedesignView) =>
  onTheWing(group(slungProp("books", stack(k) + feather), PLACE[dir]));
