/** The Old Columns (chapter 1; painted by scenery/paint/columns.ts). */
import type { Backdrop } from "./backdrop";

export const COLUMNS_BACKDROPS = {
  columns: {
    layers: {
      far: [
        { picture: "vale-far" },
        { picture: "vale-clouds", anchor: "top", motion: "drift" },
      ],
      mid: [{ picture: "columns-mid" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
