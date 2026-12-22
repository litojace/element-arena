/** The Vale from the top of the tallest column (scenery/paint/heights.ts). */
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
