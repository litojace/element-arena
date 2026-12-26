import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { AURALYNX_TAIL } from "../../../../champion-redesign/plush/auralynx";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { rings } from "../../vestment/rings";
import { slipper } from "../../vestment/slipper";
import { back, collar, cope, shards, shoulders } from "./gown";
import { headgear } from "./head";
import { firstPrism } from "./prism";
import { INK, TWILIGHT, VEIL, WARE } from "./ware";

/** Wide silk sleeves, the twilight showing at the hem. */
const SLEEVE: SleeveCut = {
  fabric: VEIL,
  ink: INK,
  ease: [1.8, 2.6, 6],
  cuff: { fabric: TWILIGHT, share: 0.34, line: "#ffdf7e" },
};
/**
 * Auralynx "Prism Reliquary": a shrine that walks. A cope of white ware and
 * colored glass in gold leads, a gable and pinnacles for a crown, a veil with
 * the window's light on it, and the First Prism that all the colors come from.
 *
 * - Stage I: the cope, the crown and veil, the prism, four shards round it.
 * - Stage II: its halo, windows on the shoulders, a train, six shards.
 * - Stage III: the shrine's great rose window stands behind it, eight shards.
 */
export const PRISM_RELIQUARY: TailoredCostume = {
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
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      tail: { over: () => rings(AURALYNX_TAIL, 2, INK, WARE) },
      wings: shards(view),
      ...dressedChest(view, {
        garment: cope(view),
        shoulders: shoulders(view),
        neck: collar(view),
        ...(view.stage > 1 && { back: back(view), backTurned: true }),
      }),
    };
  },
};
