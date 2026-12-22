/**
 * The Wish Wall on Candlewax Peaks' east side (chapter 6, panels 7 and 7a;
 * painted by scenery/paint/wish-wall.ts): by night and at first light. Both
 * stand in one frame, so a panel can turn one into the other.
 */
import type { Backdrop } from "./backdrop";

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
} satisfies Record<string, Backdrop>;
