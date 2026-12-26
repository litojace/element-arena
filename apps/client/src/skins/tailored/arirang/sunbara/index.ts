import type { TailoredCostume } from "../../types";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { sideOf } from "../jeogori";
import { arms, inGloves } from "./arms";
import { dress } from "./quilting";
import { scarf } from "./scarf";

/**
 * Sunbara "Kimjang": the day the whole street makes the winter's kimchi. A
 * flowered scarf and quilted waistcoat, an apron, long red rubber gloves, and
 * a great cabbage with the red seasoning between its leaves.
 */
export const SUNBARA: TailoredCostume = {
  ownRight: true,
  dress(view) {
    const { dir } = view,
      inFront = dir === "down" ? "front" : dir === "left" ? "side" : undefined;
    return {
      ...arms(view),
      body: {
        // The tufts of fur at its hips stay under the trousers.
        keep: CUT[sideOf(dir)],
        over: (k) => dress(view)(k) + (inFront ? inGloves(inFront)(k) : ""),
      },
      head: { over: scarf(dir) },
    };
  },
};
