/** Lumiwick, chapter 6's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { FacePlace, Guest } from "./guest";

/** Its face, between its cap and its feet: the same from the front and the
 *  side. A tail comes down beside its flame, which the story talks of. */
const FACE: FacePlace = {
  left: 0.26,
  right: 0.74,
  top: 0.06,
  bottom: 0.88,
  aim: 0.64,
};

export const LUMIWICK_GUEST = {
  lumiwick: {
    name: "Lumiwick",
    element: "fire",
    keeper: true,
    face: { front: FACE, side: FACE },
    prepare: async () =>
      (
        await withKeeperArt("lumiwick", import("./lumiwick-rig"))
      ).prepareLumiwick(),
  },
} satisfies Record<string, Guest>;
