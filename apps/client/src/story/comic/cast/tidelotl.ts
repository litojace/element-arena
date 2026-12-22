/** Tidelotl, chapter 2's Keeper: the raid boss's own art and rig. */
import type { FaceSpot, Guest } from "./guest";

/** Under the ribbons and between the gills, from the front and the side. */
const FACE: FaceSpot = { left: 0.22, right: 0.78, top: 0.12, bottom: 0.95 };

export const TIDELOTL_GUEST = {
  tidelotl: {
    name: "Tidelotl",
    element: "water",
    keeper: true,
    face: { front: FACE, side: FACE },
    girth: 1.5,
    prepare: async () => (await import("./tidelotl-rig")).prepareTidelotl(),
  },
} satisfies Record<string, Guest>;
