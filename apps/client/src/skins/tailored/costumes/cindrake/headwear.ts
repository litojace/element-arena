import { mirrored } from "../../../../champion-redesign/kit";
import { flamesIn } from "../../../../champion-redesign/plush/cindrake";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ironHat, ironHatInside, type IronHatFit } from "../../props/iron-hat";
import { plateOverTail } from "./armor";
import type { TailoredLayers, TailorView } from "../../types";

/**
 * The iron hat on Cindrake's head: its flame comes up through the open crown.
 * On the "hat" layer, which stays with the head: the flame's own sways.
 */
const HAT: Record<RedesignView, IronHatFit> = {
  down: {
    crown: { y: 49, left: 69, right: 131, bow: 4.2 },
    rim: { y: 72, left: 41, right: 159, bow: 7.4 },
    star: 0,
  },
  left: {
    crown: { y: 48.6, left: 70, right: 129, bow: 4 },
    rim: { y: 72, left: 42, right: 153, bow: 6.4 },
    star: -0.5,
  },
  up: {
    crown: { y: 49, left: 69, right: 131, bow: 4.2 },
    rim: { y: 72, left: 41, right: 159, bow: 7.4 },
  },
};
/** Its body here is bronze, and mixing its fire from that turned it to mud. */
const FIRE = flamesIn("#ffc93c", "#f4661b");
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  // Only from the front does the flame lie over the head, and so over this.
  ...(dir === "down" && { head: { over: (k) => ironHatInside(k, HAT[dir]) } }),
  flame: { over: FIRE.crest(dir) },
  tail: {
    over: (k) =>
      FIRE.wick(k) + (dir === "up" ? mirrored(plateOverTail(k)) : ""),
  },
  hat: { over: (k) => ironHat(k, HAT[dir]) },
});
