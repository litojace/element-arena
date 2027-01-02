import { holding } from "../../holding";
import type { TailoredCostume } from "../../types";
import { bellCap } from "./bell-cap";
import { heldGlobe } from "./globe";
import { porthole, robe, robeArms } from "./robe";

/**
 * Shadopus "Deepwatch Oracle": it listens to the bottom of the sea and says
 * what is coming, a sonar globe in the curl of an arm.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [156, 162] },
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(robeArms(dir), heldGlobe(view)),
      body: { over: (k) => robe(k, dir) + porthole(dir) },
      flame: { keep: "", over: (k) => bellCap(k, dir) },
    };
  },
};
