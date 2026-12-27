/** Prismell, chapter 5's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

export const PRISMELL_GUEST = {
  prismell: {
    name: "Prismell",
    element: "light",
    keeper: true,
    // Under its feelers: what a tail goes to, never their tips.
    face: {
      front: { left: 0.2, right: 0.8, top: 0.39, bottom: 0.8 },
      side: { left: 0, right: 0.36, top: 0.37, bottom: 0.8 },
    },
    // Its feelers.
    crown: {
      front: { left: 0.23, right: 0.78, top: 0.25, bottom: 0.4 },
      side: { left: 0, right: 0.16, top: 0.17, bottom: 0.38 },
    },
    prepare: async () =>
      (
        await withKeeperArt("prismell", import("./prismell-rig"))
      ).preparePrismell(),
  },
} satisfies Record<string, Guest>;
