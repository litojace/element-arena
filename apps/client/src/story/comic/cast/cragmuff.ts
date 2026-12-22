/** Cragmuff, chapter 1's Keeper: the raid boss's own art and rig. */
import type { Guest } from "./guest";

export const CRAGMUFF_GUEST = {
  cragmuff: {
    name: "Cragmuff",
    element: "earth",
    keeper: true,
    girth: 1.9,
    prepare: async () => (await import("./cragmuff-rig")).prepareCragmuff(),
  },
} satisfies Record<string, Guest>;
