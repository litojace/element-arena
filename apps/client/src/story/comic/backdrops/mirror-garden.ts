/**
 * The Mirror Garden, behind the Promenade's glass roof (chapter 5; painted
 * by scenery/paint/mirror-garden.ts): far, the sky and the roof; middle,
 * hedges and gilt mirrors. Its stone lantern stands near in the Dojo
 * (dojo.ts), clear of this garden's cast. The light of the last
 * mirror and the rainbow it throws come in as the panel plays.
 */
import { GARDEN_BOXES } from "../scenery/mirror-garden-places";
import type { Backdrop, ScenePiece } from "./backdrop";

const FAR: ScenePiece[] = [{ picture: "mirror-garden-far" }];

export const MIRROR_GARDEN_BACKDROPS = {
  "mirror-garden": {
    layers: { far: FAR, mid: [{ picture: "mirror-garden" }] },
    ground: "painted",
  },
  /** The mirror turns, and its rainbow lies on the hedge. */
  "mirror-garden-rainbow": {
    layers: {
      far: FAR,
      mid: [
        { picture: "mirror-garden" },
        { picture: "mirror-garden-beam", box: GARDEN_BOXES.beam, at: 1700 },
        {
          picture: "mirror-garden-rainbow",
          box: GARDEN_BOXES.rainbow,
          at: 2000,
        },
      ],
    },
    ground: "painted",
  },
  "mirror-garden-soft": {
    layers: {
      far: [{ picture: "mirror-garden-far-soft" }],
      mid: [{ picture: "mirror-garden-soft" }],
    },
    ground: "painted",
  },
  /**
   * The lily pond from above; whoever lies at its middle floats: the
   * panel's props are the rings under them and the water over their edge.
   */
  "mirror-garden-pond": {
    layers: {
      mid: [{ picture: "mirror-garden-pond" }],
      near: [{ picture: "mirror-garden-lilies", box: GARDEN_BOXES.lilies }],
    },
    ground: "painted",
  },
  /** The same pond from its near bank, where the cast stands. */
  "mirror-garden-bank": {
    layers: { far: FAR, mid: [{ picture: "mirror-garden-bank" }] },
    ground: "painted",
  },
  /** The garden's gate, and the wall of light behind it. */
  "mirror-garden-gate": {
    layers: { far: FAR, mid: [{ picture: "mirror-garden-gate" }] },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
