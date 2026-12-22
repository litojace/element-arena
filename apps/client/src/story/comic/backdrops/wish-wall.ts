/**
 * The Wish Wall on Candlewax Peaks' east side (chapter 6, panels 7 and 7a;
 * painted by scenery/paint/wish-wall.ts): by night, at first light, and the
 * one turning into the other; and at dawn once more, its lanterns taken down
 * into the festival's kiosk (scenery/paint/festival-kiosk.ts).
 */
import type { Backdrop } from "./backdrop";

/** The first light comes up over the night. */
const DAYBREAK = { at: 200, over: 1000 } as const;

export const WISH_WALL_BACKDROPS = {
  "wish-wall-night": {
    layers: {
      far: [{ picture: "wish-wall-night-far" }],
      mid: [{ picture: "wish-wall-night" }],
    },
    ground: "painted",
    light: "dim",
  },
  "wish-wall-dawn": {
    layers: {
      far: [{ picture: "wish-wall-dawn-far" }],
      mid: [{ picture: "wish-wall-dawn" }],
    },
    ground: "painted",
  },
  "wish-wall-cleared": {
    layers: {
      far: [{ picture: "wish-wall-dawn-far" }],
      mid: [
        { picture: "wish-wall-bare" },
        { picture: "festival-kiosk", box: { x: 2060, y: 90, w: 900, h: 760 } },
      ],
    },
    ground: "painted",
  },
  "wish-wall-daybreak": {
    layers: {
      far: [
        { picture: "wish-wall-night-far" },
        { picture: "wish-wall-dawn-far", ...DAYBREAK },
      ],
      mid: [
        { picture: "wish-wall-night" },
        { picture: "wish-wall-dawn", ...DAYBREAK },
      ],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
