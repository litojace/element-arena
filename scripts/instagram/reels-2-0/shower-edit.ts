/**
 * The 9 Jan Reel: an Orb Shower (shower-scenes.ts), cut (README.md here).
 * The title over a shower at its height, then one take; the end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { OPENING_FRAMES } from "./openings";
import type { Reel } from "./reel";

/** The frame Mossloth's orb is caught on. */
const CAUGHT = 246;

/** Frames of the title's opening (opening.ts), of its film after it, and
 *  where the sloth's take is cut into. */
const TITLE = OPENING_FRAMES;
const CHASE = 40;
const IN = 9;

export const SHOWER_EDITS: Record<string, Reel> = {
  "shower-9jan": {
    // The catch on a downbeat.
    song: {
      track: "pvp-alt",
      from: songFrom("pvp-alt", 16 * 4, TITLE + CHASE - IN + CAUGHT),
    },
    hits: [],
    shots: [
      { film: "shower-9jan-opening-window", from: 0, seconds: TITLE / 30 },
      { film: "shower-open", from: TITLE / 30, seconds: CHASE / 30, cut: true },
      {
        film: "shower-sloth",
        from: IN / 30,
        seconds: (318 - IN) / 30,
        cut: true,
      },
    ],
    // On the path below the square, between its lamps.
    lines: [
      { text: "LOOK UP.", on: [2, 2], after: 0.4, stays: 1.7, top: 1460 },
      { text: "OR DON'T.", on: [2, 2], after: 8.25, stays: 1.8, top: 1460 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
