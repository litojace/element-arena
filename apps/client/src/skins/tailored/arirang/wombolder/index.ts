import type { TailoredCostume } from "../../types";
import { headband } from "../props/headband";
import { INK, RED } from "./cloth";
import { dress, sleeves } from "./dress";
import { shorts } from "./shorts";

/**
 * Wombolder "Ssireum": a wrestler of the sand ring in white jacket and blue
 * shorts, the red satba round waist and thigh, a towel round the neck, and the
 * golden bull it won.
 */
export const WOMBOLDER: TailoredCostume = {
  ownCrest: true,
  ownRight: true,
  dress: (view) => ({
    ...sleeves(view),
    ...shorts(view),
    body: { over: dress(view) },
    head: {
      over: (k) =>
        headband(k, view.dir, {
          cloth: RED,
          ink: INK,
          y: 61,
          deep: 9,
          behind: 68,
        }),
    },
  }),
};
