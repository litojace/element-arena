/**
 * Stonewool Vale by day (chapter 1; painted by scenery/paint/vale.ts):
 *
 * - far: the morning sky, the far range, the red mesas with their amber
 *   seams, the Coliseum small on the horizon with its gate shut; over it
 *   the cotton clouds, drifting, and a few birds gliding across;
 * - middle: the hills, the road east between pale woolly grass, the pines
 *   and the Trail's End signpost, the well, walls and sheep, where the
 *   cast stands;
 * - near: what frames the shot in front of the cast (a tuft with flowers,
 *   swaying).
 *
 * A close shot shows far and middle out of focus (painted so).
 *
 * Where to stand (backdrop.ts): Eye line 44. The road 26 to 10; the feet of the
 * well, the signpost and the trees 26 and up, so nothing tall stands on the
 * road. The cast: 12 to 19.
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY: ScenePiece[] = [
  { picture: "vale-far" },
  { picture: "vale-clouds", anchor: "top", motion: "drift" },
  { picture: "vale-birds", anchor: "flock", motion: "glide" },
];

export const VALE_BACKDROPS = {
  "vale-wide": {
    layers: {
      far: SKY,
      mid: [{ picture: "vale-mid" }],
      near: [{ picture: "vale-near", anchor: "left", motion: "sway" }],
    },
    ground: "painted",
  },
  "vale-medium": {
    layers: { far: SKY, mid: [{ picture: "vale-mid" }] },
    ground: "painted",
  },
  "vale-close": {
    layers: {
      far: [{ picture: "vale-far-soft" }],
      mid: [{ picture: "vale-mid-soft" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
