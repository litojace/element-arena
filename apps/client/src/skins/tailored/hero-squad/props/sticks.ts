import { ASIDE, type HeldStick } from "../../alma-mexicana/held";
import type { RedesignView } from "../../../../champion-redesign/registry";

/**
 * A stick with a broad head (a blade, a trident, a magnet), leaning farther out
 * than a staff so that its head clears the muzzle in profile.
 */
export const LEANING: Record<RedesignView, HeldStick> = {
  ...ASIDE,
  left: { ...ASIDE.left, foot: [67, 159], top: [3, 88] },
};
/** Farther out still, clear of a wide cheek or a gill from every side. */
export const FAR_OUT: Record<RedesignView, HeldStick> = {
  down: { foot: [62, 159], top: [4, 99], at: [54, 150], wrist: [63, 139] },
  left: { ...ASIDE.left, foot: [67, 158], top: [1, 97] },
  up: { foot: [138, 159], top: [196, 99], at: [146, 150], wrist: [137, 139] },
};
