/** Prismell, chapter 5's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

export const PRISMELL_GUEST = {
  prismell: {
    name: "Prismell",
    element: "light",
    keeper: true,
    girth: 2,
    prepare: async () =>
      (
        await withKeeperArt("prismell", import("./prismell-rig"))
      ).preparePrismell(),
  },
} satisfies Record<string, Guest>;
