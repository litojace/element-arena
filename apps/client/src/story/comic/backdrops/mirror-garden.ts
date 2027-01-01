/**
 * The Mirror Garden, behind the Promenade's glass roof (chapter 5;
 * modeled in scripts/comic-blender, what lies over it painted by
 * scenery/paint/mirror-garden.ts): far, the sky and the roof; middle,
 * hedges and gilt mirrors. Its stone lantern stands near in the Dojo
 * (dojo.ts), clear of this garden's cast. The light of the last
 * mirror and the rainbow it throws come in as the panel plays.
 */
import { GARDEN_BOXES } from "../scenery/mirror-garden-places";
import type { Backdrop, Floor, GroundLight, ScenePiece } from "./backdrop";

const FAR: ScenePiece[] = [{ picture: "mirror-garden-far" }];

/** The gravel walk, up to the lawn's curb. */
const WALK: Floor = {
  eye: 44,
  wall: 21.5,
  things: [
    { what: "the topiary's pot", from: 1250, to: 1328, foot: 20.5 },
    { what: "the big mirror", from: 2555, to: 2715, foot: 17.5 },
  ],
};

/** A high sun ahead of us, off to the right. */
const SHADOWS: GroundLight = {
  from: { x: 4600, up: 44 },
  reach: 0.5,
  dark: 0.5,
};

export const MIRROR_GARDEN_BACKDROPS = {
  "mirror-garden": {
    layers: { far: FAR, mid: [{ picture: "mirror-garden" }] },
    ground: "painted",
    shadows: SHADOWS,
    floor: WALK,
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
    shadows: SHADOWS,
    floor: WALK,
  },
  "mirror-garden-soft": {
    layers: {
      far: [{ picture: "mirror-garden-far-soft" }],
      mid: [{ picture: "mirror-garden-soft" }],
    },
    ground: "painted",
    shadows: SHADOWS,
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
    shadows: SHADOWS,
    floor: { eye: 44, wall: 14 },
  },
  /** The garden's gate, and the wall of light behind it. */
  "mirror-garden-gate": {
    layers: { far: FAR, mid: [{ picture: "mirror-garden-gate" }] },
    ground: "painted",
    shadows: { ...SHADOWS, from: { x: 2284, up: 24 } },
    floor: {
      eye: 44,
      wall: 24,
      things: [
        { what: "the topiary's pot", from: 1520, to: 1600, foot: 20 },
        { what: "the left gatepost", from: 1838, to: 1978, foot: 24 },
        { what: "the right gatepost", from: 2602, to: 2742, foot: 24 },
      ],
    },
  },
} satisfies Record<string, Backdrop>;
