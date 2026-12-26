import { group, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { twistedCord } from "../../edging";
import { clothFill } from "../../fabric";
import { MIDDLE, ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK, RED, WHITE } from "./cloth";

const RING = {
  head: "astrabun",
  brow: 66,
  nape: 71,
  tall: 0,
  thick: 1,
} as const;
/** The cord is as thick as this leaves room for inside the head's outline. */
const CLOSE = 0.955;
/** Tied on its left, over the ear: the two ends stand up from the knot. */
const KNOT: Record<RedesignView, number> = { down: 7, left: MIDDLE, up: 1 };
/** A cotton towel twisted into a rope and tied round the brow. */
export const headband = (k: Kit, dir: RedesignView) => {
  const run = ringEdges(
      RING,
      dir,
    )(1).map(([px, py]): Pt => [100 + (px - 100) * CLOSE, py]),
    [x, y]: Pt = run[KNOT[dir]],
    way = dir === "up" ? -1 : 1;
  const end = (name: string, turn: number) =>
    group(
      path(
        "M-1.6 0Q-6 -8 -4.6 -14Q0 -16.4 4.6 -13Q5 -6 1.6 0Z",
        clothFill(k, name, WHITE, [-5, -12, 5, -4]),
        ' stroke-width="1.8"',
      ),
      `rotate(${turn * way})`,
    );
  return (
    twistedCord(run, 6.6, [WHITE.base, RED.base, INK], 12) +
    group(
      end("enda", 62) +
        end("endb", 8) +
        path(
          "M-5 -3Q0 -6.6 5 -3Q6.4 1 4.4 4.4Q0 6.6 -4.4 4.4Q-6.4 1 -5 -3Z",
          clothFill(k, "knot", WHITE, [-5, -4, 5, 5]),
          ' stroke-width="1.8"',
        ),
      `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
    )
  );
};
