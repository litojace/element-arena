/**
 * The tram depot's roof (chapter 7, panels 3 to 4; modeled in scripts/
 * comic-blender/coil_neon): the Neon Rooftop court from the side, in the rain.
 *
 * A champion is 34 tall with its feet at 14, and (44 - feet) x 1.13 tall at
 * any depth: from 7, the near kerb, to where the `floor` ends.
 */
import type { Backdrop, Floor } from "./backdrop";
import {
  RAIN_BEHIND,
  RAIN_FAR,
  rainLands,
  rainNear,
  type RainLight,
} from "./rain";
import { ROOF_STORM, softly } from "./split-storm";

/** The court, up to its far kerb. */
const ROOF: Floor = {
  eye: 44,
  wall: 27,
  things: [
    { what: "the water tank", from: 195, to: 405, foot: 28 },
    { what: "the skylight", from: 505, to: 810, foot: 24 },
  ],
};

/** Its four signs. */
const SIGNS: RainLight[] = [
  { x: 655, y: 330, r: 400, color: "#ff4fa3" },
  { x: 1420, y: 350, r: 260, color: "#ffc04e" },
  { x: 2450, y: 340, r: 340, color: "#3fd8e8" },
  { x: 2905, y: 335, r: 300, color: "#a878ff" },
];

export const NEON_ROOF_BACKDROPS = {
  "neon-roof": {
    layers: {
      far: [...ROOF_STORM, RAIN_FAR],
      mid: [
        { picture: "neon-roof" },
        rainLands({
          lights: SIGNS,
          floor: ROOF,
          ledges: [{ y: 464, from: 420, to: 3600 }],
          puddles: [
            { x: 970, y: 718, w: 220 },
            { x: 2070, y: 824, w: 180 },
            { x: 2890, y: 722, w: 230 },
          ],
        }),
      ],
      near: [rainNear(SIGNS)],
    },
    ground: "painted",
    floor: ROOF,
    light: "moon",
  },
  "neon-roof-close": {
    layers: {
      far: softly(ROOF_STORM),
      mid: [{ picture: "neon-roof-soft" }, RAIN_BEHIND],
    },
    ground: "painted",
    floor: ROOF,
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
