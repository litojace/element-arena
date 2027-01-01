/**
 * Sandstorm Canyon at dusk (chapter 6, panels 5, 5a and 6; painted by
 * scenery/paint/sandstorm.ts): the far mesas in the last light, then the
 * canyon's walls, its hoodoos and its sand. The flat-topped rock someone
 * stands on or behind is a prop, `sandstorm-rock`.
 */
import type { Backdrop, Floor } from "./backdrop";
import { HIGH_LEFT } from "./ground-lights";
import { DUSK_CLOUDS } from "./peaks-clouds";

/** The sand, up to the canyon's walls. */
const FLOOR: Floor = {
  eye: 44,
  wall: 27,
  things: [
    { what: "a cactus", from: 620, to: 660, foot: 21 },
    { what: "a hoodoo", from: 1035, to: 1145, foot: 24.5 },
    { what: "a hoodoo", from: 1120, to: 1260, foot: 25 },
    { what: "a hoodoo", from: 2360, to: 2510, foot: 25 },
    { what: "a hoodoo", from: 2520, to: 2620, foot: 23 },
    { what: "a cactus", from: 2990, to: 3030, foot: 20 },
  ],
};

export const SANDSTORM_BACKDROPS = {
  sandstorm: {
    layers: {
      far: [{ picture: "sandstorm-far" }, DUSK_CLOUDS],
      mid: [{ picture: "sandstorm-mid" }],
    },
    ground: "painted",
    floor: FLOOR,
    shadows: HIGH_LEFT,
    light: "late",
  },
} satisfies Record<string, Backdrop>;
