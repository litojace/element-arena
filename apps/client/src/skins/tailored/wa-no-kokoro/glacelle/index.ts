import type { TailoredCostume } from "../../types";
import { hairpin } from "./camellia";
import { backBow, robe, sleeves } from "./furisode";

/**
 * Glacelle "Yukihime": the snow princess in a white furisode with snow rings,
 * a wide ice-blue obi tied in a bow behind, and a camellia pin.
 */
export const GLACELLE: TailoredCostume = {
  dress: ({ dir }) => ({
    ...sleeves(dir),
    body: { ...(dir !== "up" && { under: backBow(dir) }), over: robe(dir) },
    // On her back, over the sleeves.
    ...(dir === "up" && { scarf: { over: backBow(dir) } }),
    flame: { over: hairpin(dir) },
  }),
};
