/** Fawnfare, the little one of the Hum: its own art and rig (story/fawnfare/). */
import type { Guest } from "./guest";

export const FAWNFARE_GUEST = {
  fawnfare: {
    name: "Fawnfare",
    element: "nature",
    prepare: async () =>
      (await import("./fawnfare-guest-rig")).prepareFawnfare(),
  },
} satisfies Record<string, Guest>;
