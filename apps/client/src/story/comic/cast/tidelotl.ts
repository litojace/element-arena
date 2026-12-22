/** Tidelotl, chapter 2's Keeper: the raid boss's own art and rig. */
import type { Guest } from "./guest";

export const TIDELOTL_GUEST = {
  tidelotl: {
    name: "Tidelotl",
    element: "water",
    girth: 1.5,
    prepare: async () => (await import("./tidelotl-rig")).prepareTidelotl(),
  },
} satisfies Record<string, Guest>;
