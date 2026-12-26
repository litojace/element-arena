import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { corpsStar } from "../kit/light";
import { BRASS, INK, NIGHT, PARCHMENT, STARLIGHT, VIOLET } from "./cloth";

/** A leather tube, 54 long about (0, 0), one rolled chart out at its top. */
const tube = (k: Kit) =>
  k.form(
    "M-5 -24V-36Q0 -39 5 -36V-24Z",
    clothFill(k, "roll", PARCHMENT, [-5, -34, 5, -26]),
    line("M-1.4 -26V-35.4Q1.6 -36.4 2 -33.6", PARCHMENT.deep, 1.3),
  ) +
  k.form(
    "M-8 -25Q0 -21.6 8 -25V22Q0 27 -8 22Z",
    clothFill(k, "tube", VIOLET, [-8, 0, 8, 0]),
    line("M-4.6 -18V18", VIOLET.light, 2, 0.8),
  ) +
  path(
    "M-9.4 -27Q0 -23 9.4 -27V-20Q0 -16 -9.4 -20Z",
    BRASS.mid,
    ' stroke-width="1.9"',
  ) +
  line("M-7.4 -23.4Q0 -20 7.4 -23.4", BRASS.lit, 1.4) +
  path(
    "M-9.4 17Q0 21 9.4 17V23.4Q0 29 -9.4 23.4Z",
    BRASS.mid,
    ' stroke-width="1.9"',
  ) +
  line("M-7.4 20.6Q0 24 7.4 20.6", BRASS.lit, 1.4) +
  group(
    dot(0, 0, 6, 6, INK) + corpsStar(4.8, STARLIGHT, NIGHT.base),
    "translate(0 -2)",
  );
const WORN: Record<RedesignView, string> = {
  down: "translate(135 116) rotate(34)",
  left: "translate(126 128) rotate(16)",
  up: "translate(100 135) rotate(-38)",
};
/** Slung across its back, over the cloak from behind. */
export const chartTube = (k: Kit, dir: RedesignView) =>
  slungProp("chart-tube", group(tube(k), WORN[dir]));
/** Its strap round the cloak. */
export const tubeStrap = (dir: RedesignView) => {
  const d = {
    down: "M130 104Q110 134 58 151",
    left: "M116 106Q104 134 62 150",
    up: "M70 104Q94 140 142 151",
  }[dir];
  return (
    line(d, INK, 6.4) + line(d, VIOLET.base, 4) + line(d, VIOLET.light, 1, 0.7)
  );
};
