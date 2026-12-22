/**
 * Inside the Sun Atrium (chapter 5; painted by scenery/paint/sun-atrium.ts):
 * one hall, seen through Prismell's shine, with the gray rainbow across its
 * floor, or in its own colors once the shine is off.
 */
import { ATRIUM_BOXES } from "../scenery/sun-atrium-places";
import type { Backdrop, ScenePiece } from "./backdrop";

const HALL: ScenePiece = { picture: "sun-atrium" };
const GLARE: ScenePiece = { picture: "sun-atrium-glare" };

export const SUN_ATRIUM_BACKDROPS = {
  "sun-atrium": { layers: { mid: [HALL] }, ground: "painted", light: "dim" },
  /** From the bronze doors, everything lost in white. */
  "sun-atrium-doors": {
    layers: {
      mid: [HALL, GLARE],
      near: [{ picture: "sun-atrium-door", box: ATRIUM_BOXES.door }],
    },
    ground: "painted",
  },
  "sun-atrium-glare": { layers: { mid: [HALL, GLARE] }, ground: "painted" },
  /** The gray rainbow spreads over the floor. */
  "sun-atrium-gray": {
    layers: {
      mid: [
        HALL,
        { picture: "sun-atrium-gray", at: 900, box: ATRIUM_BOXES.gray },
      ],
      near: [{ picture: "sun-atrium-gray-air", at: 1300 }],
    },
    ground: "painted",
    light: "dim",
  },
  "sun-atrium-soft": {
    layers: { mid: [{ picture: "sun-atrium-soft" }] },
    ground: "painted",
    light: "dim",
  },
} satisfies Record<string, Backdrop>;
