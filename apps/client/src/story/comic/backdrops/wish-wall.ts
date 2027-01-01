/**
 * The Wish Wall on Candlewax Peaks' east side (chapter 6, panels 7 and 7a;
 * painted by scenery/paint/wish-wall.ts): by night, at first light, and the
 * one turning into the other; and at dawn once more, its lanterns taken down
 * into the festival's kiosk (scenery/paint/festival-kiosk.ts).
 */
import type { Backdrop, Floor } from "./backdrop";
import { HIGH_LEFT } from "./ground-lights";
import { DAWN_CLOUDS, NIGHT_CLOUDS } from "./peaks-clouds";

/** The bench, up to the foot of the Wall. */
const FLOOR: Floor = {
  eye: 44,
  wall: 22,
  things: [
    { what: "the crystals", from: 390, to: 470, foot: 12 },
    { what: "the candles", from: 620, to: 785, foot: 15 },
    { what: "the candles", from: 2430, to: 2510, foot: 19.5 },
    { what: "the candles", from: 2870, to: 3060, foot: 14.5 },
    { what: "the crystals", from: 3190, to: 3310, foot: 13 },
  ],
};

/** The same with the kiosk on it, nearer than anyone (its box, below). */
const FLOOR_WITH_KIOSK: Floor = {
  ...FLOOR,
  things: [
    ...FLOOR.things!,
    { what: "the kiosk", from: 2060, to: 2960, foot: 5.5 },
  ],
};

/** The first light comes up over the night. */
const DAYBREAK = { at: 200, over: 1000 } as const;

export const WISH_WALL_BACKDROPS = {
  "wish-wall-night": {
    layers: {
      far: [{ picture: "wish-wall-night-far" }, NIGHT_CLOUDS],
      mid: [{ picture: "wish-wall-night" }],
    },
    ground: "painted",
    floor: FLOOR,
    shadows: HIGH_LEFT,
    light: "dim",
  },
  "wish-wall-dawn": {
    layers: {
      far: [{ picture: "wish-wall-dawn-far" }, DAWN_CLOUDS],
      mid: [{ picture: "wish-wall-dawn" }],
    },
    ground: "painted",
    floor: FLOOR,
    shadows: HIGH_LEFT,
  },
  "wish-wall-cleared": {
    layers: {
      far: [{ picture: "wish-wall-dawn-far" }, DAWN_CLOUDS],
      mid: [
        { picture: "wish-wall-bare" },
        { picture: "festival-kiosk", box: { x: 2060, y: 90, w: 900, h: 760 } },
      ],
    },
    ground: "painted",
    floor: FLOOR_WITH_KIOSK,
    shadows: HIGH_LEFT,
  },
  "wish-wall-daybreak": {
    layers: {
      far: [
        { picture: "wish-wall-night-far" },
        NIGHT_CLOUDS,
        { picture: "wish-wall-dawn-far", ...DAYBREAK },
        { ...DAWN_CLOUDS, ...DAYBREAK },
      ],
      mid: [
        { picture: "wish-wall-night" },
        { picture: "wish-wall-dawn", ...DAYBREAK },
      ],
    },
    ground: "painted",
    floor: FLOOR,
    shadows: HIGH_LEFT,
  },
} satisfies Record<string, Backdrop>;
