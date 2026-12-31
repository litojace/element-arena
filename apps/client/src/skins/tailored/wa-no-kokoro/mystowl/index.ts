import type { TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { branch } from "./branch";
import { bow, robe, SLEEVES } from "./kimono";
import { starPin } from "./star-pin";

/**
 * Mystowl "Tanabata": the star festival, in a night-blue kimono the Milky Way
 * flows across, a star pin, and a bamboo branch of blank wish strips behind.
 */
export const MYSTOWL: TailoredCostume = {
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      wings: {
        over: wingCaps(dir, SLEEVES),
      },
      body: {
        ...(dir === "left" && { under: bow(dir) }),
        over: robe(view),
      },
      // The branch is stuck in the obi, behind its bow.
      backpiece: {
        over: (k) => branch(dir)() + (dir === "up" ? bow(dir)(k) : ""),
      },
      flame: { over: starPin(dir) },
    };
  },
};
