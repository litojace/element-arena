/**
 * Coilworks (chapter 7; painted by scenery/paint/coilworks*.ts).
 */
import type { Backdrop } from "./backdrop";

export const COILWORKS_BACKDROPS = {
  /** The works floor: the band's eight chairs, one empty. */
  "coilworks-floor": {
    layers: { mid: [{ picture: "coilworks-floor" }] },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
