import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TailoredCostume } from "../../types";
import { browStone, circlet } from "../circlet";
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
const STONE: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 67], 1],
  left: [[71, 69], 0.8],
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
    const { dir } = view,
      stone = STONE[dir];
    return {
      ...arms(view),
      ...collared(dir, robe(dir), COLLAR),
      // On the hat's layer, which stays with the head: the flame's own sways.
      hat: {
        over: (k) =>
          circlet(k, dir, { ink: INK, inlay: "#d8382c" }) +
          (stone ? browStone(stone[0], "#ff6a3a", INK, 4.6, stone[1]) : ""),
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
