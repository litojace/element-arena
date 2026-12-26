/**
 * The 9 Jan Reel: an Orb Shower (shower-scenes.ts), cut (README.md here).
 * One take; the end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import type { Reel } from "./reel";

/** The frame Mossloth's orb is caught on. */
const CAUGHT = 191 - 12;

export const SHOWER_EDITS: Record<string, Reel> = {
  "shower-9jan": {
    // The catch on a downbeat.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 16 * 4, CAUGHT) },
    hits: [],
    shots: [{ film: "shower-sloth", from: 0.4, seconds: 250 / 30 }],
    // On the path below the square, between its lamps.
    lines: [
      { text: "LOOK UP.", on: [0, 0], after: 0.45, stays: 1.6, top: 1460 },
      { text: "OR DON'T.", on: [0, 0], after: 6.35, stays: 1.7, top: 1460 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
