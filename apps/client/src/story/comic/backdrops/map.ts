/**
 * The world map as a scene (chapter 7, panel 18, and the finale's
 * "Previously"): the map the player flies over, at night, painted by its own
 * scripts (scripts/world-map-paint). The Spire's crystal dips, then the way
 * back shows and the light in Stonewool Vale.
 */
import { MAP_LIGHTS } from "../scenery/map-lights";
import type { Backdrop } from "./backdrop";

export const MAP_BACKDROPS = {
  "map-night": {
    layers: {
      mid: [
        { picture: "map-night" },
        {
          picture: "map-spire-light",
          box: MAP_LIGHTS.spire,
          motion: "breathe",
        },
        {
          picture: "map-way-back",
          box: MAP_LIGHTS.wayBack,
          at: 2200,
          over: 700,
        },
        {
          picture: "map-vale-light",
          box: MAP_LIGHTS.vale,
          at: 3000,
          over: 900,
        },
      ],
    },
    ground: "none",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
