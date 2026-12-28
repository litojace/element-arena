/** Flash's basket on the first evening: everyone's sunglasses, handed back. */
import type { ScenerySet } from "./scene-picture";
import { basket, basketShade } from "./sunglasses";

const SIZE = { w: 420, h: 400 } as const;
/** The basket's width, and where it stands in the picture. */
const BASKET = { x: 210, y: 372, w: 340 } as const;
/** The painter's scale of the pen: as the stall's own basket has it. */
const PEN = 1.4;

export const GLASSES_BASKET_SET = {
  id: "glasses-basket",
  pictures: {
    "glasses-basket": {
      ...SIZE,
      paint(c) {
        basketShade(c, BASKET.x, BASKET.y, BASKET.w);
        basket(c, PEN, BASKET.x, BASKET.y, BASKET.w);
      },
    },
  },
} satisfies ScenerySet;
