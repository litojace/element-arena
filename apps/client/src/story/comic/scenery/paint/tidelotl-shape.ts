/**
 * Tidelotl's shape (chapter 1's last page), seen through deep water.
 */
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlCue,
} from "../../../../boss-tidelotl";
import { keeperShapeSet } from "./keeper-shape";

/** Standing on the shore, smug as ever. */
const STANDING: LotlCue = {
  clock: 0.3,
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  stranded: false,
  stagger: false,
  hurt: 0,
  dead: false,
  rise: 1,
  deathSink: 0,
  roarAge: 99,
};

export const TIDELOTL_SHAPE_SET = keeperShapeSet({
  id: "tidelotl-shape",
  boss: "tidewyrm",
  size: { w: 552, h: 456 },
  stands: { x: 268, y: 344, k: 1.6 },
  // The sea where the light still reaches, and under it.
  tint: { top: [31, 116, 134], foot: [15, 58, 76], hides: 0.8 },
  atRest({ build, pieces }) {
    const P = tidelotlPose(STANDING);
    Object.assign(P, {
      legF: "stand",
      legB: "stand",
      expr: "smug",
      mouth: "smirk",
    });
    build.temper?.settle(P, STANDING);
    return {
      pieces: pieces("raid"),
      images: tidelotlPlacements(P, 1, 1, false, false, "raid", build)
        .placements,
    };
  },
});
