/**
 * The Gladiators' Camp and Echo Canyon's mouth (scenery/paint/camp.ts).
 *
 * Where to stand (backdrop.ts): Eye line 44. The fence's posts 23, the tents'
 * feet 17 and 18, the sword rack's 16, all outside the ring of sand (27 to
 * 2). The cast, on the sand: 9 to 15.
 */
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
