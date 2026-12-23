/** Cragmuff, chapter 1's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

export const CRAGMUFF_GUEST = {
  cragmuff: {
    name: "Cragmuff",
    element: "earth",
    keeper: true,
    girth: 1.9,
    face: {
      front: { left: 0, right: 1, top: 0, bottom: 0.72 },
      // Its head is in front of its long back.
      side: { left: 0, right: 0.45, top: 0, bottom: 0.7 },
    },
    prepare: async () =>
      (
        await withKeeperArt("cragmuff", import("./cragmuff-rig"))
      ).prepareCragmuff(),
  },
} satisfies Record<string, Guest>;
