import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  blossom,
  bud,
  twig,
  youngLeaf,
  type Blossom,
} from "../../props/apricot-blossom";
import { woundCloth, type WoundBand } from "../../props/wound-cloth";
import type { TailoredLayers, TailorView } from "../../types";

/** Spring in the South: a red khăn vấn, and a spray of yellow apricot on it. */
const RED = {
  lit: "#ff8a72",
  base: "#c81e30",
  deep: "#6e0a1c",
  ink: "#4a0612",
};
/** Cut for its own loaf of a head. */
const CLOTH: Record<RedesignView, Omit<WoundBand, "turns" | "tones">> = {
  down: {
    outer: [
      [60.6, 77],
      [62, 67],
      [76, 57],
      [100, 53.4],
      [124, 57],
      [138, 67],
      [139.4, 77],
    ],
    inner: [
      [59.6, 80.6],
      [66, 75.4],
      [80, 70],
      [100, 68],
      [120, 70],
      [134, 75.4],
      [140.4, 80.6],
    ],
    crossed: 3,
  },
  left: {
    outer: [
      [71, 65],
      [79, 58],
      [94, 53.6],
      [111, 55],
      [125, 65],
      [131, 78],
      [129.6, 88],
    ],
    inner: [
      [71, 65],
      [80, 69],
      [95, 67],
      [109, 69.6],
      [120, 76.4],
      [126.6, 83],
      [129.6, 88],
    ],
  },
  up: {
    outer: [
      [58.6, 72],
      [63, 63],
      [78, 58],
      [100, 56.4],
      [122, 58],
      [137, 63],
      [141.4, 72],
    ],
    inner: [
      [58.6, 72],
      [64, 77],
      [80, 81],
      [100, 82.4],
      [120, 81],
      [136, 77],
      [141.4, 72],
    ],
  },
};
interface Spray {
  twigs: string;
  leaves: readonly (readonly [Pt, number])[];
  buds: readonly Pt[];
  blossoms: readonly Blossom[];
}
const FRONT: Spray = {
  twigs: "M76 57Q88 44 101 42Q118 38 128 22M101 42Q92 32 80 27",
  leaves: [
    [[118, 36], 74],
    [[90, 32], -20],
  ],
  buds: [
    [129, 18],
    [77, 24],
  ],
  blossoms: [
    { at: [81, 50], size: 0.92, turn: 12 },
    { at: [121, 49], size: 0.98, turn: -20 },
    { at: [101, 38], size: 1.3, turn: 4 },
  ],
};
const SPRAY: Record<RedesignView, Spray> = {
  down: FRONT,
  left: {
    twigs: "M76 55Q88 44 98 41Q113 37 122 23M98 41Q91 31 80 27",
    leaves: [
      [[113, 35], 74],
      [[89, 31], -20],
    ],
    buds: [
      [123, 19],
      [77, 24],
    ],
    blossoms: [
      { at: [81, 51], size: 0.86, turn: 12 },
      { at: [109, 47], size: 0.8, turn: -20 },
      { at: [96, 37], size: 1.2, turn: 4 },
    ],
  },
  up: {
    twigs: "M124 60Q112 44 99 42Q82 38 72 22M99 42Q108 32 120 27",
    leaves: [
      [[82, 36], -74],
      [[110, 32], 20],
    ],
    buds: [
      [71, 18],
      [123, 24],
    ],
    blossoms: [
      { at: [119, 50], size: 0.92, turn: -12 },
      { at: [79, 49], size: 0.98, turn: 20 },
      { at: [99, 38], size: 1.3, turn: -4 },
    ],
  },
};
export const headwear = ({ dir }: TailorView): TailoredLayers => {
  const { twigs, leaves, buds, blossoms } = SPRAY[dir];
  return {
    head: {
      over: (k) =>
        woundCloth(k, "khanvan", { ...CLOTH[dir], turns: 4, tones: RED }),
    },
    flame: {
      over: (k) =>
        twig(twigs) +
        leaves.map(([at, turn]) => youngLeaf(at, turn)).join("") +
        buds.map((at) => bud(at)).join("") +
        blossoms.map((b, i) => blossom(k, b, i)).join(""),
    },
  };
};
