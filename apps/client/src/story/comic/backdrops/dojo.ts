/**
 * The Bamboo Dojo's deck by the Promenade (chapter 5; modeled in
 * scripts/comic-blender, its glow painted by scenery/paint/dojo.ts): far, the glass roofs and the Atrium's glow;
 * middle, the deck; near, the Mirror Garden's stone lantern.
 */
import { DOJO_BOXES } from "../scenery/dojo-places";
import { GARDEN_BOXES } from "../scenery/mirror-garden-places";
import type { Backdrop, GroundLight } from "./backdrop";

/** The Glare over the fence, from the right: the screen's falls to the left. */
const SHADOWS: GroundLight = { from: "right", reach: 0.7, dark: 0.5 };

export const DOJO_BACKDROPS = {
  dojo: {
    layers: {
      far: [
        { picture: "dojo-far" },
        { picture: "dojo-glow", box: DOJO_BOXES.glow, motion: "breathe" },
      ],
      mid: [{ picture: "dojo" }],
      near: [{ picture: "mirror-garden-lantern", box: GARDEN_BOXES.lantern }],
    },
    ground: "painted",
    shadows: SHADOWS,
    floor: {
      eye: 44,
      wall: 25,
      things: [{ what: "the screen", from: 1030, to: 1410, foot: 21.5 }],
    },
  },
} satisfies Record<string, Backdrop>;
