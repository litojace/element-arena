import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { CREAM, LIME, STEEL } from "./cloth";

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
  top: 40,
  worked: (_, { round }, dir) =>
    PANES[dir === "left" ? "left" : "down"]
      .map(([from, to]) => {
        const pane = round.band(45, 60, from, to),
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
/** The roof over it, wider than the cab all round. */
const roof = (k: Kit) =>
  plate(
    k,
    "roof",
    "M-47 3Q-46 -5 -37 -9Q-20 -16.6 0 -16.6Q20 -16.6 37 -9Q46 -5 47 3Q46 7 38 7.4Q0 13 -38 7.4Q-46 7 -47 3Z",
    CREAM,
    {
      span: [-42, -14, 42, 8],
      rim: 1.4,
      inner:
        line("M-50 1Q0 9 50 1", CREAM.deep, 2) +
        line("M-22 -16Q-26 -6 -27 3M22 -16Q26 -6 27 3", CREAM.deep, 1.8, 0.8),
    },
  );
/** The lamp on the front of the roof, always a little on. */
const lamp = (k: Kit) =>
  softLight(k, [0, 0, 17], LIME) +
  dot(0, 0, 8.6, 8.6, INK) +
  dot(0, 0, 7, 7, CHROME.base) +
  dot(0, 0, 5.2, 5.2, INK) +
  dot(0, 0, 4.2, 4.2, LIME) +
  dot(-1.2, -1.4, 1.6, 1.4, "#ffffff");
const AT: Record<RedesignView, string> = {
  down: "translate(100 40) scale(.92)",
  left: "translate(103 39) rotate(4) scale(.92)",
  up: "translate(100 40) scale(.92)",
};
export const cab = (k: Kit, dir: RedesignView) =>
  helmet(k, dir, CAB) +
  group(
    roof(k) +
      (dir === "up"
        ? ""
        : group(
            lamp(k),
            dir === "left"
              ? "translate(-34 -3) scale(.7 1)"
              : "translate(0 -3)",
          )),
    AT[dir],
  );
