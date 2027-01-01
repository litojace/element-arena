/**
 * The Lancer's Court (chapter 5; modeled in scripts/comic-blender, the
 * lanes of light painted by scenery/paint/lancers-court.ts):
 * the Sun Atrium far behind, the court before its colonnade, and the near
 * wall's rim along the foot.
 */
import { COURT_BOXES } from "../scenery/lancers-court-places";
import type { Backdrop, Floor, GroundLight } from "./backdrop";

/** The court, sunk below its garden; its steps go up at the back. */
const FLOOR: Floor = {
  eye: 44,
  wall: 33.5,
  things: [{ what: "the steps", from: 1455, to: 2145, foot: 32.5 }],
};

/** The Glare beyond the colonnade: its columns' fan out over the marble. */
const SHADOWS: GroundLight = {
  from: { x: 1720, up: 26 },
  reach: 0.8,
  dark: 0.4,
};

export const LANCERS_COURT_BACKDROPS = {
  "lancers-court": {
    layers: {
      far: [{ picture: "lancers-court-far" }],
      mid: [{ picture: "lancers-court" }],
      near: [{ picture: "lancers-court-rim", box: COURT_BOXES.rim }],
    },
    ground: "painted",
    shadows: SHADOWS,
    floor: FLOOR,
  },
  "lancers-court-soft": {
    layers: {
      far: [{ picture: "lancers-court-far-soft" }],
      mid: [{ picture: "lancers-court-soft" }],
    },
    ground: "painted",
    shadows: SHADOWS,
  },
} satisfies Record<string, Backdrop>;
