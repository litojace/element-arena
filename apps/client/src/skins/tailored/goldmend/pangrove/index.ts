import { group } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dressedChest } from "../../chest";
import { fromBehindToo } from "../../pair";
import type { SleeveCut } from "../../sleeve";
import type { Piece, TailoredCostume, TailorView } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { firstRain } from "./can";
import { heart, peony } from "./peony";
import { headgear } from "./pot";
import { leafCollar, ribbon, smock } from "./smock";
import { INK, LINEN, MITT, PEONY, WARE } from "./ware";

const SLEEVE: SleeveCut = {
  fabric: LINEN,
  ink: INK,
  ease: [3.4, 3.2, 2],
  cuff: { fabric: PEONY, share: 0.26, line: "#ffdf7e" },
};
/** The one it has been watering all this time, open at last. */
const great =
  ({ dir }: TailorView): Piece =>
  (k) => {
    const flower =
      peony(k, "great", [
        { petals: 9, size: 1.9 },
        { petals: 8, size: 1.38, from: 20 },
        { petals: 6, size: 0.88 },
      ]) + heart(14);
    return dir === "left"
      ? group(flower, "translate(140 82) scale(.42 1)")
      : fromBehindToo(dir, group(flower, "translate(100 82)"));
  };
/**
 * Pangrove "Bloomglaze": the gardener of one flower. A pot on its head with
 * the flower come through it, an apron over a skirt of petals, its own leaves
 * on its back, and First Rain, a porcelain watering can.
 *
 * - Stage I: the pot in bloom, the apron, the can.
 * - Stage II: its halo, two buds more, a second row of leaves at its collar.
 * - Stage III: the great peony, open behind it.
 */
export const BLOOMGLAZE: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.pangrove,
        sleeve: SLEEVE,
        thing: firstRain(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      // Its leaves lie under the great peony from behind.
      ...(view.dir === "up" && view.stage > 2 && { wings: { keep: "" } }),
      ...dressedChest(view, {
        garment: smock(view),
        shoulders: leafCollar(view),
        neck: ribbon(view),
        ...(view.stage > 2 && { back: great(view), strapped: true }),
      }),
    };
  },
};
