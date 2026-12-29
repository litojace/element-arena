/** Tidelotl, chapter 2's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FaceSpot, Guest } from "./guest";

/** Its face: the crab under its castle, brows to chin (its marks:
 *  docs/bosses-own-design/tidelotl-pictures.md). */
const FRONT: FaceSpot = { left: 0.32, right: 0.77, top: 0.59, bottom: 0.98 };
/** Looking left. */
const SIDE: FaceSpot = { left: 0, right: 0.41, top: 0.58, bottom: 0.98 };
/** The pearl on its brow. */
const PEARL: { front: FaceSpot; side: FaceSpot } = {
  front: { left: 0.49, right: 0.6, top: 0.41, bottom: 0.56 },
  side: { left: 0.27, right: 0.47, top: 0.37, bottom: 0.52 },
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
    prepare: async () =>
      (
        await withKeeperArt("tidelotl", import("./tidelotl-rig"))
      ).prepareTidelotl(),
  },
} satisfies Record<string, Guest>;
