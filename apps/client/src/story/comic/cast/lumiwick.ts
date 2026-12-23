/** Lumiwick, chapter 6's Keeper: the raid boss's own art and rig. */
import type { FaceSpot, Guest } from "./guest";

/** Its face, between its cap and its feet: the same from the front and the side. */
const FACE: FaceSpot = { left: 0.26, right: 0.74, top: 0.06, bottom: 0.88 };

export const LUMIWICK_GUEST = {
  lumiwick: {
    name: "Lumiwick",
    element: "fire",
    keeper: true,
    face: { front: FACE, side: FACE },
    girth: 1.2,
    prepare: async () => (await import("./lumiwick-rig")).prepareLumiwick(),
  },
} satisfies Record<string, Guest>;
