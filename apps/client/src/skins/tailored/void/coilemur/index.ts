import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { armor, pauldrons, REAR_PLATE, transformer } from "./armor";
import { headgear } from "./cowl";
import { fork } from "./fork";
import { GUNMETAL, INK, RUBBER } from "./iron";
import { back, cape } from "./pylon";

/**
 * Coilemur "Volt Executioner": it throws the great switch, and the lights go
 * out. A welder's mask pushed up on its brow, a fuse box for a breastplate, a
 * transformer on its back, glass insulators where others wear spikes, and
 * Last Volt, a fork with lightning caught between its horns.
 *
 * - Stage I: the mask, the harness, the transformer, the fork.
 * - Stage II: a crown of bolts, pauldrons with glass on them, a cape.
 * - Stage III: the pylon on its back, the current leaping over its head.
 */
export const VOLT_EXECUTIONER: TailoredCostume = {
  overTail: REAR_PLATE,
  whole: true,
  headdress: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...armoredArms(view, {
        poses: ARM_POSES.coilemur,
        sleeve: { fabric: RUBBER, ink: INK, ease: [1.6, 1.6, 1.4] },
        steel: GUNMETAL,
        weapon: fork(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, GUNMETAL) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, GUNMETAL) },
      ...dressedChest(view, {
        garment: (k) =>
          armor(view)(k) +
          (view.dir === "up"
            ? (view.stage > 1 ? cape(k, "up") : "") + transformer(k)
            : ""),
        shoulders: pauldrons(view),
        neck: gorget(view, GUNMETAL),
        ...(view.stage > 1 && { back: back(view), backTurned: true }),
      }),
    };
  },
};
