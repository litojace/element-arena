/**
 * Candlewax Peaks from the road in, at dusk (chapter 6; painted by
 * scenery/paint/peaks.ts):
 *
 * - far: the deep orange sky, the far cones and the lava field;
 * - middle: the slope in its benches, Hearthhollow's nine cold houses, the
 *   Wax Steps under their wax, the Wish Wall and the Terrace on top;
 * - near: the cold offering urn by the road, a web across its mouth.
 */
import type { Backdrop, Floor } from "./backdrop";
import { HIGH_LEFT } from "./ground-lights";
import { DUSK_CLOUDS } from "./peaks-clouds";

/** The lava field, up to the slope's first cliff. */
const FLOOR: Floor = {
  eye: 44,
  wall: 10,
  things: [
    { what: "the crystals", from: 560, to: 700, foot: 6 },
    { what: "the candles", from: 1030, to: 1090, foot: 4.5 },
    { what: "the candles", from: 2560, to: 2660, foot: 5 },
    { what: "the crystals", from: 2740, to: 2830, foot: 7 },
    { what: "the candles", from: 3000, to: 3100, foot: 3 },
  ],
};

export const PEAKS_BACKDROPS = {
  "peaks-wide": {
    layers: {
      far: [{ picture: "peaks-far" }, DUSK_CLOUDS],
      mid: [{ picture: "peaks-mid" }],
      near: [{ picture: "peaks-urn", anchor: "left" }],
    },
    ground: "painted",
    floor: FLOOR,
    shadows: HIGH_LEFT,
    light: "dusk",
  },
} satisfies Record<string, Backdrop>;
