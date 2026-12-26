import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { domeOf, type DomeCut } from "../props/dome";
import { BRASS } from "../props/metal";
import { INK } from "./cloth";

/** The lookout's glass dome, standing on a riveted ring round the crown. */
const TOP = 25;
const CUT: DomeCut = {
  head: "shadopus",
  brow: 57,
  nape: 60,
  top: TOP,
  past: 0,
  round: 7,
};
export const lookoutDome = (k: Kit, dir: RedesignView) => {
  const { edge, middle: m, half, shape, rim } = domeOf(dir, CUT);
  const [, ay] = edge[0];
  const ribs = `M${m} ${TOP}V60M${m} ${TOP}Q${m - half * 0.72} ${TOP + 6} ${m - half * 0.62} 60M${m} ${TOP}Q${m + half * 0.72} ${TOP + 6} ${m + half * 0.62} 60`;
  return `<g data-hat="worn">${
    k.form(
      shape,
      k.linear(
        "dome",
        [m - half, TOP, m + half, 58],
        [
          [0, "#f2ffff"],
          [0.35, "#b9eef0"],
          [0.75, "#6cc4cc"],
          [1, "#3f97a6"],
        ],
      ),
      flat(
        `M${m - half * 0.8} ${ay - 8}Q${m - half * 0.78} ${TOP + 9} ${m - half * 0.2} ${TOP + 5}Q${m - half * 0.56} ${TOP + 14} ${m - half * 0.58} ${ay - 7}Z`,
        "#ffffff",
        0.85,
      ) +
        // Its brass ribs, meeting at the top.
        line(ribs, INK, 4.2) +
        line(ribs, BRASS.base, 2),
    ) +
    dot(m, TOP - 0.6, 4.2, 3.4, INK) +
    dot(m, TOP - 0.8, 2.8, 2, BRASS.base) +
    line(rim(1.6), INK, 11) +
    line(rim(1.6), BRASS.base, 7.4) +
    line(rim(3.8), BRASS.light, 1.3, 0.9) +
    line(rim(-0.8), BRASS.deep, 1.3, 0.8) +
    edge
      .slice(1, -1)
      .map(
        ([x, y]) =>
          dot(x, y - 1.6, 1.9, 1.9, INK) +
          dot(x, y - 1.6, 1.1, 1.1, BRASS.light),
      )
      .join("")
  }</g>`;
};
