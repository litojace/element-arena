import { CUT } from "../../alma-mexicana/sunbara/jacket";
import type { TailoredCostume } from "../../types";
import { robe, sleeves } from "./robe";
import { towel } from "./towel";

/**
 * Sunbara "Bathhouse": a terry bathrobe with a rolled shawl collar, and a
 * towel folded on its head.
 */
export const SUNBARA: TailoredCostume = {
  ownRight: true,
  takesOff: ["scarf"],
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        // The tufts of fur at its hips stay under the robe.
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => robe(k, view),
      },
      flame: { keep: "", over: (k) => towel(k, dir) },
    };
  },
};
