import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { flying } from "../../ribbon";
import { headPast } from "../../round-head";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { peony } from "../props/peony";
import { plumBlossom } from "../props/plum";
import { GOLD, INK, JADE } from "./cloth";

/**
 * "Hwarang" are the flower youths: a gold cord round the brow, a peony and
 * azaleas by one horn, and two jade ribbons behind them. The fire on its head
 * burns up through the ring.
 */
const ROUND_BROW: Record<RedesignView, readonly Pt[]> = {
  down: [
    [50, 79],
    [78, 69.4],
    [100, 68],
    [122, 69.4],
    [150, 79],
  ],
  left: [
    [50, 77],
    [80, 70],
    [102, 70.4],
    [124, 74],
    [150, 85],
  ],
  up: [
    [50, 75],
    [78, 85.6],
    [100, 87],
    [122, 85.6],
    [150, 75],
  ],
};
const AZALEA = { petal: "#ff8fb4", lit: "#ffe0ea", heart: "#b52a62" };
/** Where the great flower is, and the small ones beside it. */
const SPRAY: Record<
  RedesignView,
  { at: Pt; size: number; small: readonly (readonly [Pt, number])[] }
> = {
  down: {
    at: [70, 69],
    size: 1,
    small: [
      [[86.6, 69.6], 6],
      [[97.4, 67.6], 4.6],
      [[106, 67.8], 3.4],
    ],
  },
  left: {
    at: [111, 67],
    size: 1,
    small: [
      [[95, 71], 6],
      [[84.6, 70], 4.6],
      [[76, 71], 3.4],
    ],
  },
  up: {
    at: [131, 78],
    size: 0.94,
    small: [
      [[115.6, 85.6], 5.6],
      [[104.6, 87.4], 4.2],
    ],
  },
};
const leaves = (ink: string) =>
  path(
    "M-6 4Q-17 2 -20 10Q-11 15 -3 8ZM4 -6Q9 -17 18 -16Q17 -6 8 -1ZM-4 -6Q-10 -15 -18 -13Q-16 -4 -8 -1Z",
    "#3d9a68",
    ` stroke="${ink}" stroke-width="1.6"`,
  ) + line("M-7 6.4L-16 9.4M7 -5L14.6 -13M-7 -4L-14 -10", "#a6e8b4", 1, 0.9);
/** The ribbons, from under the flowers. */
const RIBBONS: Record<RedesignView, readonly (readonly Pt[])[]> = {
  down: [
    [
      [64, 74],
      [55, 86],
      [51, 99],
      [44, 110],
    ],
    [
      [68, 76],
      [61, 88],
      [60, 100],
      [55, 112],
    ],
  ],
  left: [
    [
      [114, 72],
      [122, 84],
      [122, 98],
      [128, 110],
    ],
    [
      [109, 74],
      [113, 88],
      [111, 100],
      [114, 113],
    ],
  ],
  up: [
    [
      [132, 82],
      [139, 94],
      [139, 106],
      [145, 116],
    ],
    [
      [127, 84],
      [129, 97],
      [126, 108],
      [129, 118],
    ],
  ],
};
const garland = (k: Kit, dir: RedesignView) => {
  const cord = smooth(ROUND_BROW[dir], false),
    { at, size, small } = SPRAY[dir];
  return (
    k.cut(line(cord, INK, 6.6), headPast(dir, 3)) +
    k.cut(
      line(cord, GOLD.base, 3.8) + line(cord, GOLD.lit, 1.2),
      headPast(dir, 1.3),
    ) +
    RIBBONS[dir]
      .map((run, i) => flying(k, `ribbon${i}`, run, [5, 8], JADE))
      .join("") +
    small
      .map(
        ([spot, r], i) =>
          dot(spot[0], spot[1], r + 1.8, r + 1.8, INK) +
          plumBlossom(spot, r, AZALEA, i * 30),
      )
      .join("") +
    group(
      leaves(INK) + dot(0, 0, 12.4, 12.4, INK) + peony(k, 11.6),
      `translate(${at.join(" ")}) scale(${size})`,
    )
  );
};
export const flowers = ({ dir }: TailorView): TailoredLayers => ({
  // On the hat's layer, which stays with the head: the flame's own sways.
  hat: { over: (k) => garland(k, dir) },
});
