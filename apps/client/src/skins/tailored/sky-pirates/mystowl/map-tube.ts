import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { HIDE, INK, PAPER, WINE } from "./cloth";

/** A leather map case about (0, 0), 54 long, two rolled charts out of its top. */
const tube = (k: Kit) =>
  k.form(
    "M-1 -22V-41Q3 -43.6 7 -41V-22Z",
    clothFill(k, "roll2", PAPER, [-1, -40, 7, -26]),
    line("M2.6 -39.6Q5 -39.6 4.8 -37.4", PAPER.deep, 1.2),
  ) +
  k.form(
    "M-7.4 -22V-35Q-3.4 -38 1 -35V-22Z",
    clothFill(k, "roll1", PAPER, [-7, -34, 1, -26]),
    line("M-4 -33.6Q-1.4 -34 -1.6 -31.6", PAPER.deep, 1.2) +
      line("M-9 -28.6H3", WINE.base, 2.4),
  ) +
  k.form(
    "M-9 -24Q0 -20.4 9 -24V22Q0 27.4 -9 22Z",
    clothFill(k, "tube", HIDE, [-9, 0, 9, 0]),
    line("M-5 -18V19", HIDE.light, 2, 0.8) +
      line("M4 -18V20", HIDE.deep, 1.4, 0.8),
  ) +
  [-23.4, 0, 20.4]
    .map(
      (y) =>
        path(
          `M-10.2 ${y - 3}Q0 ${y + 1} 10.2 ${y - 3}V${y + 3}Q0 ${y + 7.4} -10.2 ${y + 3}Z`,
          GOLD.mid,
          ' stroke-width="1.9"',
        ) + line(`M-8 ${y}Q0 ${y + 3.6} 8 ${y}`, GOLD.lit, 1.4),
    )
    .join("");
const WORN: Record<RedesignView, string> = {
  down: "translate(135 116) rotate(34)",
  left: "translate(127 128) rotate(16)",
  up: "translate(100 135) rotate(-38)",
};
/** Slung across its back. */
export const mapTube = (k: Kit, dir: RedesignView) =>
  slungProp("map-tube", group(tube(k), WORN[dir]));
/** Its strap round the coat. */
export const tubeStrap = (dir: RedesignView) => {
  const d = {
    down: "M130 104Q110 134 58 151",
    left: "M116 106Q104 134 62 150",
    up: "M70 104Q94 140 142 151",
  }[dir];
  return (
    line(d, INK, 6.4) + line(d, HIDE.base, 4) + line(d, HIDE.light, 1, 0.8)
  );
};
