import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { armor, shoulders } from "./armor";
import { headgear } from "./burr";
import { hedge } from "./hedge";
import { shears } from "./shears";
import { COAT, INK, THORN } from "./thorn";

/**
 * Pangrove "Thorn Warden": the gardener of a hedge nobody has come through. A
 * thistle for a helm, toothed leaves for plate, its own leaves kept on its
 * back, and Last Hedge, a pair of shears.
 *
 * - Stage I: the helm, the harness, the shears.
 * - Stage II: leaves standing up from its shoulders, a fuller plume.
 * - Stage III: the hedge itself behind it, a fan of thistles.
 */
export const THORN_WARDEN: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left",
      arms = armoredArms(view, {
        poses: ARM_POSES.pangrove,
        sleeve: { fabric: COAT, ink: INK, ease: [1.6, 1.6, 1.4] },
        steel: THORN,
        weapon: shears(view),
      });
    return {
      ...arms,
      // Its long claws would come out under the near glove.
      ...(side && { armR: { ...arms.armR, keep: "" } }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, THORN) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, THORN) },
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: shoulders(view),
        neck: gorget(view, THORN),
        ...(view.stage > 2 && { back: hedge(view), backTurned: true }),
      }),
    };
  },
};
