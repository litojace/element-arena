/**
 * Snoozaku's shape (chapter 3's last page), in its lilac dusk.
 */
import {
  snoozakuPlacements,
  snoozakuPose,
  type SnoozakuCue,
} from "../../../../boss-snoozaku";
import { hex } from "./brush";
import { keeperShapeSet } from "./keeper-shape";

const STANDING: SnoozakuCue = {
  time: 0,
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  roarAge: 99,
  nightmareAge: 99,
  exposed: false,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  stride: 0,
  speed: 0,
};

export const SNOOZAKU_SHAPE_SET = keeperShapeSet({
  id: "snoozaku-shape",
  boss: "somnara",
  size: { w: 552, h: 600 },
  stands: { x: 284, y: 552, k: 1.95 },
  // Its roster lilac (#c9a3ff) at dusk, and the dark under it.
  tint: { top: hex("#8f6fc4"), foot: hex("#33265e"), hides: 0.84 },
  atRest({ build, pieces }) {
    const P = snoozakuPose(STANDING);
    build.temper?.settle(P, STANDING);
    return {
      pieces: pieces(),
      images: snoozakuPlacements(P, 1, 1, 0, true, build).images,
    };
  },
});
