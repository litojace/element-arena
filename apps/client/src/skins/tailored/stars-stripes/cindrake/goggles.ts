import { edgeOn } from "../../props/edge-on";
import {
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK, LEATHER, STEEL } from "./cloth";

/** Racing goggles pushed up on the brow, their strap round the head. */
const LENS =
  "M-10 -5.4Q-9 -9.4 0 -9.4Q9 -9.4 10 -5.4Q11 3 6.6 6.8Q0 9.4 -6.6 6.8Q-11 3 -10 -5.4Z";
const lens = (k: Kit) =>
  k.form(
    LENS,
    k.linear(
      "rim",
      [-9, -9, 9, 8],
      [
        [0, "#ffffff"],
        [0.5, STEEL],
        [1, "#7f8399"],
      ],
    ),
    flat(
      "M-7.4 -4.4Q-6.6 -7 0 -7Q6.6 -7 7.4 -4.4Q8 2 4.8 4.8Q0 6.6 -4.8 4.8Q-8 2 -7.4 -4.4Z",
      k.linear(
        "glass",
        [0, -7, 0, 6],
        [
          [0, "#ff8a1f"],
          [1, "#ffe08a"],
        ],
      ),
    ) + line("M-4.6 1.6L.4 -5M-1 3.4L3.6 -2.6", "#ffffff", 1.7, 0.85),
  );
export const strap = (dir: RedesignView) => {
  const edges = ringEdges(
      { head: "cindrake", brow: 72, nape: 80, tall: 7, thick: 1 },
      dir,
    ),
    at = (t: number) =>
      edges(t).map(([x, y]): Pt => [
        100 + (x - 100) * (dir === "left" ? 0.94 : 0.965),
        y,
      ]);
  const band =
    path(
      `${smooth(at(0), false)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      LEATHER.base,
    ) + line(smooth(at(0.3).slice(1, -1), false), LEATHER.light, 1.2, 0.7);
  if (dir !== "up") return band;
  const [x, y] = at(0.5)[4];
  return (
    band +
    path(
      `M${x - 6} ${y - 5}H${x + 6}V${y + 5}H${x - 6}Z`,
      STEEL,
      ' stroke-width="1.8"',
    ) +
    line(`M${x} ${y - 3}V${y + 3}`, INK, 1.8)
  );
};
/** From the side: the far lens ahead, past the brow, the near one over it. */
const asideOf = (k: Kit) =>
  (
    [
      [{ at: [65.4, 68.4], turn: 30 }, 0.34],
      [{ at: [73.4, 67.4], turn: 24 }, 0.6],
    ] as const
  )
    .map(([{ at, turn }, wide]) =>
      edgeOn(
        { at: [...at], turn },
        { shape: LENS, wall: "#7f8399", face: lens(k), deep: 2.6, wide },
      ),
    )
    .join("");
/** Before the flame, which rises behind them. */
export const lenses = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  if (dir === "left") return asideOf(k);
  const bridge = "M96 65.4Q100 63 104 65.4";
  return (
    line(bridge, INK, 5) +
    line(bridge, STEEL, 2.4) +
    [87.6, 112.4]
      .map((x) => group(lens(k), `translate(${x} 66) scale(1 .88)`))
      .join("")
  );
};
