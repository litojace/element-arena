import { flat } from "../../../../champion-redesign/kit";
import type { HELD_OUT } from "../../paw-out";

/**
 * The arm held out with its elbow wide, so that what hangs from the paw keeps
 * clear of the leg and the ground.
 */
export const LOW_ARM: typeof HELD_OUT = {
  front: {
    spine: [
      [112, 119.6, 6.2],
      [125, 121, 7.2],
      [136.6, 124.4, 6.4],
      [142.6, 131.4, 4.6],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [88, 120, 6.2],
      [77, 121, 6.8],
      [66.6, 124.4, 6.2],
      [60.4, 131.4, 4.6],
    ],
    wrist: 1,
  },
};
/** The line over the knuckles closed on a handle at (0, 0), laid under them. */
export const knuckleLine = (ink: string) =>
  flat("M-7.6 0V-7Q-6 -10.2 0 -10.2Q6 -10.2 7.6 -7V0Z", ink);
