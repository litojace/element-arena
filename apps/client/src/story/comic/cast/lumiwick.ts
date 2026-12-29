/** Lumiwick, chapter 6's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FaceSpot, Guest } from "./guest";

/** Its face, on the front of its balloon. */
const FACE: Record<"front" | "side", FaceSpot> = {
  front: { left: 0.16, right: 0.74, top: 0.2, bottom: 0.62 },
  side: { left: 0.18, right: 0.41, top: 0.21, bottom: 0.62 },
};
/** The cap of its balloon, and the flag on it. */
const FLAG: typeof FACE = {
  front: { left: 0.3, right: 0.6, top: 0, bottom: 0.19 },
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
