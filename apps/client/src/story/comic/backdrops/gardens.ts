/**
 * Inkwell Gardens, where it is always night (chapter 3; painted by
 * scenery/paint/gardens.ts):
 *
 * - far: the night sky, the crescent moon, the hills beyond the Yard;
 * - middle: the garden from the water: the jetty and the quay where the
 *   cast stands, the teahouse, the hedge maze, the pond, up to the Lantern
 *   Yard's wall. Its lanterns are out; each group's light is a picture over
 *   the unlit one.
 *
 * A close shot shows both out of focus (painted so).
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY: ScenePiece[] = [{ picture: "gardens-far" }];

export const GARDENS_BACKDROPS = {
  "gardens-wide": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }] },
    ground: "painted",
  },
  "gardens-wide-lit": {
    layers: {
      far: SKY,
      mid: [
        { picture: "gardens-wide" },
        { picture: "gardens-wide-near" },
        { picture: "gardens-wide-middle" },
        { picture: "gardens-wide-last" },
      ],
    },
    ground: "painted",
  },
  "gardens-wide-close": {
    layers: {
      far: [{ picture: "gardens-far-soft" }],
      mid: [{ picture: "gardens-wide-soft" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
