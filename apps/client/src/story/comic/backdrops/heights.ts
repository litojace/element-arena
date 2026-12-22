/**
 * Dozy Heights (chapter 4; painted by scenery/paint/heights.ts):
 *
 * - far: the dusk sky with its stars and crescent moon, the sea of cloud,
 *   and the Cloud Deck high over the town, Snoozaku's nest of cushions on it
 *   under a gilded crescent;
 * - middle: the floating stones: Pillow Port and its dock, the Sheep Field,
 *   the Observatory, the rope bridges and the marble steps between them;
 * - near: the rail of the airship you wake on.
 */
import type { Backdrop } from "./backdrop";

export const HEIGHTS_BACKDROPS = {
  "heights-wide": {
    layers: {
      far: [{ picture: "heights-far" }],
      mid: [{ picture: "heights-mid" }],
      near: [{ picture: "heights-rail", anchor: "left" }],
    },
    ground: "painted",
    light: "dusk",
  },
} satisfies Record<string, Backdrop>;
