import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { ewer } from "./ewer";
import { headgear } from "./head";
import { legFin } from "./hips";
import { back, collar, gown, mantle, overTail } from "./robe";
import { FOAM, INK, JADE, WARE, MITT } from "./ware";

/** Wide sleeves, the sea showing in them. */
const SLEEVE: SleeveCut = {
  fabric: FOAM,
  ink: INK,
  ease: [1.8, 3, 6.6],
  cuff: { fabric: JADE, share: 0.36, line: "#ffdf7e" },
};
/**
 * Tidefin "Celadon Tide": an angel of the sea in jade-green ware. A gown of
 * celadon scales with a hem of surf, a wave of porcelain breaking over each
 * shoulder, a shell and pearls for a diadem, and the Tide Ewer, a conch that
 * never runs dry. Its own blade stays ashore.
 *
 * - Stage I: the gown with its silk fins and belt of pearls, the diadem, the
 *   ewer.
 * - Stage II: its halo, a second wave on the shoulders, a train of sea-blue silk.
 * - Stage III: the great shell it was born in open behind it, spray on the
 *   halo.
 */
export const CELADON_TIDE: TailoredCostume = {
  overTail: overTail,
  whole: true,
  headdress: true,
  heldOff: true,
  dress(view) {
    const side = view.dir === "left",
      // From behind the train hides them.
      finned = !side && !(view.dir === "up" && view.stage > 1);
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.tidefin,
        sleeve: SLEEVE,
        thing: ewer(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: {
        over: (k) =>
          (finned ? legFin(k, "legL") : "") +
          slipper(k, "shoe", side ? 88 : 83, WARE),
      },
      legR: {
        over: (k) =>
          (finned ? legFin(k, "legR") : "") +
          slipper(k, "shoe", side ? 112 : 117, WARE),
      },
      ...dressedChest(view, {
        garment: gown(view),
        shoulders: mantle(view),
        neck: collar(view),
        backOn: "wings",
        wingless: true,
        ...(view.stage > 1 && { back: back(view) }),
      }),
    };
  },
};
