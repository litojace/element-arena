/** Pillarfoot's square from a doorway (scenery/paint/square.ts). */
import type { Backdrop } from "./backdrop";

export const SQUARE_BACKDROPS = {
  square: {
    layers: {
      far: [
        { picture: "square-far" },
        { picture: "vale-clouds", anchor: "top", motion: "drift" },
        { picture: "vale-birds", anchor: "flock", motion: "glide" },
      ],
      mid: [{ picture: "square-mid" }],
      near: [{ picture: "square-door", anchor: "left" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
