/**
 * The tram depot's roof (chapter 7, panels 3 to 4; painted by scenery/paint/
 * neon-roof.ts): the Neon Rooftop court from the side, in the rain.
 *
 * Where the cast stands, in percent of the panel's height from its foot
 * (`spot.bottom`). The eye line is at 44 in every picture. A champion is
 * 34 tall with its feet at 14, and (44 - feet) x 1.13 tall at any depth.
 * - Open from 7 (the near kerb) to 26. The vents' feet are at 25 to 31, the far
 *   kerb at 27, the parapet's foot at 33.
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
