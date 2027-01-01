import type { TailoredCostume } from "../../types";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { sideOf } from "../jeogori";
import { arms } from "./arms";
import { dress } from "./quilting";
import { scarf } from "./scarf";

/**
 * Sunbara "Kimjang": the day the whole street makes the winter's kimchi. A
 * flowered scarf and quilted waistcoat, an apron, long red rubber gloves, and
 * a great cabbage with the red seasoning between its leaves.
 */
export const SUNBARA: TailoredCostume = {
  dress(view) {
    const { dir } = view;
    return {
      ...arms(view),
      body: {
        // The tufts of fur at its hips stay under the trousers.
        keep: CUT[sideOf(dir)],
        over: dress(view),
      },
      head: { over: scarf(dir) },
    };
  },
};
