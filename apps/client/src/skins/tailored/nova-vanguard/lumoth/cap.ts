import { edgeOn, leanOf, roundShape } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { corpsStar } from "../kit/light";
import { BRASS, CREAM, INK, LAMP, TEAL } from "./cloth";

const badge =
  dot(0, 0, 7.6, 7.6, INK) +
  dot(0, 0, 6.2, 6.2, BRASS.mid) +
  corpsStar(4.8, LAMP, TEAL.deep);
/** A keeper's round cap: an upright band, a soft flat top a little wider, a short bill. */
export const keepersCap = (k: Kit, dir: RedesignView) => {
  const edge = ringEdges(
    { head: "lumoth", brow: 63, nape: 67, tall: 0, thick: 0 },
    dir,
  )(1);
  const [[ax, ay]] = edge,
    [bx, by] = edge[edge.length - 1],
    mid = (ax + bx) / 2,
    half = (bx - ax) / 2,
    side = dir === "left";
  const up = (share: number, tall: number): Pt => [
    mid + half * share,
    64 - tall,
  ];
  const f = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const foot = smooth([...edge].reverse(), false).replace("M", "L");
  const band = `M${ax} ${ay}L${f(up(-0.95, 11))}Q${f(up(0, 5))} ${f(up(0.95, 11))}L${bx} ${by}${foot}Z`;
  const crown = `M${f(up(-0.95, 10))}Q${f(up(-1.16, 15))} ${f(up(-0.98, 19))}Q${f(up(-0.6, 26))} ${f(up(0, 26.4))}Q${f(up(0.6, 26))} ${f(up(0.98, 19))}Q${f(up(1.16, 15))} ${f(up(0.95, 10))}Q${f(up(0, 3))} ${f(up(-0.95, 10))}Z`;
  const cord = smooth(
    edge.map(([x, y]): Pt => [x, y - 2.4]),
    false,
  );
  const bill = side
    ? `M${f([ax + 16, ay + 0.6])}Q${f([ax + 2, ay - 3])} ${f([ax - 9, ay + 2.4])}Q${f([ax - 11, ay + 6])} ${f([ax - 5, ay + 6])}Q${f([ax + 8, ay + 4.4])} ${f([ax + 16, ay + 0.6])}Z`
    : `M${f([mid - 25, edge[2][1] - 0.4])}Q${f([mid, edge[4][1] + 2.4])} ${f([mid + 25, edge[6][1] - 0.4])}Q${f([mid + 22, edge[4][1] + 6])} ${f([mid, edge[4][1] + 7])}Q${f([mid - 22, edge[4][1] + 6])} ${f([mid - 25, edge[2][1] - 0.4])}Z`;
  return `<g data-hat="worn">${
    k.form(
      crown,
      clothFill(k, "crown", CREAM, [ax, 40, bx, 58]),
      line(
        `M${f(up(-0.86, 19))}Q${f(up(0, 13))} ${f(up(0.86, 19))}`,
        CREAM.deep,
        1.3,
        0.8,
      ) +
        dot(...up(0, 24.6), 4.6, 2.4, INK) +
        dot(...up(0, 24.8), 3.2, 1.5, BRASS.mid),
    ) +
    k.form(
      band,
      clothFill(k, "band", TEAL, [ax, 54, bx, 66]),
      flat(`M${ax - 6} 40H${bx + 6}V57H${ax - 6}Z`, TEAL.deep, 0.35),
    ) +
    line(cord, BRASS.deep, 4) +
    line(cord, BRASS.mid, 2.6) +
    line(cord, BRASS.lit, 0.9, 0.9) +
    (dir === "up"
      ? ""
      : k.form(
          bill,
          k.linear(
            "bill",
            [0, 62, 0, 74],
            [
              [0, TEAL.light],
              [0.4, TEAL.base],
              [1, TEAL.deep],
            ],
          ),
          "",
        ) +
        (side
          ? edgeOn(
              {
                at: [ax + 0.6, ay - 5.4],
                turn: leanOf(up(-0.95, 11), edge[0]),
              },
              {
                shape: roundShape(6.9),
                wall: BRASS.deep,
                face: badge,
                deep: 2.2,
                wide: 0.5,
              },
            )
          : group(badge, `translate(${mid} 58)`)))
  }</g>`;
};
