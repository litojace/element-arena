/**
 * The world map as a scene (chapter 7, panel 18; painted by scenery/paint/
 * map-night.ts): at night, the Spire's light dipping, then the way back and
 * the light under Stonewool Vale.
 */
import type { Backdrop } from "./backdrop";

export const MAP_BACKDROPS = {
  "map-night": {
    layers: {
      mid: [
        { picture: "map-night" },
        { picture: "map-spire-light", motion: "breathe" },
        { picture: "map-way-back", at: 2200, over: 700 },
        { picture: "map-vale-light", at: 3000, over: 900 },
      ],
    },
    ground: "none",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
