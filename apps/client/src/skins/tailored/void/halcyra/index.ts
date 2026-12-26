import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { armor, clasp } from "./armor";
import { back } from "./bow";
import { headgear } from "./helm";
import { DUSK } from "./steel";
import { wings } from "./wings";

/**
 * Halcyra "Nightfeather": the scout who flies ahead when there is no moon. A
 * swept flight helm with the Star Scope over one eye, every feather a blade,
 * and Hush, a bow that makes no sound.
 *
 * - Stage I: the helm, the harness and its darts, blade wings, the bow.
 * - Stage II: a full crest, longer wings, a cloak of night sky.
 * - Stage III: a lyrebird's tail of steel, a star on each fine feather.
 */
export const NIGHTFEATHER: TailoredCostume = {
  whole: true,
  headdress: true,
  onShoulders: true,
  sidesAlike: true,
  dress(view) {
    const side = view.dir === "left",
      collar = gorget(view, DUSK);
    return {
      ...headgear(view),
      ...wings(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 90 : 87, DUSK, 13) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 109 : 113, DUSK, 13) },
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: () => "",
        neck: (k) => collar(k) + clasp(view),
        armsOver: true,
        back: back(view),
        backOn: "wings",
        ownWings: true,
      }),
    };
  },
};
