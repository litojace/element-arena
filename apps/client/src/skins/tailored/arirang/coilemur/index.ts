import type { TailoredCostume } from "../../types";
import { dress, legs, SASH_FALLS } from "./dress";
import { mask } from "./mask";
import { arms } from "./sleeves";

/**
 * Coilemur "Talchum": a mask dancer in a green jacket, long white sleeves
 * flying past the paws, the laughing mask pushed up, bells at the ankles.
 */
export const COILEMUR: TailoredCostume = {
  overTail: SASH_FALLS,
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    ...legs(view.dir),
    body: { over: dress(view) },
    head: { over: mask(view.dir) },
  }),
};
