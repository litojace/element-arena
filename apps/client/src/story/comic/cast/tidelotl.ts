/** Tidelotl, chapter 2's Keeper: the raid boss's own art and rig. */
import type { FaceSpot, Guest } from "./guest";

/** Its face: the crab under its castle, brows to chin (its marks:
 *  docs/bosses-own-design/tidelotl-pictures.md). */
const FRONT: FaceSpot = { left: 0.3, right: 0.75, top: 0.51, bottom: 0.91 };
/** Looking left: the moat round its feet reaches further than its face. */
const SIDE: FaceSpot = { left: 0.14, right: 0.46, top: 0.44, bottom: 0.86 };
/** The pearl on its brow. */
const PEARL: { front: FaceSpot; side: FaceSpot } = {
  front: { left: 0.46, right: 0.58, top: 0.35, bottom: 0.5 },
  side: { left: 0.31, right: 0.41, top: 0.31, bottom: 0.46 },
};

export const TIDELOTL_GUEST = {
  tidelotl: {
    name: "Crabalot",
    element: "water",
    keeper: true,
    face: { front: FRONT, side: SIDE },
    crown: PEARL,
    // Its gills, and its tail from the side: 108 to its tip.
    room: { left: 125, right: 125 },
    prepare: async () => (await import("./tidelotl-rig")).prepareTidelotl(),
  },
} satisfies Record<string, Guest>;
