/** Lumiwick, chapter 6's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FaceSpot, Guest } from "./guest";

/** Its face, on the lantern, above its curl. */
const FACE: FaceSpot = { left: 0.26, right: 0.74, top: 0.06, bottom: 0.88 };

export const LUMIWICK_GUEST = {
  lumiwick: {
    name: "Lumiwick",
    element: "fire",
    keeper: true,
    girth: 1.2,
    face: { front: FACE, side: FACE },
    prepare: async () =>
      (
        await withKeeperArt("lumiwick", import("./lumiwick-rig"))
      ).prepareLumiwick(),
  },
} satisfies Record<string, Guest>;
