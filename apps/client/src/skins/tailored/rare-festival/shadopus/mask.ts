import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { GEM, GOLD, INK } from "./cloth";

/**
 * A masquerade half mask on its own blindfold: gilt, swept up at the temples,
 * a cut stone between the eyes. It lies on the head's layer, so its eyes show
 * through it.
 */
const FRONT =
    "M100 87Q92 80 80 80.6Q68 81 58.6 73Q59 91 66 101Q74 109.6 86 107.4Q95 105.6 100 98.6Q105 105.6 114 107.4Q126 109.6 134 101Q141 91 141.4 73Q132 81 120 80.6Q108 80 100 87Z",
  SIDE =
    "M61 88Q68 80.6 80 80.4Q94 80 105 71Q104 90 95 101Q86 109.6 74.6 107.6Q65 106 60.4 98Z";
const gilt = (k: Kit, d: string, from: number, to: number) =>
  k.form(
    d,
    k.linear(
      "gilt",
      [from, 78, to, 108],
      [
        [0, GOLD.light],
        [0.4, GOLD.base],
        [1, GOLD.deep],
      ],
    ),
    line(d, GOLD.deep, 5) + line(d, GOLD.light, 2.6),
  );
/** An eye hole: the dark of the blindfold behind the gilt, its rim bright. */
const hole = (x: number, wide: number) =>
  dot(x, 95, wide + 1.6, 12, GOLD.light) + dot(x, 95.4, wide, 10.6, INK);
const stone =
  dot(0, 0, 4.6, 5.6, INK) +
  dot(0, 0, 3.2, 4.2, GEM.mid) +
  flat("M-2.6 -1Q0 -5 2 -2.6Q0 -1.6 -1.4 1Z", GEM.lit) +
  flat("M-1.6 3Q1 3.6 2.6 .4Q2 4 0 4.2Z", GEM.deep);
const pearl = (x: number, y: number) =>
  dot(x, y, 2.4, 2.4, INK) + dot(x, y, 1.5, 1.5, "#fff6fb");
export const mask = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  if (dir === "left")
    return (
      gilt(k, SIDE, 60, 106) +
      hole(79, 13) +
      pearl(101.4, 80) +
      group(stone, "translate(60.6 90) scale(.7 1)")
    );
  return (
    gilt(k, FRONT, 60, 140) +
    hole(81, 13.4) +
    hole(119, 13.4) +
    pearl(62.6, 80.4) +
    pearl(137.4, 80.4) +
    group(stone, "translate(100 90)")
  );
};
