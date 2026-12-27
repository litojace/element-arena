import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  bronzeBand,
  lacBird,
  lacBirdHeadOn,
  plumes,
  type BronzeBand,
  type Plume,
} from "../../props/drum-feathers";
import type { TailoredLayers, TailorView } from "../../types";

/**
 * One tuft of plumes, close together, behind a Lạc bird of bronze: as tall as
 * the picture's frame allows (picture-frame.spec.ts).
 */
const tuft = (x: number, y: number, lean: number): readonly Plume[] =>
  (
    [
      [-15, 38],
      [-7.4, 47],
      [0, 51],
      [7.4, 47],
      [15, 38],
    ] as const
  ).map(([spread, long]) => ({
    root: [+(x + spread * 0.36).toFixed(1), y],
    lean: lean + spread,
    bow: spread / 15,
    long,
  }));
const PLUMES: Record<RedesignView, readonly Plume[]> = {
  down: tuft(100, 62, 0),
  left: tuft(97, 62, 9),
  up: tuft(100, 62, 0),
};
/** The bird flies forward over the brow, as high in every view. */
const BIRD: Record<RedesignView, { at: Pt; size: number }> = {
  down: { at: [100, 56], size: 1.2 },
  left: { at: [87, 55.6], size: 1.2 },
  up: { at: [100, 56], size: 1.2 },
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
  const { at, size } = BIRD[dir],
    // From behind, only its wing tips show, past the crown and the plumes.
    beyond = dir === "up";
  return {
    // With the crest, so the two sway as one.
    earFar: {
      over: (k) =>
        (beyond ? lacBirdHeadOn(k, at, size) : "") + plumes(k, PLUMES[dir]),
    },
    head: {
      over: (k) =>
        bronzeBand(k, BAND[dir]) +
        (beyond ? "" : (dir === "left" ? lacBird : lacBirdHeadOn)(k, at, size)),
    },
  };
};
