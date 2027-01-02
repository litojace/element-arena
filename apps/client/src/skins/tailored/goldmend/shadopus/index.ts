import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { headgear } from "./inkstone";
import { limbs } from "./limbs";
import { neckband, robe } from "./robe";
import { onBack } from "./screen";

/**
 * Shadopus "Inkglaze": the octopus that brought its own ink. A calligrapher in
 * an inkstone for a hat and a robe with a wet hem, writing with First Draft, a
 * porcelain brush as long as itself.
 *
 * - Stage I: the inkstone, the robe, the brush.
 * - Stage II: its halo, a second brush in its tail, its work rolled on its back.
 * - Stage III: that work stood open behind it: a screen with the sea on it.
 */
export const INKGLAZE: TailoredCostume = {
  overTail: { hem: [162, 169] },
  whole: true,
  headdress: true,
  dress(view) {
    return {
      ...limbs(view),
      ...headgear(view),
      ...dressedChest(view, {
        garment: robe(view),
        shoulders: () => "",
        neck: neckband(view),
        ...(view.stage > 1 && {
          back: onBack(view),
          backOn: "wings" as const,
          backTurned: true,
        }),
      }),
    };
  },
};
