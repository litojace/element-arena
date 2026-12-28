/** Tidelotl, chapter 2's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FaceSpot, Guest } from "./guest";

/** Its face, gills to chin; seen from the side, before its gills, with the
 *  pearl on its brow. */
const FACE: Record<"front" | "side", FaceSpot> = {
  front: { left: 0.22, right: 0.78, top: 0.12, bottom: 0.95 },
  side: { left: 0, right: 0.5, top: 0.2, bottom: 0.85 },
};
const PEARL: typeof FACE = {
  front: { left: 0.45, right: 0.55, top: 0.3, bottom: 0.44 },
  side: { left: 0, right: 0.11, top: 0.26, bottom: 0.4 },
};

export const TIDELOTL_GUEST = {
  tidelotl: {
    name: "Tidelotl",
    element: "water",
    keeper: true,
    face: FACE,
    crown: PEARL,
    prepare: async () =>
      (
        await withKeeperArt("tidelotl", import("./tidelotl-rig"))
      ).prepareTidelotl(),
  },
} satisfies Record<string, Guest>;
