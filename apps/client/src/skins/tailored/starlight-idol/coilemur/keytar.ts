import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fabric, clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { CYAN, INK, MAGENTA } from "./cloth";

const SHELL = fabric("cotton", "#f4f1fb", {
  light: "#ffffff",
  deep: "#a79cc8",
});
const KEYS = 9,
  WIDE = 4.6,
  LEFT = -25;
/** A keyboard worn like a guitar, its neck running to the right from (0, 0). */
const drawn = (k: Kit, whole: boolean) => {
  const neck =
    k.form(
      "M14 -4.4H50Q55 -4 55 0Q55 4 50 4H14Z",
      clothFill(k, "neck", SHELL, [0, -5, 0, 5]),
      "",
    ) +
    [22, 28, 34]
      .map((x, i) => dot(x, 0, 1.7, 1.7, i % 2 ? CYAN : MAGENTA))
      .join("");
  if (!whole) return neck;
  const right = LEFT + KEYS * WIDE;
  const white = path(
    `M${LEFT} -1H${right}V12H${LEFT}Z`,
    "#ffffff",
    ' stroke-width="1.6"',
  );
  const gaps = Array.from(
    { length: KEYS - 1 },
    (_, i) => `M${LEFT + (i + 1) * WIDE} -1V12`,
  ).join("");
  const black = [0, 1, 3, 4, 5, 7]
    .map((i) => {
      const x = LEFT + (i + 1) * WIDE;
      return `M${x - 1.4} -1H${x + 1.4}V6H${x - 1.4}Z`;
    })
    .join("");
  return (
    neck +
    k.form(
      "M-31 -9Q-31 -13 -27 -13H12Q18 -12 22 -4.6V4L20 12Q19 15.4 15 15.4H-27Q-31 15.4 -31 11Z",
      clothFill(k, "shell", SHELL, [-10, -14, 0, 18]),
      line("M-28 -4.4H18", MAGENTA, 1.8),
    ) +
    white +
    line(gaps, INK, 0.9, 0.7) +
    flat(black, INK) +
    [-24, -19, -14].map((x) => dot(x, -8.6, 1.5, 1.5, CYAN)).join("") +
    path("M-7 -11H7V-6.6H-7Z", "#2a2350", ' stroke-width="1.2"') +
    line("M-5 -8L-2.4 -9.6L0 -7.8L2.4 -9.8L5 -8.4", CYAN, 1)
  );
};
/** Before the belly, its neck up to the wearer's left. */
const PLACE: Record<RedesignView, string> = {
  down: "translate(100 147) rotate(-25)",
  left: "translate(90 148) rotate(199) scale(.76 1.02) scale(1 -1)",
  up: "translate(100 147) rotate(205) scale(1 -1)",
};
export const keytar = (k: Kit, dir: RedesignView) =>
  group(drawn(k, dir !== "up"), PLACE[dir]);
const STRAP: Record<RedesignView, string> = {
  down: "M116 108Q100 122 76 142",
  left: "M94 108Q88 124 79 141",
  up: "M84 108Q108 122 129 144",
};
export const strap = (dir: RedesignView) =>
  line(STRAP[dir], INK, 6.2) + line(STRAP[dir], MAGENTA, 4);
