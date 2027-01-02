import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TailoredCostume } from "../../types";
import { stoneAtBrow, circlet } from "../circlet";
import { sideLock } from "../side-lock";
import { collared } from "../worn-collar";
import { arms } from "./arms";
import { FLAME, INK } from "./cloth";
import { COLLAR, FEATHERS_FALL, robe } from "./robe";

/** The plait, on the wearer's left in every view. */
const LOCK: Record<RedesignView, readonly Pt[]> = {
  down: [
    [145, 88],
    [148.6, 99],
    [148, 111],
  ],
  left: [
    [126, 84],
    [129, 96],
    [127, 108],
  ],
  up: [
    [55, 88],
    [51.4, 99],
    [52, 111],
  ],
};
/**
 * Cindrake "Phoenix Prince": a young prince in a carnelian robe hemmed with
 * feathers like flames, a side lock under his gold circlet, and the fan of one
 * tall feather.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: FEATHERS_FALL,
  bareWrists: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      ...collared(dir, robe(dir), COLLAR),
      // On the hat's layer, which stays with the head: the flame's own sways.
      hat: {
        over: (k) =>
          circlet(k, dir, { ink: INK, inlay: "#d8382c" }) +
          stoneAtBrow(dir, "cindrake", "#ff6a3a", INK, 4.6),
        leftSide: (k) =>
          sideLock(
            k,
            LOCK[dir],
            { lit: "#ff9a4a", base: FLAME.middle, deep: FLAME.root },
            dir === "up" ? -1 : 1,
          ),
      },
    };
  },
};
