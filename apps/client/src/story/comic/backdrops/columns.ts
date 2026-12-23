/**
 * The Old Columns (chapter 1; painted by scenery/paint/columns.ts), and
 * after Pangrove's digging (scenery/paint/holes.ts).
 *
 * Where to stand (backdrop.ts): Eye line 44, level ground. Feet of the
 * columns 18 to 20, of the fallen drums 18.5 and up; the holes in front lie
 * at 11, in two places (x 0.315 and 0.69 of the picture). The cast: 14 to 17.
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
