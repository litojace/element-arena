/**
 * Inside the Sun Atrium (chapter 5; painted by scenery/paint/sun-atrium.ts):
 * one hall, seen through Prismell's shine, or in its own colors once the
 * shine is off, with the rainbow the window throws across it.
 */
import { ATRIUM_BOXES } from "../scenery/sun-atrium-places";
import type { Backdrop, ScenePiece } from "./backdrop";

const HALL: ScenePiece = { picture: "sun-atrium" };
const GLARE: ScenePiece = { picture: "sun-atrium-glare" };
const ARCH: ScenePiece = { picture: "sun-atrium-arch" };
/** Prismell's light gone into the glass. */
const WHITE_WINDOW: ScenePiece = {
  picture: "sun-atrium-white-window",
  box: ATRIUM_BOXES.window,
};

export const SUN_ATRIUM_BACKDROPS = {
  "sun-atrium": { layers: { mid: [HALL] }, ground: "painted", light: "dim" },
  /** Inside, all the way up: whoever stands in it is an outline. */
  "sun-atrium-white": {
    layers: { mid: [HALL, GLARE], near: [{ picture: "sun-atrium-white" }] },
    ground: "painted",
  },
  /** From the bronze doors, everything lost in white. */
  "sun-atrium-doors": {
    layers: {
      mid: [HALL, GLARE],
      near: [{ picture: "sun-atrium-door", box: ATRIUM_BOXES.door }],
    },
    ground: "painted",
  },
  "sun-atrium-glare": { layers: { mid: [HALL, GLARE] }, ground: "painted" },
  /** The shine goes, and out of the white comes the first color: gray. */
  "sun-atrium-quiet": {
    layers: {
      mid: [
        HALL,
        WHITE_WINDOW,
        { picture: "sun-atrium-arch", at: 3300, over: 1900, always: true },
        { ...GLARE, until: 900, over: 2100, always: true },
      ],
    },
    ground: "painted",
    darkSky: true,
  },
  /** The gray stripe in its white arch, once it is there. */
  "sun-atrium-gray": {
    layers: { mid: [HALL, WHITE_WINDOW, ARCH] },
    ground: "painted",
    darkSky: true,
  },
  /** The other colors bloom back round the gray stripe, and stay. */
  "sun-atrium-bloom": {
    layers: {
      mid: [
        HALL,
        { ...WHITE_WINDOW, until: 2600, over: 2400, always: true },
        ARCH,
        { picture: "sun-atrium-colors", at: 2600, over: 2400, always: true },
      ],
    },
    ground: "painted",
    darkSky: true,
  },
  /** The rainbow whole, its gray stripe in it. */
  "sun-atrium-rainbow": {
    layers: { mid: [HALL, ARCH, { picture: "sun-atrium-colors" }] },
    ground: "painted",
    darkSky: true,
  },
  "sun-atrium-soft": {
    layers: { mid: [{ picture: "sun-atrium-soft" }] },
    ground: "painted",
    light: "dim",
  },
} satisfies Record<string, Backdrop>;
