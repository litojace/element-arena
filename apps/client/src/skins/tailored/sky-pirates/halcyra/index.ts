import { raisedWingSleeves, UNDERSIDE } from "../../raised-wing-sleeves";
import type { Kit, TailoredCostume } from "../../types";
import { flyersHelmet } from "./helmet";
import { flyersWings, flyingJacket } from "./jacket";
import { propellerPack } from "./propeller-pack";

/**
 * Halcyra "Crow's Nest Ace": the crew's scout, first off the deck, in a fleece
 * flying jacket with a little propeller on its back for the long way home.
 */
export const HALCYRA: TailoredCostume = {
  // Its sighting lens would lie over the helmet.
  takesOff: ["flame"],
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, flyersWings(dir), UNDERSIDE.furred),
      body: {
        ...(dir !== "up" && { under: (k: Kit) => propellerPack(k, dir) }),
        over: (k) => flyingJacket(k, dir),
      },
      head: { over: (k) => flyersHelmet(k, dir) },
    };
  },
};
