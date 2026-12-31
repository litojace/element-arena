import type { Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { browRun } from "./circlet";

/** How far round each hangs: evenly, closer to the ends in profile. */
const PLACES: Record<RedesignView, readonly number[]> = {
  down: [62, 74.6, 87.4, 100, 112.6, 125.4, 138],
  left: [68, 79, 90, 101, 112, 123, 134],
  up: [62, 74.6, 87.4, 100, 112.6, 125.4, 138],
};
/** A row of things hung along the brow's line, `piece` drawn at each place. */
export const browBeads = (
  dir: RedesignView,
  lift: number,
  piece: (at: Pt, i: number) => string,
) => {
  const run = browRun(dir, lift);
  return PLACES[dir]
    .map((x, i) => {
      const next = Math.max(
          1,
          run.findIndex(([ahead]) => ahead >= x),
        ),
        [a, b] = [run[next - 1], run[next]],
        t = (x - a[0]) / (b[0] - a[0]);
      return piece([x, a[1] + (b[1] - a[1]) * t], i);
    })
    .join("");
};
