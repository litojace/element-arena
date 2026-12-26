import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import { SLOTH_ARMS } from "../../sloth-arms";
import type { TailoredCostume } from "../../types";
import { armor, shoulders } from "./armor";
import { boughs } from "./branches";
import { BARK, FELT, INK } from "./deadwood";
import { staff } from "./staff";
import { headgear } from "./stump";

/**
 * Mossloth "Blight Sentinel": the night watch of a wood that died. It hasn't
 * been told. A hollow stump for a helm, bark for plate, shelves of fungus on
 * its shoulders, its garden and the snail in it kept, and Long Watch, a staff.
 *
 * - Stage I: the helm and its crystals, the harness, the staff.
 * - Stage II: more fungus, a mushroom on the helm, two crystals in the staff.
 * - Stage III: two dead boughs behind it, a light on every twig.
 */
export const BLIGHT_SENTINEL: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left",
      { armL, armR } = armoredArms(view, {
        poses: SLOTH_ARMS,
        sleeve: { fabric: FELT, ink: INK, ease: [1.4, 1.4, 1.2] },
        steel: BARK,
        weapon: staff(view),
      });
    return {
      // Its long hooks would hang out under the gloves like bones.
      armL: { ...armL, keep: "" },
      armR: { ...armR, keep: "" },
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, BARK) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, BARK) },
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: shoulders(view),
        neck: gorget(view, BARK),
        // The garden grows over the collar, or it would cut the snail in two.
        strapped: true,
        ...(view.stage > 2 && { back: boughs(view), backTurned: true }),
      }),
    };
  },
};
