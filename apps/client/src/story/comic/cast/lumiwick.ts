/** Lumiwick, chapter 6's Keeper: the raid boss's own art and rig. */
import type { Guest } from "./guest";

export const LUMIWICK_GUEST = {
  lumiwick: {
    name: "Lumiwick",
    element: "fire",
    girth: 1.2,
    prepare: async () => (await import("./lumiwick-rig")).prepareLumiwick(),
  },
} satisfies Record<string, Guest>;
