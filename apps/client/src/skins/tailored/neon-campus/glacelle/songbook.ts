import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { COVER, FIN_TIP, GOLD, INK, PAGE } from "./cloth";
import { softLight } from "../props/soft-light";

/** Two notes joined by their beam. */
export const NOTES = (color: string) =>
  line("M-3 3V-5L4 -6.4V1.6", color, 1.5) +
  line("M-3 -4.6L4 -6", color, 2.6) +
  dot(-4.4, 3.4, 2.1, 1.6, color) +
  dot(2.6, 2, 2.1, 1.6, color);
/** Open toward the singer: its boards from in front, a note in gold on one. */
const boards = (k: Kit) =>
  path(
    "M-16.4 -13.6Q-8 -17 0 -13Q8 -17 16.4 -13.6L15 9H-15Z",
    PAGE.lit,
    ' stroke-width="1.8"',
  ) +
  k.form(
    "M-18 -11Q-9 -14 0 -10Q9 -14 18 -11V10Q9 7 0 11Q-9 7 -18 10Z",
    clothFill(k, "cover", COVER, [-18, -10, 18, 10]),
    line("M0 -11V12", COVER.deep, 3.4) +
      line("M-15.4 -8.4Q-9 -10.6 -3 -8M3 -8Q9 -10.6 15.4 -8.4", GOLD.base, 1) +
      line("M-15.4 7Q-9 4.8 -3 7.4M3 7.4Q9 4.8 15.4 7", GOLD.base, 1) +
      softLight(k, [-9, -0.6, 11], "#ee8fd6") +
      group(NOTES(GOLD.base), "translate(-9 -.4) scale(.92)"),
  );
/** What the singer reads, seen over its shoulder from behind. */
const pages = (k: Kit) => {
  const staves = [-6, -1, 4]
    .map(
      (y) => `M-15 ${y}Q-9 ${y - 2.4} -2.6 ${y}M2.6 ${y}Q9 ${y - 2.4} 15 ${y}`,
    )
    .join("");
  return (
    path(
      "M-19 -12Q-9 -15 0 -11Q9 -15 19 -12V11Q9 8 0 12Q-9 8 -19 11Z",
      COVER.base,
    ) +
    path(
      "M-17 -12.6Q-9 -15 0 -11.4Q9 -15 17 -12.6V8.4Q9 5.6 0 9.4Q-9 5.6 -17 8.4Z",
      PAGE.lit,
      ' stroke-width="1.6"',
    ) +
    flat("M0 -11.4Q3 -13 6 -13.4V6.6Q3 7.4 0 9.4Z", PAGE.deep, 0.6) +
    line("M0 -11V9", PAGE.deep, 1.4) +
    softLight(k, [9, -2, 13], GOLD.base) +
    line(staves, "#9a8aa4", 1) +
    [
      [-11, -4],
      [-6, 0.4],
      [6.6, -4.6],
      [12, 1.4],
    ]
      .map(
        ([x, y]) =>
          dot(x, y, 1.6, 1.3, INK) + line(`M${x + 1.4} ${y}V${y - 5}`, INK, 1),
      )
      .join("")
  );
};
/** The tip of the fin folded up over the book's lower edge. */
const foldedTip = (k: Kit) =>
  k.form(
    "M20 4Q8 1.4 -3 3.6Q-8.6 5.4 -8 9.6Q-6.6 14 0 14.4Q10 15.4 21 17Q25 10 20 4Z",
    k.linear(
      "fold",
      [-8, 4, 20, 15],
      [
        [0, FIN_TIP.lit],
        [1, FIN_TIP.mid],
      ],
    ),
    line("M-3 7Q6 5.6 18 7M-2 10.6Q8 10 18 12", FIN_TIP.shine, 1.3, 0.85),
  );
const PLACE: Record<RedesignView, string> = {
  down: "translate(37 134) rotate(-6)",
  left: "translate(56 141) rotate(-8) scale(.92 1)",
  up: "translate(163 134) rotate(6)",
};
export const heldBook = (dir: RedesignView) => (k: Kit) =>
  heldUp(
    slungProp(
      "songbook",
      group(dir === "up" ? pages(k) : boards(k) + foldedTip(k), PLACE[dir]),
    ),
  );
