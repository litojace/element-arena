/**
 * The Lancer's Court (chapter 5; painted by scenery/paint/lancers-court.ts):
 * the Sun Atrium far behind, the court before its colonnade, and the near
 * wall's rim along the foot.
 */
import { COURT_BOXES } from "../scenery/lancers-court-places";
import type { Backdrop } from "./backdrop";

export const LANCERS_COURT_BACKDROPS = {
  "lancers-court": {
    layers: {
      far: [{ picture: "lancers-court-far" }],
      mid: [{ picture: "lancers-court" }],
      near: [{ picture: "lancers-court-rim", box: COURT_BOXES.rim }],
    },
    ground: "painted",
  },
  "lancers-court-soft": {
    layers: {
      far: [{ picture: "lancers-court-far-soft" }],
      mid: [{ picture: "lancers-court-soft" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
