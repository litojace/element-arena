import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { domeOf, type DomeCut } from "../props/dome";
import { scallops } from "../props/scallops";
import { GAUZE, INK, PINK } from "./cloth";

/** The four rings every moon jelly carries in its bell, seen from the side. */
const RINGS = (
  [
    [-11, 1, 5, 4.4],
    [11, 1, 5, 4.4],
    [0, -5.6, 5.4, 3.4],
    [0, 6, 6, 4.6],
  ] as const
)
  .map(
    ([x, y, rx, ry]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#ffffff" stroke-width="4.4"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${PINK}" stroke-width="2.5"/>`,
  )
  .join("");
const TOP = 41;
const CUT: DomeCut = {
  head: "glacelle",
  brow: 66,
  nape: 72,
  top: TOP,
  past: 2.6,
  round: 4,
};
/** A jelly's bell: round and high on the skull, its frill over the brow. */
export const bellCap = (k: Kit, dir: RedesignView) => {
  const { edge, middle: m, half, shape, rib } = domeOf(dir, CUT);
  return `<g data-hat="worn">${
    path(
      scallops(edge, 9, 6),
      GAUZE.base,
      ` stroke="${INK}" stroke-width="2"`,
    ) +
    k.form(
      shape,
      clothFill(k, "bell", GAUZE, [m - half, TOP, m + half, 72]),
      line([-1, -0.5, 0.5, 1].map(rib).join(""), GAUZE.deep, 1.3, 0.5) +
        group(
          softLight(k, [0, 0, 22], "#ff86c0") + RINGS,
          `translate(${dir === "left" ? m - 6 : m} ${TOP + 13}) scale(${dir === "left" ? 0.86 : 1} .84)`,
        ) +
        flat(
          `M${m - half * 0.76} ${TOP + 13}Q${m - half * 0.6} ${TOP + 5} ${m - half * 0.2} ${TOP + 3}Q${m - half * 0.5} ${TOP + 8} ${m - half * 0.62} ${TOP + 15}Z`,
          "#ffffff",
          0.85,
        ),
    ) +
    edge
      .slice(1, -1)
      .map(([x, y]) => dot(x, y + 3, 1.1, 1.1, "#ffffff"))
      .join("")
  }</g>`;
};
