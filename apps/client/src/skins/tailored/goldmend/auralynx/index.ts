import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import {
  AURALYNX_TAIL,
  AURALYNX_TAIL_BEHIND,
} from "../../../../champion-redesign/plush/auralynx";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { rings, ringsBehind } from "../../vestment/rings";
import { slipper } from "../../vestment/slipper";
import { back, collar, glassCoat, OVER_TAIL, shards, shoulders } from "./gown";
import { headgear } from "./head";
import { firstPrism } from "./prism";
import { INK, TWILIGHT, VEIL, WARE, MITT } from "./ware";

/** Wide silk sleeves, the twilight showing at the hem. */
const SLEEVE: SleeveCut = {
  fabric: VEIL,
  ink: INK,
  ease: [1.8, 2.6, 6],
  cuff: { fabric: TWILIGHT, share: 0.34, line: "#ffdf7e" },
};
/**
 * Auralynx "Prism Reliquary": a prism lantern that walks. A glasshouse roof
 * with its own lantern room for a hat, a coat of colored panes in gold leads,
 * a veil with their light on it, and the First Prism all the colors come from.
 *
 * - Stage I: the glasshouse, the coat and veil, the prism, four shards round it.
 * - Stage II: its halo, a taller lantern room, panes on the shoulders, a
 *   train, six shards.
 * - Stage III: the kaleidoscope stands behind it, eight shards.
 */
export const PRISM_RELIQUARY: TailoredCostume = {
  overTail: OVER_TAIL,
  whole: true,
  headdress: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.auralynx,
        sleeve: SLEEVE,
        thing: firstPrism(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      tail: {
        over: () =>
          view.dir === "up"
            ? ringsBehind(
                { own: AURALYNX_TAIL, behind: AURALYNX_TAIL_BEHIND },
                2,
                INK,
                WARE,
              )
            : rings(AURALYNX_TAIL, 2, INK, WARE),
      },
      wings: shards(view),
      ...dressedChest(view, {
        garment: glassCoat(view),
        shoulders: shoulders(view),
        neck: collar(view),
        ...(view.stage > 1 && { back: back(view), backTurned: true }),
      }),
    };
  },
};
