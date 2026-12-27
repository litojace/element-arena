import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { LIME, LIME_PAINT, STEEL } from "./cloth";

const GLASS = "#a9d8ec";
/** Its windows, between the posts. */
const PANES = {
  down: [
    [-0.86, -0.52],
    [-0.4, 0.4],
    [0.52, 0.86],
  ],
  left: [
    [-0.9, -0.3],
    [-0.16, 0.36],
    [0.5, 0.9],
  ],
} as const;
const CAB: Helmet = {
  head: "wombolder",
  paint: STEEL,
  brow: 66,
  nape: 76,
  top: 30,
  worked: (_, { round }, dir) =>
    PANES[dir === "left" ? "left" : "down"]
      .map(([from, to]) => {
        const pane = round.band(43, 62, from, to),
          { x, y } = round.spot(from + (to - from) * 0.36, 54);
        return (
          line(pane, INK, 3.4) +
          flat(pane, GLASS) +
          line(
            `M${(x - 2).toFixed(1)} ${(y + 3).toFixed(1)}l4.4 -6`,
            "#ffffff",
            2,
            0.95,
          )
        );
      })
      .join(""),
};
/** The flat roof on it, no wider than the cab, its front edge on (-34, 0). */
const roof = (k: Kit) =>
  plate(
    k,
    "roof",
    "M-37 5Q-38.6 -1 -36 -6Q-34.6 -9 -30 -9.6Q0 -12.4 30 -9.6Q34.6 -9 36 -6Q38.6 -1 37 5Q0 10 -37 5Z",
    LIME_PAINT,
    {
      span: [-34, -10, 34, 6],
      rim: 1.4,
      inner:
        line("M-40 .4Q0 5.4 40 .4", LIME_PAINT.deep, 2) +
        line("M-17 -13V1.6M17 -13V1.6", LIME_PAINT.deep, 1.8, 0.8),
    },
  );
/** The lamp, always a little on, on the small bracket that carries it. */
const lamp = (k: Kit, wide: number) =>
  line("M0 9V3", INK, 7) +
  line("M0 9V3", CHROME.base, 3.8) +
  softLight(k, [0, -4, 11], LIME) +
  group(
    dot(0, 0, 7.6, 7.6, INK) +
      dot(0, 0, 6, 6, CHROME.base) +
      dot(0, 0, 4.6, 4.6, INK) +
      dot(0, 0, 3.7, 3.7, LIME) +
      dot(-1.1, -1.2, 1.4, 1.2, "#ffffff"),
    `translate(0 -4) scale(${wide} 1)`,
  );
const AT: Record<RedesignView, string> = {
  down: "translate(100 36)",
  left: "translate(102 37) rotate(4)",
  up: "translate(100 36)",
};
export const cab = (k: Kit, dir: RedesignView) => {
  const lit =
    dir === "left"
      ? group(lamp(k, 0.7), "translate(-26 -13) scale(.9)")
      : group(lamp(k, 1), "translate(0 -14) scale(.9)");
  return (
    helmet(k, dir, CAB) + group((dir === "up" ? "" : lit) + roof(k), AT[dir])
  );
};
