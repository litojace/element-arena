import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { headgear } from "./hat";
import { cloudCollar, collar, robe } from "./robe";
import { shell } from "./shell";
import { firstPine } from "./staff";
import { INK, IVORY, MOSS, WARE, MITT } from "./ware";

/** A scholar's wide sleeves, moss at the hem. */
const SLEEVE: SleeveCut = {
  fabric: IVORY,
  ink: INK,
  ease: [1.6, 2.4, 5],
  cuff: { fabric: MOSS, share: 0.34, line: "#ffdf7e" },
};
/**
 * Terradon "Mended Mountain": the mountain broke, and it put it back together
 * and carries it now. A pavilion roof for a hat, a cloud collar, a shell that is
 * the mountain in porcelain with a gold river, and the First Pine on a staff.
 *
 * - Stage I: a hat of one roof, the robe and collar, the mountain, the pine.
 * - Stage II: a second roof, its halo, a glazed row on the collar, a peak on
 *   each side with a pine on it.
 * - Stage III: a third roof, the great peaks with clouds round them.
 */
export const MENDED_MOUNTAIN: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left",
      chest = dressedChest(view, {
        garment: robe(view),
        shoulders: cloudCollar(view),
        neck: collar(view),
      });
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.terradon,
        sleeve: SLEEVE,
        thing: firstPine(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      wings: shell(view),
      ...chest,
      // The mossy stones on its shoulders go with its own body.
      body: { ...chest.body, keep: "" },
      shoulder: { keep: "" },
    };
  },
};
