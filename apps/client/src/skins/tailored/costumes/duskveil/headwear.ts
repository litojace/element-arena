import type { RedesignView } from "../../../../champion-redesign/registry";
import { woundCloth, type WoundBand } from "../../props/wound-cloth";
import type { TailoredLayers, TailorView } from "../../types";

/**
 * A khăn đóng, the turban a man wears with the áo the, wound round the hood
 * over the dark it looks out of; the hood's tip comes up through it.
 */
const SILK = {
  lit: "#6f66a8",
  base: "#352c5c",
  deep: "#191230",
  ink: "#0f0a20",
};
const TURBAN: Record<RedesignView, WoundBand> = {
  down: {
    outer: [
      [56, 80],
      [59, 65],
      [78, 48],
      [101, 42],
      [124, 48],
      [142, 65],
      [147, 80],
    ],
    inner: [
      [59, 82],
      [69, 71],
      [84, 64.6],
      [101, 62.4],
      [118, 64.6],
      [133, 71],
      [144, 82],
    ],
    turns: 5,
    tones: SILK,
    crossed: 3,
  },
  left: {
    outer: [
      [57, 76],
      [61, 62],
      [84, 46],
      [112, 45],
      [134, 61],
      [141, 83],
    ],
    inner: [
      [59, 78],
      [70, 68],
      [91, 62],
      [113, 65],
      [130, 74],
      [139, 86],
    ],
    turns: 5,
    tones: SILK,
  },
  up: {
    outer: [
      [53, 80],
      [58, 65],
      [76, 48],
      [99, 42],
      [122, 48],
      [141, 65],
      [144, 80],
    ],
    inner: [
      [56, 83],
      [67, 74],
      [83, 69],
      [99, 67],
      [117, 69],
      [131, 74],
      [141, 83],
    ],
    turns: 5,
    tones: SILK,
  },
};
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  head: { over: (k) => woundCloth(k, "turban", TURBAN[dir]) },
});
