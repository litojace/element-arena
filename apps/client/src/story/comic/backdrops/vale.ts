/**
 * Stonewool Vale by day (chapter 1; painted by scenery/paint/vale.ts):
 *
 * - far: the morning sky, the far range, the red mesas with their amber
 *   seams, the Coliseum small on the horizon with its gate shut; over it
 *   the cotton clouds, drifting, and a few birds gliding across;
 * - middle: the hills, the road east between pale woolly grass, the pines
 *   and the Trail's End signpost, the well, walls and sheep, where the
 *   cast stands;
 * - near: what frames the shot in front of the cast (a tuft with flowers,
 *   swaying).
 *
 * A close shot shows far and middle out of focus (painted so).
 *
 * The finale stands on the same road at night (scenery/paint/vale-night.ts).
 * The cast stands on the road, at 12 to 19; nothing tall stands on it.
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { FRAME } from "../scenery/vale-frame";
import { LOW_LEFT } from "./ground-lights";

/** The road, up to its far edge (vale-frame.ts ROAD_TOP). */
const FLOOR: Floor = { eye: 44, wall: 26 };

const SKY: ScenePiece[] = [
  { picture: "vale-far" },
  { picture: "vale-clouds", anchor: "top", motion: "drift" },
  { picture: "vale-birds", anchor: "flock", motion: "glide" },
];

/**
 * The same sky and land, seen from further along the road: the Coliseum
 * stands `right` of where it is, in parts of the panel's height.
 */
const landFrom = (right: number): ScenePiece[] =>
  SKY.map((piece) =>
    piece.picture === "vale-far"
      ? { ...piece, box: { x: right * FRAME.h, y: 0, w: FRAME.w, h: FRAME.h } }
      : piece,
  );

export const VALE_BACKDROPS = {
  "vale-wide": {
    layers: {
      far: SKY,
      mid: [{ picture: "vale-mid" }],
      near: [{ picture: "vale-near", anchor: "left", motion: "sway" }],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  "vale-medium": {
    layers: { far: SKY, mid: [{ picture: "vale-mid" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  /** Up close to the two who meet at the left of the road: the Coliseum is
   *  clear of their heads, between them and the well. */
  "vale-meeting": {
    layers: { far: landFrom(0.3), mid: [{ picture: "vale-mid" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  "vale-close": {
    layers: {
      far: [{ picture: "vale-far-soft" }],
      mid: [{ picture: "vale-mid-soft" }],
    },
    ground: "painted",
    shadows: LOW_LEFT,
  },
  /** The morning after the finale, warm and early. */
  "vale-dawn": {
    layers: { far: SKY, mid: [{ picture: "vale-mid" }] },
    ground: "painted",
    light: "late",
  },
  /** … and the Coliseum's gates, far off, open and very bright. */
  "vale-gates-open": {
    layers: {
      far: [
        ...SKY,
        {
          picture: "vale-gates-lit",
          box: { x: 1816, y: 384, w: 220, h: 170 },
        },
      ],
      mid: [{ picture: "vale-mid" }],
    },
    ground: "painted",
    light: "late",
  },
  "vale-night": {
    layers: {
      far: [{ picture: "vale-night-far" }],
      // Everybody's lamps, behind everybody.
      mid: [{ picture: "vale-night-mid" }, { picture: "vale-night-lamps" }],
      near: [{ picture: "vale-night-near", anchor: "left", motion: "sway" }],
    },
    ground: "painted",
    floor: {
      eye: 44,
      wall: 42,
      things: [
        { what: "the pines", from: 140, to: 760, foot: 25 },
        { what: "the well", from: 2580, to: 2715, foot: 25 },
      ],
    },
    light: "lanterns",
  },
  "vale-night-close": {
    layers: {
      far: [{ picture: "vale-night-far-soft" }],
      mid: [
        { picture: "vale-night-mid-soft" },
        // They dip at the hum (the opening's panel 2), and come back.
        { picture: "vale-night-lamps-soft", until: 7800, over: 200 },
        { picture: "vale-night-lamps-soft", at: 8250, over: 500 },
      ],
    },
    ground: "painted",
    light: "lanterns",
  },
} satisfies Record<string, Backdrop>;
