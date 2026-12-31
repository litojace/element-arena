import type { TailoredCostume } from "../../types";
import { dress, sleeves } from "./dress";
import { ribbons, winterCap } from "./winter-cap";

/**
 * Glacelle "Seollal": a child on new year's morning, in rainbow-striped
 * sleeves and a pink skirt, a fur-edged winter cap, a lucky pouch at the waist.
 */
export const GLACELLE: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...sleeves(view.dir),
    body: {
      ...(view.dir === "left" && { under: ribbons(view.dir) }),
      over: dress(view),
    },
    ...(view.dir === "up" && { scarf: { over: ribbons(view.dir) } }),
    head: { over: winterCap(view.dir) },
  }),
};
