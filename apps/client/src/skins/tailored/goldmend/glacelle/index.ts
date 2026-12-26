import { dressedChest } from "../../chest";
import { onFins } from "../../fins";
import type { TailoredCostume } from "../../types";
import { back, collar, epaulets, gown, puff } from "./gown";
import { headgear } from "./head";

/**
 * Glacelle "Frostglaze": a snow maiden in white ware. A kokoshnik of porcelain
 * with a veil of lace, a gown of petals that closes on its point like a
 * snowdrop, and the Winter Monstrance, rays of gold round its own warm heart.
 *
 * - Stage I: the gown, the kokoshnik and veil, the monstrance.
 * - Stage II: its halo, epaulets of crystals, a train of snow-blue silk.
 * - Stage III: the first snowflake behind it, as tall as it is, and a wide
 *   halo set with stones.
 */
export const FROSTGLAZE: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    return {
      ...onFins(view, puff),
      ...headgear(view),
      ...dressedChest(view, {
        garment: gown(view),
        shoulders: epaulets(view),
        neck: collar(view),
        ...(view.stage > 1 && { back: back(view) }),
        backOn: "wings",
      }),
    };
  },
};
