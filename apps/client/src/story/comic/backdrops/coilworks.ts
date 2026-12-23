/**
 * Coilworks (chapter 7; painted by scenery/paint/coilworks*.ts).
 */
import type { Backdrop } from "./backdrop";

export const COILWORKS_BACKDROPS = {
  /** The works floor in the finale: a small cushion on the eighth chair. */
  "coilworks-eighth-chair": {
    layers: {
      mid: [
        { picture: "coilworks-floor" },
        { picture: "buzz-cushion", box: { x: 2106, y: 447, w: 108, h: 45 } },
      ],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
