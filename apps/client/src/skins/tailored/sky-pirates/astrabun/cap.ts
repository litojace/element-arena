import { edgeOn, leanOf, roundShape } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, MOON, NAVY, RED, WHITE } from "./cloth";

/** The pin: a crescent moon in gold, a star in its arms. */
const moonPin =
  dot(0, 0, 9, 9, INK) +
  dot(0, 0, 7.4, 7.4, NAVY.base) +
  path(
    "M2.4 -6A6.4 6.4 0 1 0 5.8 3.4A5.2 5.2 0 0 1 2.4 -6Z",
    GOLD.mid,
    ' stroke="none"',
  ) +
  flat("M3.4 -2.6L4.2 -.8L6 0L4.2 .8L3.4 2.6L2.6 .8L.8 0L2.6 -.8Z", MOON.mid);
/** The two ends of its ribbon, hanging behind. */
const ribbons = (k: Kit) =>
  k.form(
    "M-3 0Q-9 10 -8 24L-3.6 21.6L.4 25Q2 12 2 0Z",
    clothFill(k, "r1", NAVY, [-8, 2, 2, 22]),
    line("M-8.6 19.6L1.6 20", RED.base, 2),
  ) +
  k.form(
    "M0 0Q7 9 9.6 20L4.8 19.4L1.6 23Q-1 11 -2 1Z",
    clothFill(k, "r2", NAVY, [-2, 2, 9, 20]),
    line("M.6 17.4L9 15.4", RED.base, 2),
  );
const HUNG: Partial<Record<RedesignView, string>> = {
  left: "translate(140 66) rotate(-14)",
  up: "translate(100 70)",
};
/** A round sailor's cap: a soft flat top, wider than the navy band under it. */
export const sailorCap = (k: Kit, dir: RedesignView) => {
  const edge = ringEdges(
      { head: "astrabun", brow: 62, nape: 69, tall: 0, thick: 1 },
      dir,
    )(1),
    [ax] = edge[0],
    [bx] = edge[edge.length - 1],
    m = (ax + bx) / 2;
  const up = edge.map(([x, y]): Pt => [m + (x - m) * 0.98, y - 9]);
  const [l, r] = [up[0], up[up.length - 1]],
    f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const top = `M${f(l[0], l[1])}C${f(l[0] - 11, l[1] - 1)} ${f(l[0] - 11, l[1] - 12)} ${f(l[0] + 3, l[1] - 14)}Q${f(m, (l[1] + r[1]) / 2 - 19)} ${f(r[0] - 3, r[1] - 14)}C${f(r[0] + 11, r[1] - 12)} ${f(r[0] + 11, r[1] - 1)} ${f(r[0], r[1])}${smooth([...up].reverse(), false).replace("M", "L")}Z`;
  const band = `${smooth(up, false)}L${f(...edge[edge.length - 1])}${smooth([...edge].reverse(), false).replace("M", "L")}Z`;
  const tape = smooth(
    edge.map(([x, y]): Pt => [x, y - 4.4]),
    false,
  );
  const [px, py] = edge[(edge.length - 1) / 2],
    hung = HUNG[dir];
  return (
    (hung ? group(ribbons(k), hung) : "") +
    `<g data-hat="worn">${
      k.form(
        top,
        clothFill(k, "top", WHITE, [ax, 34, bx, 58]),
        line(
          `M${f(l[0] - 2, l[1] - 6)}Q${f(m, l[1] + 2)} ${f(r[0] + 2, r[1] - 6)}`,
          WHITE.deep,
          1.5,
          0.7,
        ),
      ) +
      k.form(
        band,
        clothFill(k, "band", NAVY, [ax, 52, bx, 66]),
        line(tape, WHITE.base, 1.6),
      ) +
      (dir === "up"
        ? ""
        : dir === "left"
          ? edgeOn(
              { at: [l[0] - 0.6, l[1] + 3.4], turn: leanOf(l, edge[0]) },
              {
                shape: roundShape(8.2),
                wall: NAVY.deep,
                face: moonPin,
                deep: 2.2,
                wide: 0.5,
              },
            )
          : group(moonPin, `translate(${f(px, py - 9)}) scale(1 1)`))
    }</g>`
  );
};
