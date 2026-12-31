import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { slipper } from "../../vestment/slipper";
import { collar, heraldCoat } from "./coat";
import { headgear } from "./hat";
import { back } from "./horn";
import { WARE } from "./ware";
import { wings } from "./wings";

/**
 * Halcyra "Halo Herald": it brings the dawn mail. A rider's cocked hat over a
 * powdered wig, a herald's tabard, a bag too full to close, and the Daybreak
 * Horn coiled on its back.
 *
 * - Stage I: the hat and its halo, the tabard and bag, the horn.
 * - Stage II: a stone on the halo, longer wings, a cape.
 * - Stage III: a second pair of wings, made of letters.
 */
export const HALO_HERALD: TailoredCostume = {
  whole: true,
  headdress: true,
  onShoulders: true,
  takesOff: ["flame"],
  dress(view) {
    const side = view.dir === "left";
    return {
      ...headgear(view),
      ...wings(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 90 : 87, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 109 : 113, WARE) },
      ...dressedChest(view, {
        garment: heraldCoat(view),
        shoulders: () => "",
        neck: collar(view),
        armsOver: true,
        back: back(view),
        backOn: "wings",
        ownWings: true,
      }),
    };
  },
};
