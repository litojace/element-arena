/** Lumiwick, chapter 6's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FaceSpot, Guest } from "./guest";

/** Its face is its whole balloon: a tail stops at the balloon's edge. */
const FACE: Record<"front" | "side", FaceSpot> = {
  front: { left: 0.07, right: 0.81, top: 0.15, bottom: 0.67 },
  side: { left: 0.18, right: 0.98, top: 0.15, bottom: 0.67 },
};
/** The cap of its balloon, and the flag on it. */
const FLAG: typeof FACE = {
  front: { left: 0.29, right: 0.6, top: 0, bottom: 0.19 },
  side: { left: 0.41, right: 0.74, top: 0, bottom: 0.19 },
};

export const LUMIWICK_GUEST = {
  lumiwick: {
    name: "Lumiwick",
    element: "fire",
    keeper: true,
    face: FACE,
    crown: FLAG,
    prepare: async () =>
      (
        await withKeeperArt("lumiwick", import("./lumiwick-rig"))
      ).prepareLumiwick(),
  },
} satisfies Record<string, Guest>;
