/**
 * The Old Columns (chapter 1; painted by scenery/paint/columns.ts), and
 * after Pangrove's digging (scenery/paint/holes.ts).
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const FAR: ScenePiece[] = [
  { picture: "vale-far" },
  { picture: "vale-clouds", anchor: "top", motion: "drift" },
];

export const COLUMNS_BACKDROPS = {
  columns: {
    layers: { far: FAR, mid: [{ picture: "columns-mid" }] },
    ground: "painted",
  },
  "columns-dug": {
    layers: {
      far: FAR,
      mid: [{ picture: "columns-mid" }, { picture: "columns-holes" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
