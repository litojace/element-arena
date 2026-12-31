import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { armor, swordShoulder } from "./armor";
import { cloak, drape } from "./cloak";
import { headgear } from "./helm";
import { rapier } from "./rapier";
import { back } from "./rift";
import { DOUBLET, INK, STEEL } from "./steel";

/**
 * Astrabun "Rift Duelist": it fights one to one, and cuts its own doors in
 * the air to be on time. A morion with a brim like a young moon, scabbards on
 * its ears, a cloak off one shoulder, a keyhole on the breast, and Thin Air, a
 * rapier that is not all there.
 *
 * - Stage I: the helm, the scabbards, the harness, the cloak, the rapier.
 * - Stage II: a split plate on the sword's shoulder, a longer cloak.
 * - Stage III: the torn door behind it, its splinters round it.
 */
export const RIFT_DUELIST: TailoredCostume = {
  whole: true,
  headdress: true,
  heldOff: true,
  dress(view) {
    const side = view.dir === "left",
      chest = dressedChest(view, {
        garment: armor(view),
        shoulders: (k) => swordShoulder(view)(k) + drape(k, view),
        neck: gorget(view, STEEL),
        back: back(view),
        backTurned: view.stage > 2,
      });
    return {
      ...armoredArms(view, {
        poses: ARM_POSES.astrabun,
        sleeve: { fabric: DOUBLET, ink: INK, ease: [1.6, 1.6, 1.4] },
        steel: STEEL,
        weapon: rapier(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, STEEL) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, STEEL) },
      ...chest,
      ...(view.dir === "down" && {
        body: { ...chest.body, under: (k) => cloak(k, view) },
      }),
    };
  },
};
