import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { browBand } from "../../neon-campus/props/brow-band";
import type { Kit } from "../../types";
import { STEEL } from "../props/metal";
import { INK, YELLOW } from "./cloth";

/** A diver's round faceplate, its welding glass dark, swung up off the eyes. */
const plate = (k: Kit) =>
  k.form(
    "M-23 6Q-26 -14 -14 -21Q0 -27 14 -21Q26 -14 23 6Q12 11 0 11Q-12 11 -23 6Z",
    clothFill(k, "plate", STEEL, [-20, -20, 22, 10]),
    line("M-23 3Q0 11 23 3", STEEL.deep, 1.5, 0.8),
  ) +
  dot(0, -7, 13.4, 11.6, INK) +
  dot(0, -7, 11.8, 10, YELLOW.base) +
  dot(0, -7, 9.4, 7.8, INK) +
  dot(
    0,
    -7,
    8.2,
    6.6,
    k.linear(
      "weldglass",
      [-6, -12, 6, -1],
      [
        [0, "#3f9a86"],
        [0.5, "#14524f"],
        [1, "#082a33"],
      ],
    ),
  ) +
  line("M-5 -7.6Q-3.4 -10.8 .4 -11.4", "#d8fff2", 1.6, 0.9) +
  [
    [-18.6, -8],
    [18.6, -8],
    [-15, 4.4],
    [15, 4.4],
  ]
    .map(
      ([x, y]) => dot(x, y, 2.2, 2.2, INK) + dot(x, y, 1.3, 1.3, STEEL.light),
    )
    .join("");
/** Where it turns, at each temple. */
const hinge = (x: number, y: number, wide: number) =>
  group(
    path("M-5.4 -6H5.4Q7 0 5.4 6H-5.4Q-7 0 -5.4 -6Z", YELLOW.base) +
      dot(0, 0, 2.4, 2.4, INK) +
      dot(0, 0, 1.4, 1.4, STEEL.light),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
export const faceplate = (k: Kit, dir: RedesignView) => {
  const strap = browBand(k, dir, {
    head: "voltkit",
    brow: 68,
    nape: 76,
    tall: 7,
    thick: 1,
    cloth: YELLOW,
  });
  if (dir === "up") return strap;
  return dir === "left"
    ? strap +
        group(plate(k), "translate(77 57) rotate(-14) scale(.62 1)") +
        hinge(97, 66, 0.9)
    : strap +
        group(plate(k), "translate(100 57)") +
        hinge(68, 63, 0.6) +
        hinge(132, 63, 0.6);
};
