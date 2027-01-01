/**
 * The Vale from the top of the tallest column (scripts/comic-blender/column_top).
 *
 * No floor of its own: the land is far below (eye line 44). The cast stands
 * on the column's top, the panel's own prop, a round of stone with its
 * middle at about 24.
 */
import type { Backdrop } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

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
    shadows: LOW_LEFT,
  },
} satisfies Record<string, Backdrop>;
