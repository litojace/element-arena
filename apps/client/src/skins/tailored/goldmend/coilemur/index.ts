import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { back, cloudCape, collar, overTail, weatherCoat } from "./coat";
import { headgear } from "./hat";
import { stormGlass } from "./storm-glass";
import { CLOUD, INK, STORM, WARE, MITT } from "./ware";

/** Wide sleeves white as a cloud, the storm showing at the hem. */
const SLEEVE: SleeveCut = {
  fabric: CLOUD,
  ink: INK,
  ease: [1.8, 2.6, 6],
  cuff: { fabric: STORM, share: 0.34, line: "#ffdf7e" },
};
/**
 * Coilemur "Arcglaze": it keeps watch over the weather. A rain hat of glazed
 * ware with three wind cups turning on it, a cape that is a cloud, a barometer
 * on its back, and the Storm Glass with a small storm of its own inside.
 *
 * - Stage I: the hat, the coat and cloud, the storm glass.
 * - Stage II: its halo, a second bank of cloud, a train with rain on it.
 * - Stage III: the great wind rose stands behind it.
 */
export const ARCGLAZE: TailoredCostume = {
  overTail,
  whole: true,
  headdress: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.coilemur,
        sleeve: SLEEVE,
        thing: stormGlass(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      ...dressedChest(view, {
        garment: weatherCoat(view),
        shoulders: cloudCape(view),
        neck: collar(view),
        ...(view.stage > 1 && { back: back(view), backTurned: true }),
      }),
    };
  },
};
