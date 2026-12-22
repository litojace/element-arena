/** Prismell, chapter 5's Keeper: the raid boss's own art and rig. */
import type { Guest } from "./guest";

export const PRISMELL_GUEST = {
  prismell: {
    name: "Prismell",
    element: "light",
    keeper: true,
    girth: 2,
    prepare: async () => (await import("./prismell-rig")).preparePrismell(),
  },
} satisfies Record<string, Guest>;
