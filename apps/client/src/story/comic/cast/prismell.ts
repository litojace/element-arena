/** Prismell, chapter 5's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

export const PRISMELL_GUEST = {
  prismell: {
    name: "Prismell",
    element: "light",
    keeper: true,
    // Its cheeks and its smile, under the stalks its eyes are on.
    face: {
      front: { left: 0.16, right: 0.69, top: 0.46, bottom: 0.74 },
      side: { left: 0, right: 0.34, top: 0.47, bottom: 0.75 },
    },
    // Its eyes, up on their stalks, and its glasses.
    crown: {
      front: { left: 0.06, right: 0.8, top: 0, bottom: 0.27 },
      side: { left: 0, right: 0.32, top: 0, bottom: 0.3 },
    },
    prepare: async () =>
      (
        await withKeeperArt("prismell", import("./prismell-rig"))
      ).preparePrismell(),
  },
} satisfies Record<string, Guest>;
