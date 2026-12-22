/** Snoozaku, chapter 4's Keeper: the raid boss's own art and rig. */
import type { Guest } from "./guest";

export const SNOOZAKU_GUEST = {
  snoozaku: {
    name: "Snoozaku",
    element: "psychic",
    keeper: true,
    girth: 2,
    prepare: async () => (await import("./snoozaku-rig")).prepareSnoozaku(),
  },
} satisfies Record<string, Guest>;
