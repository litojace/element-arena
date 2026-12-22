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
import { COPIES, copyBox, copyPicture } from "../scenery/gardens-copies";
import { WIDE_LIGHTS } from "../scenery/gardens-lights";
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY: ScenePiece[] = [{ picture: "gardens-far" }];

/** Inkpurr's copies, their grins coming in one by one. */
const GRINS: ScenePiece[] = COPIES.map((place, i) => ({
  picture: copyPicture(i),
  box: copyBox(place),
  at: place.at,
}));

export const GARDENS_BACKDROPS = {
  "gardens-wide": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }] },
    ground: "painted",
    light: "moon",
  },
  "gardens-wide-copies": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }, ...GRINS] },
    ground: "painted",
    light: "moon",
  },
  "gardens-wide-lit": {
    layers: {
      far: SKY,
      mid: [
        { picture: "gardens-wide" },
        { picture: "gardens-wide-near", box: WIDE_LIGHTS.near },
        { picture: "gardens-wide-middle", box: WIDE_LIGHTS.middle },
        { picture: "gardens-wide-last", box: WIDE_LIGHTS.far },
      ],
    },
    ground: "painted",
    light: "moon",
  },
  "gardens-wide-close": {
    layers: {
      far: [{ picture: "gardens-far-soft" }],
      mid: [{ picture: "gardens-wide-soft" }],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
