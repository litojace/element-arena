import type { TailoredCostume } from "../../types";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { longCoat, sleeves } from "./coat";
import { skippersHat } from "./hat";
import { firstMate } from "./parrot";

/**
 * Sunbara "Sunset Skipper": it takes the evening watch, always toward the sun,
 * in a long coat the color of it, its first mate riding on its hat.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => longCoat(k, dir),
      },
      flame: { keep: "", over: (k) => skippersHat(k, dir) + firstMate(k, dir) },
    };
  },
};
