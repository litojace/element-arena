import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { CINDRAKE_TAIL } from "../../../../champion-redesign/plush/cindrake";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { rings } from "../../vestment/rings";
import { slipper } from "../../vestment/slipper";
import { collar, domes, glazedRobe, overTail } from "./robe";
import { headgear } from "./head";
import { hearth } from "./kiln";
import { EMBER, INK, IVORY, WARE, MITT } from "./ware";
import { wings } from "./wings";

const SLEEVE: SleeveCut = {
  fabric: IVORY,
  ink: INK,
  ease: [1.8, 2.4, 5.4],
  cuff: { fabric: EMBER, share: 0.34, line: "#ffdf7e" },
};
/**
 * Cindrake "Kilnheart": a potter's angel, fired in its own kiln. A robe of
 * white ware with the glaze run down it, a crown that is a bottle kiln with
 * its fire lit, and the Hearth, a kiln it carries like a lamp.
 *
 * - Stage I: the robe, the kiln crown, the Hearth.
 * - Stage II: its halo, domes on the shoulders, wings of porcelain flames.
 * - Stage III: fires on the halo and gold ones on the domes, great wings.
 */
export const KILNHEART: TailoredCostume = {
  overTail,
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.cindrake,
        sleeve: SLEEVE,
        thing: hearth(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      wings: wings(view),
      tail: { over: () => rings(CINDRAKE_TAIL, 2 + view.stage, INK, WARE) },
      ...dressedChest(view, {
        garment: glazedRobe(view),
        shoulders: domes(view),
        neck: collar(view),
      }),
    };
  },
};
