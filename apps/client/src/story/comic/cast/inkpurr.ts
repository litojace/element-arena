/** Inkpurr, chapter 3's Keeper: the raid boss's own art and rig. */
import type { Guest } from "./guest";

export const INKPURR_GUESTS = {
  inkpurr: {
    name: "Inkpurr",
    element: "shadow",
    keeper: true,
    girth: 1.2,
    // Its tail carries a moon higher than a champion's head; its shadow is
    // cast from a lantern at its side.
    room: { top: 170, right: 230, bottom: 130 },
    prepare: async () => (await import("./inkpurr-rig")).prepareInkpurr(),
  },
} satisfies Record<string, Guest>;
