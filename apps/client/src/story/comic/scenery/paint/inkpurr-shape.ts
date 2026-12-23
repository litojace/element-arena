/**
 * Inkpurr's shape (chapter 2's last page), in the dark its lanterns left.
 */
import { inkPlacements, inkPose, type InkCue } from "../../../../boss-inkpurr";
import { keeperShapeSet } from "./keeper-shape";

/** At ease, three-quarter on, as in its briefing. */
const STANDING: InkCue = {
  clock: 0,
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: false,
};

export const INKPURR_SHAPE_SET = keeperShapeSet({
  id: "inkpurr-shape",
  boss: "gloomshade",
  size: { w: 552, h: 456 },
  stands: { x: 276, y: 414, k: 2.3 },
  // Its roster violet (#9c7bff) in the dark, and the dark under it.
  tint: { top: [92, 70, 160], foot: [38, 28, 74], hides: 0.84 },
  atRest({ build, pieces }) {
    const P = inkPose(STANDING);
    build.temper?.settle(P, STANDING);
    return {
      pieces: pieces(),
      images: inkPlacements(P, { facing: 1, phase: 1, clock: 0 }, build)
        .placements,
    };
  },
});
