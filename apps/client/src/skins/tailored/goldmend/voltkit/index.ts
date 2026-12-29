import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import {
  VOLTKIT_TAIL,
  VOLTKIT_TAIL_BEHIND,
} from "../../../../champion-redesign/plush/voltkit";
import { cloakedWings, dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { mantle } from "../../vestment/mantle";
import { rings, ringsBehind } from "../../vestment/rings";
import { slipper } from "../../vestment/slipper";
import { thunderBell } from "./bell";
import { headgear } from "./head";
import { collar, cloak, overTail, robe, wings } from "./vestment";
import { INK, IVORY, STORM_SILK, WARE, MITT } from "./ware";

/** Wide silk sleeves, the storm showing at the hem. */
const SLEEVE: SleeveCut = {
  fabric: IVORY,
  ink: INK,
  ease: [1.8, 2.6, 6.4],
  cuff: { fabric: STORM_SILK, share: 0.34, line: "#ffdf7e" },
};
/**
 * Voltkit "Thunderglaze": an angel of the storm in white ware and gold. A
 * pleated robe, a storm-blue panel, a mantle of porcelain petals, a veil under
 * a diadem with a gold bolt, and the Thunder Bell in its yoke.
 *
 * - Stage I: the robe, the diadem and veil, the bell.
 * - Stage II: its halo, a second row of petals, a cloak to the floor, its own
 *   wings feathered in porcelain.
 * - Stage III: a halo with bolts for rays, great wings, the sun on the cloak.
 */
export const THUNDERGLAZE: TailoredCostume = {
  onShoulders: true,
  whole: true,
  headdress: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.voltkit,
        sleeve: SLEEVE,
        thing: thunderBell(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      ...cloakedWings(view, wings(view), cloak(view)),
      tail: {
        over: (k) =>
          view.dir === "up"
            ? ringsBehind(
                { own: VOLTKIT_TAIL, behind: VOLTKIT_TAIL_BEHIND },
                2 + view.stage,
                INK,
                WARE,
              )
            : rings(VOLTKIT_TAIL, 2 + view.stage, INK, WARE),
      },
      ...dressedChest(view, {
        garment: robe(view),
        shoulders: (k) => mantle(k, view, WARE),
        neck: collar(view),
      }),
      ...(view.dir === "up" && { shoulder: { over: overTail } }),
    };
  },
};
