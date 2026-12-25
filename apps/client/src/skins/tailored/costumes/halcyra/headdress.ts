import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  bronzeBand,
  lacBird,
  plumes,
  type BronzeBand,
  type Plume,
} from "../../props/drum-feathers";
import type { TailoredLayers, TailorView } from "../../types";

/** Plumes before its own crest, and a Lạc bird of bronze over the brow. */
const FRONT: readonly Plume[] = [
  { root: [76, 66], lean: -25, long: 44 },
  { root: [87, 62], lean: -11, long: 54 },
  { root: [113, 62], lean: 11, long: 54 },
  { root: [124, 66], lean: 25, long: 44 },
];
const PLUMES: Record<RedesignView, readonly Plume[]> = {
  down: FRONT,
  left: [
    { root: [92, 61], lean: 3, long: 54 },
    { root: [103, 61], lean: 15, long: 54 },
    { root: [114, 63], lean: 28, long: 48 },
  ],
  up: FRONT,
};
/** Behind the head there is only the band. */
const BIRD: Partial<Record<RedesignView, { at: Pt; size: number }>> = {
  down: { at: [101, 56], size: 1.02 },
  left: { at: [83, 55.6], size: 0.88 },
};
const BAND: Record<RedesignView, BronzeBand> = {
  down: {
    top: [
      [60.6, 74.4],
      [68, 67],
      [82, 61.4],
      [100, 59.6],
      [118, 61.4],
      [132, 67],
      [139.4, 74.4],
    ],
    bottom: [
      [57.8, 80.4],
      [67, 75],
      [82, 70.4],
      [100, 69],
      [118, 70.4],
      [133, 75],
      [142.2, 80.4],
    ],
  },
  left: {
    top: [
      [68, 66],
      [80, 60.4],
      [97, 58.6],
      [113, 61.4],
      [126, 67.6],
      [135, 75.4],
    ],
    bottom: [
      [62.8, 73.4],
      [78, 69.4],
      [96, 68],
      [112, 70.6],
      [126, 77],
      [138.2, 85.4],
    ],
  },
  up: {
    top: [
      [60.6, 70.4],
      [68, 68],
      [82, 66.6],
      [100, 66],
      [118, 66.6],
      [132, 68],
      [139.4, 70.4],
    ],
    bottom: [
      [57.4, 79],
      [67, 78],
      [82, 76.4],
      [100, 75.8],
      [118, 76.4],
      [133, 78],
      [142.6, 79],
    ],
  },
};
export const headdress = ({ dir }: TailorView): TailoredLayers => {
  const bird = BIRD[dir];
  return {
    // With the crest, so the two sway as one.
    earFar: { over: (k) => plumes(k, PLUMES[dir]) },
    head: {
      over: (k) =>
        bronzeBand(k, BAND[dir]) + (bird ? lacBird(k, bird.at, bird.size) : ""),
    },
  };
};
