import { slungProp } from "../../../modern-designs";
import type { TailoredCostume } from "../../types";
import { bukFace, bukSide } from "../props/buk";
import { dress } from "./coat";
import { headwear } from "./headwear";
import { wings } from "./wings";

/**
 * Halcyra "Pansori": the singer of long tales in a pale blue coat and a black
 * hat, an open fan in one wing, the drum that answers the song on the back.
 */
export const HALCYRA: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...headwear(view.dir),
    ...wings(view.dir),
    body: { over: dress(view) },
    ...(view.dir === "up" && {
      scarf: {
        over: (k) => slungProp("buk", bukFace(k, { at: [100, 140], r: 19 })),
      },
    }),
    ...(view.dir === "left" && {
      wings: {
        over: (k) => slungProp("buk", bukSide(k, { at: [134, 138], r: 17 })),
      },
    }),
  }),
};
