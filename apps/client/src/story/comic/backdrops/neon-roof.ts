/**
 * The tram depot's roof (chapter 7, panels 3 to 4; painted by scenery/paint/
 * neon-roof.ts): the Neon Rooftop court from the side, in the rain.
 */
import type { Backdrop } from "./backdrop";

export const NEON_ROOF_BACKDROPS = {
  "neon-roof": {
    layers: {
      far: [{ picture: "coilworks-sky" }],
      mid: [{ picture: "neon-roof" }],
      near: [{ picture: "coilworks-rain" }],
    },
    ground: "painted",
    light: "moon",
  },
  "neon-roof-close": {
    layers: {
      far: [{ picture: "coilworks-sky-soft" }],
      mid: [{ picture: "neon-roof-soft" }],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
