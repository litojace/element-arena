/** Tidelotl, chapter 2's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FaceSpot, Guest } from "./guest";

/** Its face, gills to chin: the same from the front and the side. */
const FACE: FaceSpot = { left: 0.22, right: 0.78, top: 0.12, bottom: 0.95 };

export const TIDELOTL_GUEST = {
  tidelotl: {
    name: "Tidelotl",
    element: "water",
    keeper: true,
    face: { front: FACE, side: FACE },
    // Its gills, and its tail from the side: 108 to its tip.
    room: { left: 125, right: 125 },
    prepare: async () =>
      (
        await withKeeperArt("tidelotl", import("./tidelotl-rig"))
      ).prepareTidelotl(),
  },
} satisfies Record<string, Guest>;
