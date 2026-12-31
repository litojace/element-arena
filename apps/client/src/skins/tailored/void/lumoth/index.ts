import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { backCloth } from "../../back-cloth";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { armor, REMNANT, shoulders } from "./armor";
import { lastLight } from "./candelabrum";
import { headgear } from "./crown";
import { INK, QUILT, STEEL } from "./steel";
import { wings } from "./wings";

/**
 * Lumoth "Fallen Lightbringer": it carried the light before the dawn, and
 * fell. A mail coif under a crown of rays knocked crooked, a sun split across
 * its chest, rags of a white robe, wings beaten in steel, and a candelabrum
 * ground to a sword with one candle still burning.
 *
 * - Stage I: the coif and crown, the harness, whole wings, the sword.
 * - Stage II: taller rays, wings notched, what is left of its cape.
 * - Stage III: great torn wings with its light in the tears, a second
 *   candle lit again.
 */
export const FALLEN_LIGHTBRINGER: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...armoredArms(view, {
        poses: ARM_POSES.lumoth,
        sleeve: { fabric: QUILT, ink: INK, ease: [1.6, 1.6, 1.4] },
        steel: STEEL,
        weapon: lastLight(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, STEEL) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, STEEL) },
      wings: wings(view),
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: shoulders(view),
        neck: gorget(view, STEEL),
        ...(side &&
          view.stage > 1 && {
            back: (k) => backCloth(k, "rag", "left", REMNANT),
          }),
      }),
    };
  },
};
