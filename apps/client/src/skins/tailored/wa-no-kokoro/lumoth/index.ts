import type { TailoredCostume } from "../../types";
import { arms } from "./fan";
import { hairpin } from "./hairpin";
import { bow, yukata } from "./yukata";

/**
 * Lumoth "Hotaru": a summer night by the water, in a navy yukata of reeds and
 * fireflies, morning glories by the feelers and a round fan in one paw.
 */
export const LUMOTH: TailoredCostume = {
  ownCrest: true,
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    body: {
      ...(view.dir === "left" && { under: bow(view.dir) }),
      over: (k) => yukata(view)(k) + (view.dir === "up" ? bow("up")(k) : ""),
    },
    head: { over: hairpin(view.dir) },
  }),
};
