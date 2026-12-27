import type { TailoredCostume } from "../../types";
import { hairpin } from "./camellia";
import { backBow, robe, sleeves } from "./furisode";

/**
 * Glacelle "Yukihime": the snow princess in a white furisode with snow rings,
 * a wide ice-blue obi tied in a bow behind, and a camellia pin.
 */
export const GLACELLE: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...sleeves(view.dir),
    body: {
      ...(view.dir !== "up" && { under: backBow(view.dir) }),
      over: robe(view),
    },
    // On her back, over the sleeves.
    ...(view.dir === "up" && { scarf: { over: backBow(view.dir) } }),
    flame: { over: hairpin(view.dir) },
  }),
};
