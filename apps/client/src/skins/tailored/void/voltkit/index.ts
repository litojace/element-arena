import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { cloakedWings, dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { cape, tailGuard, wings } from "./back";
import { pauldrons, plateArmor, REAR_PLATE } from "./harness";
import { headgear } from "./helm";
import { STORM } from "./steel";

/**
 * Voltkit "Storm Revenant": a knight the storm would not let lie. Black plate
 * with the lightning still in its cleft, a sallet its ears come out of and a
 * plume of storm on it, and Stormfang, a glaive forged round a bolt.
 *
 * - Stage I: the whole harness, the helm, the glaive.
 * - Stage II: broad pauldrons, two blades on the helm, a torn cape spread wide
 *   in place of its own wings, a longer glaive.
 * - Stage III: a crown of blades, spiked shoulders, and the storm's own wings.
 */
export const STORM_REVENANT: TailoredCostume = {
  overTail: REAR_PLATE,
  whole: true,
  headdress: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...arms(view),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, STORM) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, STORM) },
      ...cloakedWings(view, wings(view), cape(view)),
      tail: { over: tailGuard(view) },
      ...dressedChest(view, {
        garment: plateArmor(view),
        shoulders: pauldrons(view),
        neck: gorget(view, STORM),
      }),
    };
  },
};
