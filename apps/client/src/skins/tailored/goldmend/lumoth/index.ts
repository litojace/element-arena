import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { headgear } from "./head";
import { vigil } from "./lamp";
import { collar, mantle, robe } from "./robe";
import { INK, LEAF, WARE, WAX, MITT } from "./ware";
import { wings } from "./wings";

/** Wide sleeves the white of wax, the leaf showing at the hem. */
const SLEEVE: SleeveCut = {
  fabric: WAX,
  ink: INK,
  ease: [1.8, 2.6, 6],
  cuff: { fabric: LEAF, share: 0.34, line: "#ffdf7e" },
};
/**
 * Lumoth "Lumen Relic": the one who carries the light in. A crown of burning
 * candles in a wreath of porcelain leaves, a mantle that ran like wax and set,
 * wings made lampshades, and the Vigil, a lamp that hangs from its crook.
 *
 * - Stage I: the wreath, the robe and mantle, the shades, the lamp.
 * - Stage II: its halo, a second pour of the mantle, taller candles, beads on
 *   the shades.
 * - Stage III: great shades with a long fringe, a wider halo.
 */
export const LUMEN_RELIC: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.lumoth,
        sleeve: SLEEVE,
        thing: vigil(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      wings: wings(view),
      ...dressedChest(view, {
        garment: robe(view),
        shoulders: mantle(view),
        neck: collar(view),
      }),
    };
  },
};
