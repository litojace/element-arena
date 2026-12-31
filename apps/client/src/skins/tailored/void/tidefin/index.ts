import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { anchor } from "./anchor";
import { back, tailGuard } from "./back";
import { headgear } from "./helm";
import { hull, pauldrons, REAR_PLATE } from "./hull";
import { CANVAS, INK, IRON } from "./iron";

/**
 * Tidefin "Abyssal Reaver": the diver who came back up. A bolted helm with an
 * anglerfish's lure on it, armor riveted like a hull and grown with barnacles,
 * and the Drowned Anchor ground to a scythe. Its own blade stays ashore.
 *
 * - Stage I: the helm and its lure, the hull, the anchor.
 * - Stage II: spines on helm and shoulders, a cloak of kelp.
 * - Stage III: a leviathan's jaws on its back, more spines, a spike on the
 *   anchor.
 */
export const ABYSSAL_REAVER: TailoredCostume = {
  overTail: REAR_PLATE,
  whole: true,
  headdress: true,
  heldOff: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...armoredArms(view, {
        poses: ARM_POSES.tidefin,
        sleeve: { fabric: CANVAS, ink: INK, ease: [1.6, 1.6, 1.4] },
        steel: IRON,
        weapon: anchor(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, IRON) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, IRON) },
      tail: tailGuard(view),
      ...dressedChest(view, {
        garment: hull(view),
        shoulders: pauldrons(view),
        neck: gorget(view, IRON),
        back: back(view),
        backOn: "wings",
        wingless: true,
      }),
    };
  },
};
