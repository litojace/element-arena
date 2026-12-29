import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { backpiece, wings } from "./back";
import { boiler, pauldrons, rearPlate } from "./body";
import { hammer } from "./hammer";
import { headgear } from "./helm";
import { INK, IRON, QUILT } from "./iron";
import { tail } from "./tail";

/**
 * Cindrake "Hellforge": the smith and the forge in one. A crucible for a
 * helm with its own fire in it, a boiler for a breastplate with the furnace
 * door in front, a smith's apron, and the hammer all of it was made with.
 *
 * - Stage I: the harness, the crucible, the hammer.
 * - Stage II: two chimneys burning on its back, domed pauldrons, a cape still
 *   smoldering at the hem, more iron on the horns; the melt runs over; a tail
 *   all in iron, out past the chimneys with its flame.
 * - Stage III: the forge's cog-sun behind it, and the hammer on fire.
 */
export const HELLFORGE: TailoredCostume = {
  overTail: rearPlate,
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...armoredArms(view, {
        poses: ARM_POSES.cindrake,
        sleeve: { fabric: QUILT, ink: INK, ease: [1.6, 1.6, 1.4] },
        steel: IRON,
        weapon: hammer(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, IRON) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, IRON) },
      wings: wings(view),
      tail: tail(view),
      ...dressedChest(view, {
        garment: boiler(view),
        shoulders: pauldrons(view),
        neck: gorget(view, IRON),
        back: backpiece(view),
      }),
    };
  },
};
