import { ARM_POSES } from "../../champion-redesign/plush/arm-poses";
import type { ArmRest } from "../../champion-redesign/plush/arm-rest";

/**
 * Mossloth's arms for a costume that holds something: in profile its own far
 * arm is out of sight, and this one has what it holds.
 */
export const SLOTH_ARMS: ArmRest = {
  ...ARM_POSES.mossloth,
  far: {
    spine: [
      [88, 124, 8],
      [80, 132, 8.2],
      [74.4, 142, 8.2],
      [71.4, 151.6, 8.6],
      [70.4, 158.4, 7.8],
    ],
    wrist: 0.8,
    smooth: true,
  },
};
