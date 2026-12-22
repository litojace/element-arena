/** The Gladiators' Camp and Echo Canyon's mouth (scenery/paint/camp.ts). */
import type { Backdrop } from "./backdrop";

export const CAMP_BACKDROPS = {
  camp: {
    layers: {
      far: [
        { picture: "camp-far" },
        { picture: "vale-birds", anchor: "flock", motion: "glide" },
      ],
      mid: [{ picture: "camp-mid" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
