import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TailoredLayers, TailorView } from "../../types";
import { strawCap, type StrawCap } from "../props/straw";
import { INK } from "./cloth";

/**
 * A cap of straw pulled down over its own hood, whose tip comes out through
 * the tuft. (Its horn is gone: horns came to the dokkaebi with pictures of
 * Japan's oni.)
 */
const across = (points: readonly Pt[]): Pt[] =>
  points.map(([x, y]): Pt => [200 - x, y]).reverse();
const FRONT: Omit<StrawCap, "ink"> = {
  neck: [
    [91.4, 38],
    [113.6, 40],
  ],
  swell: [
    [67, 47],
    [133, 46],
  ],
  foot: [
    [51.4, 80],
    [61, 71],
    [78, 63.6],
    [100, 60.6],
    [122, 63],
    [139, 70.6],
    [148.6, 80],
  ],
  tuft: [
    [84, 30],
    [91, 22.6],
    [102, 28],
    [114, 25],
    [121, 32],
  ],
};
const CAP: Record<RedesignView, Omit<StrawCap, "ink">> = {
  down: FRONT,
  up: {
    neck: [FRONT.neck[1], FRONT.neck[0]].map(([x, y]): Pt => [200 - x, y]) as [
      Pt,
      Pt,
    ],
    swell: [
      [67, 46],
      [133, 47],
    ],
    // Above the moon on its hood.
    foot: [
      [53, 71],
      [64, 71.6],
      [82, 71],
      [100, 70.4],
      [118, 71],
      [136, 71.6],
      [147.4, 71],
    ],
    tuft: across(FRONT.tuft),
  },
  left: {
    neck: [
      [85.6, 40],
      [111, 41],
    ],
    swell: [
      [66, 50],
      [135, 49],
    ],
    foot: [
      [53, 77],
      [62, 67],
      [78, 61],
      [98, 63],
      [118, 72],
      [133, 82],
      [143.6, 92],
    ],
    tuft: [
      [77, 32],
      [85, 24],
      [98, 29],
      [111, 26],
      [119, 34],
    ],
  },
};
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  head: { over: (k) => strawCap(k, { ...CAP[dir], ink: INK }) },
});
