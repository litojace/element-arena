import type { ArmRest } from "../../champion-redesign/plush/arm-rest";
import type { Pt } from "../../champion-redesign/kit";
import { RAISED_FROM } from "../../champion-redesign/plush/joints";

/**
 * The two who fold their paws on the belly (ARM_POSES has none for them): the
 * line their own drawn arms follow, so that a sleeve or a plate can be cut to
 * it as to any arm. They lie over the torso, not under it.
 */
export interface FoldedArms extends ArmRest {
  /** Where the body draws them from when they are raised, and how large;
   *  `reach`: how much further back a sleeve begins (raisedArm). */
  raised: { front: Pt; side: Pt; size?: number; reach: number };
}
export const PYRANDA_ARMS: FoldedArms = {
  front: {
    spine: [
      [115, 119, 6.6],
      [126.4, 126, 7.6],
      [129, 137.4, 7],
      [121, 146.4, 6.8],
      [109, 148, 6.2],
    ],
    wrist: 0.7,
  },
  side: {
    spine: [
      [105, 119, 7],
      [103.6, 128, 7.4],
      [98.4, 138.6, 7.2],
      [89, 145.8, 6.8],
      [79.6, 148, 6],
    ],
    wrist: 0.68,
  },
  far: {
    spine: [
      [86, 126, 6.4],
      [80, 133, 6.6],
      [75, 140, 6.6],
      [70, 146, 6.6],
      [65, 150, 6.2],
    ],
    wrist: 0.6,
  },
  raised: { ...RAISED_FROM, reach: 4 },
};
export const SUNBARA_ARMS: FoldedArms = {
  front: {
    spine: [
      [133, 120, 8],
      [139, 130, 8.8],
      [137, 142, 8.8],
      [126.6, 149, 7.8],
      [114, 149.6, 6.8],
    ],
    wrist: 0.68,
  },
  side: {
    spine: [
      [110.4, 118, 8],
      [111, 130, 8.8],
      [107, 142, 8.6],
      [99, 149, 7.4],
      [89.6, 151.6, 6.4],
    ],
    wrist: 0.7,
  },
  far: {
    spine: [
      [84, 124, 7.4],
      [82.6, 133, 8],
      [78, 143, 8],
      [71, 149, 7.2],
      [63, 151.6, 6.4],
    ],
    wrist: 0.6,
  },
  raised: { front: [134, 124], side: [109, 127], size: 1.12, reach: 22 },
};
