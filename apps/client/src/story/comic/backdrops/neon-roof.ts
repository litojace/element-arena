/**
 * The tram depot's roof (chapter 7, panels 3 to 4; modeled in scripts/
 * comic-blender/coil_neon): the Neon Rooftop court from the side, in the rain.
 *
 * A champion is 34 tall with its feet at 14, and (44 - feet) x 1.13 tall at
 * any depth: from 7, the near kerb, to where the `floor` ends.
 */
import type { Backdrop, Floor } from "./backdrop";
import { TOWN_STORM, TOWN_STORM_SOFT } from "./split-storm";

/** The court, up to its far kerb. */
const ROOF: Floor = {
  eye: 44,
  wall: 27,
  things: [
    { what: "the water tank", from: 195, to: 405, foot: 28 },
    { what: "the skylight", from: 505, to: 810, foot: 24 },
  ],
};

export const NEON_ROOF_BACKDROPS = {
  "neon-roof": {
    layers: {
      far: TOWN_STORM,
      mid: [{ picture: "neon-roof" }],
      near: [{ picture: "coilworks-rain" }],
    },
    ground: "painted",
    floor: ROOF,
    light: "moon",
  },
  "neon-roof-close": {
    layers: {
      far: TOWN_STORM_SOFT,
      mid: [{ picture: "neon-roof-soft" }],
    },
    ground: "painted",
    floor: ROOF,
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
