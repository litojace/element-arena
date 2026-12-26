import { dressedChest } from "../../chest";
import { SUNBARA_ARMS } from "../../folded-arms";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { back } from "./dawn";
import { headgear } from "./hat";
import { ladle } from "./ladle";
import { bathrobe, clouds, collar } from "./robe";
import { INK, LINEN, ROSE, WARE, MITT } from "./ware";

const SLEEVE: SleeveCut = {
  fabric: LINEN,
  ink: INK,
  ease: [1.6, 2, 3],
  cuff: { fabric: ROSE, share: 0.34, line: "#ffdf7e" },
};
/**
 * Sunbara "Dawnglaze": the keeper of the dawn bath. The sun comes up in the
 * bowl on its head; it ladles it out over whoever is still cold.
 *
 * - Stage I: the towel, the bowl and the sun, a bathrobe, clouds of glaze on
 *   the shoulders, the ladle.
 * - Stage II: its halo, a second bank of cloud, a towel for a cape.
 * - Stage III: the whole sunrise behind it, standing in cloud.
 */
export const DAWNGLAZE: TailoredCostume = {
  whole: true,
  headdress: true,
  onShoulders: true,
  takesOff: ["flame"],
  dress(view) {
    const { dir, stage } = view,
      side = dir === "left",
      hung = side ? stage > 1 : stage > 2;
    return {
      ...vestedArms(view, {
        poses: SUNBARA_ARMS,
        sleeve: SLEEVE,
        thing: ladle(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 86 : 79, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 116 : 121, WARE) },
      ...dressedChest(view, {
        garment: bathrobe(view),
        shoulders: clouds(view),
        neck: collar(view),
        armsOver: true,
        lower: 3.6,
        ...(hung && { back: back(view), backOn: "wings", backTurned: true }),
      }),
    };
  },
};
