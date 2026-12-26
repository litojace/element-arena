import type { TailoredCostume } from "../../types";
import { bow, robe } from "./kimono";
import { twig } from "./twig";
import { arms, roof } from "./umbrella";

/**
 * Pangrove "Hanami": out to see the cherry trees in a pale pink kimono, under a
 * red paper umbrella, a blossoming twig behind the ear.
 */
export const PANGROVE: TailoredCostume = {
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      body: { over: robe(view) },
      wings: {
        ...(dir !== "up" && { under: roof(dir) }),
        ...(dir === "left" && { over: bow("left") }),
        ...(dir === "up" && {
          over: (k) => bow("up")(k) + roof("up")(k),
        }),
      },
      flame: { over: twig(dir) },
    };
  },
};
