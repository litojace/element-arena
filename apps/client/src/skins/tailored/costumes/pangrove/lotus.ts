import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { leafHat, lotusStem, type LeafHat } from "../../props/lotus-pond";
import type { TailoredLayers, TailorView } from "../../types";

/** A child of the lotus fields: the leaf for the sun, a flower to take home. */
const HAT: Record<RedesignView, LeafHat> = {
  down: {
    crown: [100, 40],
    back: [
      [34, 68],
      [46, 55],
      [67, 44],
      [100, 39],
      [133, 44],
      [154, 55],
      [166, 68],
    ],
    brim: [
      [166, 68],
      [154, 65],
      [142, 71],
      [128, 67],
      [114, 74],
      [100, 68],
      [86, 74],
      [72, 67],
      [58, 71],
      [46, 65],
      [34, 68],
    ],
  },
  left: {
    crown: [98, 40],
    back: [
      [37, 65],
      [49, 53],
      [69, 43],
      [98, 39],
      [129, 45],
      [150, 57],
      [161, 72],
    ],
    brim: [
      [161, 72],
      [149, 69],
      [138, 75],
      [124, 69],
      [111, 75],
      [97, 68],
      [84, 74],
      [71, 67],
      [59, 71],
      [48, 64],
      [37, 65],
    ],
  },
  up: {
    crown: [100, 40],
    back: [
      [34, 71],
      [46, 56],
      [67, 45],
      [100, 39],
      [133, 45],
      [154, 56],
      [166, 71],
    ],
    brim: [
      [166, 71],
      [154, 69],
      [142, 76],
      [128, 73],
      [114, 81],
      [100, 76],
      [86, 81],
      [72, 73],
      [58, 76],
      [46, 69],
      [34, 71],
    ],
  },
};
const FLOWER: Record<RedesignView, { foot: Pt; tip: Pt }> = {
  down: { foot: [138.6, 165], tip: [168, 116] },
  left: { foot: [104, 160], tip: [38, 134] },
  up: { foot: [61.4, 165], tip: [32, 116] },
};
export const lotus = ({ dir }: TailorView): TailoredLayers => ({
  flame: { over: (k) => leafHat(k, HAT[dir]) },
  [dir === "up" ? "armL" : "armR"]: {
    under: (k: never) => lotusStem(k, FLOWER[dir].foot, FLOWER[dir].tip, 1.05),
  },
});
