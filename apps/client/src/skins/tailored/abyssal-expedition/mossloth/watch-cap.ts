import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { domeOf } from "../props/dome";
import { INK, KNIT } from "./cloth";

const TOP = 41;
/** A sailor's knit cap, ribbed, its edge rolled up. */
export const watchCap = (k: Kit, dir: RedesignView) => {
  const { middle, half, shape, rib, rim } = domeOf(dir, {
    head: "mossloth",
    brow: 67,
    nape: 72,
    top: TOP,
    past: 0.6,
    round: 3,
  });
  const roll = rim(2);
  return `<g data-hat="worn">${
    k.form(
      shape,
      clothFill(k, "cap", KNIT, [middle - half, TOP, middle + half, 72]),
      line(
        [-0.95, -0.68, -0.4, -0.13, 0.13, 0.4, 0.68, 0.95].map(rib).join(""),
        KNIT.deep,
        1.6,
        0.6,
      ) + line([-0.54, -0.27, 0].map(rib).join(""), KNIT.light, 1.2, 0.5),
    ) +
    line(roll, INK, 13) +
    line(roll, KNIT.base, 9.4) +
    line(rim(0), KNIT.deep, 2.4, 0.5) +
    `<path d="${roll}" fill="none" stroke="${KNIT.deep}" stroke-width="9" stroke-dasharray="1.3 3.4" opacity=".6"/>` +
    line(rim(4.8), KNIT.light, 1.4, 0.8)
  }</g>`;
};
