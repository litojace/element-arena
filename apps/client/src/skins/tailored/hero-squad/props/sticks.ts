import { ASIDE, type HeldStick } from "../../alma-mexicana/held";
import type { RedesignView } from "../../../../champion-redesign/registry";

/** In profile, low before the body: a broad head goes under the snout. */
const LOW: HeldStick = {
  ...ASIDE.left,
  foot: [73.4, 149],
  top: [3, 104],
};
/** A stick with a broad head: a blade, a trident, a magnet. */
export const LEANING: Record<RedesignView, HeldStick> = { ...ASIDE, left: LOW };
/** Farther out still, clear of a wide cheek or a gill from every side. */
export const FAR_OUT: Record<RedesignView, HeldStick> = {
  down: {
    foot: [67.5, 154.5],
    top: [9.5, 94.5],
    at: [59, 145.6],
    wrist: [68.5, 135],
  },
  left: LOW,
  up: {
    foot: [132.5, 154.5],
    top: [190.5, 94.5],
    at: [141, 145.6],
    wrist: [131.5, 135],
  },
};
