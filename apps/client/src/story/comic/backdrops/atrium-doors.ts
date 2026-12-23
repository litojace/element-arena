/**
 * Close before the Sun Atrium's bronze doors, in the full Glare (chapter 5;
 * painted by scenery/paint/atrium-doors.ts).
 */
import { DOORS_BOX } from "../scenery/atrium-doors-places";
import type { Backdrop } from "./backdrop";

export const ATRIUM_DOORS_BACKDROPS = {
  "atrium-doors": {
    layers: {
      mid: [
        { picture: "atrium-doors" },
        {
          picture: "atrium-doors-shine",
          box: DOORS_BOX.shine,
          motion: "breathe",
        },
      ],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
