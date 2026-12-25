import type { RedesignView } from "../../../../champion-redesign/registry";
import { ironHat, ironHatInside, type IronHatFit } from "../../props/iron-hat";
import type { TailoredLayers, TailorView } from "../../types";

/**
 * The iron hat on Cindrake's head: its flame comes up through the open crown.
 * On the "hat" layer, which stays with the head: the flame's own sways.
 */
const HAT: Record<RedesignView, IronHatFit> = {
  down: {
    crown: { y: 45, left: 72, right: 128, bow: 4.2 },
    rim: { y: 71, left: 41, right: 159, bow: 7.4 },
    star: 0,
  },
  left: {
    crown: { y: 44.6, left: 73, right: 126, bow: 4 },
    rim: { y: 71, left: 42, right: 153, bow: 6.4 },
    star: -0.5,
  },
  up: {
    crown: { y: 45, left: 72, right: 128, bow: 4.2 },
    rim: { y: 71, left: 41, right: 159, bow: 7.4 },
  },
};
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  // Only from the front does the flame lie over the head, and so over this.
  ...(dir === "down" && { head: { over: (k) => ironHatInside(k, HAT[dir]) } }),
  hat: { over: (k) => ironHat(k, HAT[dir]) },
});
