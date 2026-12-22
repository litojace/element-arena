/**
 * Pearlwater Shallows (chapter 2; painted by scenery/paint/shallows.ts):
 *
 * - far: the sea sky, the reef and Tidelotl's idol small on it; over it
 *   the cotton clouds, drifting;
 * - middle: the Flats at low tide, the Wreck, Driftdock with its boats on
 *   the roofs, and the boardwalk where the cast stands;
 * - near: the ladder's head and its coil of rope, bottom left.
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY: ScenePiece[] = [
  { picture: "shallows-far" },
  { picture: "shallows-clouds", anchor: "top", motion: "drift" },
];

export const SHALLOWS_BACKDROPS = {
  "shallows-wide": {
    layers: {
      far: SKY,
      mid: [{ picture: "shallows-wide" }],
      near: [{ picture: "shallows-ladder", anchor: "left" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
