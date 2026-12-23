/**
 * The Vale from the top of the tallest column (scenery/paint/heights.ts).
 *
 * Where to stand (backdrop.ts): Eye line 44, the land far below. The cast
 * stands on the column's top, which is the panel's own prop: a round of
 * stone, its middle about 24.
 */
import type { Backdrop } from "./backdrop";

export const HEIGHTS_BACKDROPS = {
  heights: {
    layers: {
      far: [
        { picture: "heights-far" },
        { picture: "vale-clouds", anchor: "top", motion: "drift" },
        { picture: "vale-birds", anchor: "flock", motion: "glide" },
      ],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
