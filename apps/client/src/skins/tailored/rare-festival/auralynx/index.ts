import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { crossedFront } from "../../crossed-front";
import { hem } from "../../folds";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { INK, LINEN, PINE } from "./cloth";
import { knotted, wound } from "./sash";

const vest = (k: Kit, dir: RedesignView, facing: TailorView["facing"]) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: PINE,
    ink: INK,
    sewnOn: (kit, on) =>
      (facing === "up"
        ? ""
        : crossedFront(kit, facing, {
            neck: LINEN.base,
            shade: LINEN.deep,
            band: { cloth: LINEN, on: PINE },
          })) +
      hem(on.level(156), PINE, LINEN.base, "#ffffff", 1.5) +
      wound(on),
  }) + knotted(k, dir);

/**
 * Auralynx "Jade Temple": a crossed training vest and a red sash with a tassel
 * on each end. Its jade fists stay bare.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [159, 163.6], longer: 4, rides: 6 },
  ownRight: true,
  takesOff: ["scarf"],
  dress: ({ dir, facing }) => ({
    body: { over: (k) => vest(k, dir, facing) },
  }),
};
