import {
  alongSpine,
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { BROCADE, INK, RED } from "./cloth";

/** Its string, from the shoulder it is slung over to the other hip. */
const SLUNG: Record<RedesignView, readonly Pt[]> = {
  down: [
    [80, 111],
    [89, 127],
    [105, 141],
    [127, 150],
  ],
  left: [
    [94, 110],
    [84, 124],
    [84, 138],
    [98, 151],
  ],
  up: [
    [120, 111],
    [111, 127],
    [95, 141],
    [73, 150],
  ],
};
/** One paper tube hung by its end from (0, 0), a gold band round each end. */
const tube = (k: Kit) =>
  k.form(
    "M-2.7 0Q0 -1.4 2.7 0V9Q0 10.6 -2.7 9Z",
    k.linear(
      "tube",
      [-2.7, 0, 2.7, 0],
      [
        [0, RED.base],
        [0.34, RED.light],
        [0.62, RED.base],
        [1, RED.deep],
      ],
    ),
    flat("M-3 1.2H3V2.8H-3ZM-3 6.8H3V8.4H-3Z", BROCADE.light),
    { extra: ' stroke-width="1.6"' },
  );
/** A string of firecrackers, unlit, tied in pairs along a cord. */
export const slungCrackers = (k: Kit, dir: RedesignView) => {
  const run = SLUNG[dir],
    cord = smooth(run, false),
    pairs = alongSpine(
      run.map(([x, y]) => [x, y, 1] as const),
      6,
      [0.08, 0.94],
    );
  return (
    line(cord, INK, 4) +
    line(cord, BROCADE.light, 1.9) +
    pairs
      .flatMap(({ x, y, dx, dy }) => {
        const along = (Math.atan2(dy, dx) * 180) / Math.PI;
        return [along - 130, along - 50].map((turn) =>
          group(
            tube(k),
            `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})`,
          ),
        );
      })
      .join("")
  );
};
