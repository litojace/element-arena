import { edgeOn, leanOf } from "../../props/edge-on";
import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { capBill } from "../../stars-stripes/props/cap-bill";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { braid, GOLD } from "../kit/gold";
import { INK, SLATE, VISOR, WHITE } from "./cloth";

/** The ship itself for a badge: a balloon in gold, and the car under it. */
const BALLOON = "M-10 -2Q-7 -9 0 -9Q8 -9 11 -2Q7 4.6 0 4.6Q-7 4.6 -10 -2Z";
const badge =
  path("M-3 6H3L2.4 10H-2.4Z", GOLD.mid, ' stroke-width="1.6"') +
  line("M-4 3L-2 6.4M4 3L2 6.4", INK, 1.6) +
  path(BALLOON, GOLD.mid, ' stroke-width="1.8"') +
  line("M-3.4 -7.6Q-6 -2 -3.4 3.4M3.8 -7.6Q6.4 -2 3.8 3.4", GOLD.deep, 1.2) +
  line("M-7 -4Q-4 -7 0 -7", GOLD.lit, 1.5);
/** A captain's peaked cap: a dark band, and a white crown wider than it. */
export const captainsCap = (k: Kit, dir: RedesignView) => {
  const edge = ringEdges(
    { head: "terradon", brow: 66, nape: 71, tall: 0, thick: 1 },
    dir,
  )(1);
  const [ax] = edge[0],
    [bx, by] = edge[edge.length - 1],
    m = (ax + bx) / 2,
    half = (bx - ax) / 2,
    side = dir === "left";
  const f = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const TALL = 12;
  const up = edge.map(([x, y]): Pt => [m + (x - m) * 0.97, y - TALL]);
  const band = `${smooth(up, false)}L${f([bx, by])}${smooth([...edge].reverse(), false).replace("M", "L")}Z`;
  // Stiffened, it stands higher over the brow, and flat across the top.
  const [front, back] = side ? [20, 13] : [17, 17];
  const l = up[0],
    r = up[up.length - 1];
  const crown = `M${f(l)}C${f([l[0] - 15, l[1] - 2])} ${f([l[0] - 17, l[1] - front * 0.62])} ${f([l[0] - 6, l[1] - front * 0.86])}Q${f([m - half * 0.5, l[1] - front - 5])} ${f([m, (l[1] - front + r[1] - back) / 2 - 5])}Q${f([m + half * 0.5, r[1] - back - 5])} ${f([r[0] + 6, r[1] - back * 0.86])}C${f([r[0] + 17, r[1] - back * 0.62])} ${f([r[0] + 15, r[1] - 2])} ${f(r)}${smooth([...up].reverse(), false).replace("M", "L")}Z`;
  const cord = smooth(
    edge.map(([x, y]): Pt => [x, y - 2.6]),
    false,
  );
  const [px, py] = edge[side ? 0 : (edge.length - 1) / 2];
  return `<g data-hat="worn">${
    k.form(
      crown,
      clothFill(k, "crown", WHITE, [ax - 6, 32, bx, 58]),
      line(
        `M${f([l[0] - 5, l[1] - front * 0.5])}Q${f([m, l[1] + 3])} ${f([r[0] + 5, r[1] - back * 0.5])}`,
        WHITE.deep,
        1.5,
        0.7,
      ),
    ) +
    k.form(
      band,
      clothFill(k, "band", SLATE, [ax, 52, bx, 68]),
      dir === "up" ? "" : braid(cord, 3),
    ) +
    capBill(k, dir, { edge }, { cloth: VISOR, long: 19 }) +
    (dir === "up"
      ? group(
          dot(0, 0, 3.6, 3.6, INK) + dot(0, 0, 2.4, 2.4, GOLD.mid),
          `translate(${px} ${py - 6})`,
        )
      : side
        ? edgeOn(
            { at: [px, py - 13], turn: leanOf(l, edge[0]) },
            {
              shape: BALLOON,
              wall: GOLD.deep,
              face: badge,
              deep: 2.2,
              wide: 0.5,
            },
          )
        : group(badge, `translate(${px} ${py - 14}) scale(1.14)`))
  }</g>`;
};
