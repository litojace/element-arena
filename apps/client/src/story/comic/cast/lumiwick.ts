/** Lumiwick, chapter 6's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FaceSpot, Guest } from "./guest";

/** Its face, between its cap and its feet; from the side, its front half. */
const FACE: Record<"front" | "side", FaceSpot> = {
  front: { left: 0.26, right: 0.74, top: 0.06, bottom: 0.88 },
  side: { left: 0, right: 0.5, top: 0.06, bottom: 0.88 },
};
/** The flame on its cap. */
const FLAME: typeof FACE = {
  front: { left: 0.47, right: 0.59, top: 0, bottom: 0.15 },
  side: { left: 0.31, right: 0.5, top: 0, bottom: 0.15 },
};

export const LUMIWICK_GUEST = {
  lumiwick: {
    name: "Lumiwick",
    element: "fire",
    keeper: true,
    face: FACE,
    crown: FLAME,
    prepare: async () =>
      (
        await withKeeperArt("lumiwick", import("./lumiwick-rig"))
      ).prepareLumiwick(),
  },
} satisfies Record<string, Guest>;
