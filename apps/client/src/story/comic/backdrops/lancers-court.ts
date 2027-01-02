/**
 * The Lancer's Court (chapter 5; modeled in scripts/comic-blender, the
 * lanes of light painted by scenery/paint/lancers-court.ts):
 * the Sun Atrium far behind, the court before its colonnade, and the near
 * wall's rim along the foot.
 */
import { COURT_BOXES } from "../scenery/lancers-court-places";
import type { Backdrop, Floor } from "./backdrop";

/** The court, sunk below its garden; its steps go up at the back. */
const FLOOR: Floor = {
  eye: 44,
  wall: 33.5,
  things: [{ what: "the steps", from: 1455, to: 2145, foot: 32.5 }],
};

export const LANCERS_COURT_BACKDROPS = {
  "lancers-court": {
    layers: {
      far: [{ picture: "lancers-court-far" }],
      mid: [{ picture: "lancers-court" }],
      near: [{ picture: "lancers-court-rim", box: COURT_BOXES.rim }],
    },
    ground: "painted",
    floor: FLOOR,
  },
  "lancers-court-soft": {
    layers: {
      far: [{ picture: "lancers-court-far-soft" }],
      mid: [{ picture: "lancers-court-soft" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
