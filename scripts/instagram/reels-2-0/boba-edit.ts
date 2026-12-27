/**
 * The 5 Jan Reel: Volt Boba, then the Dash Track (boba-scenes.ts), cut
 * (README.md here). The tortoise trips, drinks, and passes the hare at the
 * last hurdle; the end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { OPENING_FRAMES } from "./openings";
import type { Reel } from "./reel";

/** Frames of each take, and where Terradon crosses the line in the last. */
const TITLE = OPENING_FRAMES,
  /** The next in line steps up. */
  NEXT = 16,
  /** The start is cut into from here: a breath, not two. */
  READY = 10,
  START = 129 - READY,
  TRUCK = 101,
  LAP = 170,
  WINS = 98;

export const BOBA_EDITS: Record<string, Reel> = {
  "boba-5jan": {
    // Over the line on a downbeat of the song's chorus.
    song: {
      track: "pvp",
      from: songFrom("pvp", 16 * 4, TITLE + NEXT + START + TRUCK + WINS),
    },
    hits: [],
    shots: [
      { film: "boba-5jan-opening-window", from: 0, seconds: TITLE / 30 },
      { film: "boba-open", from: TITLE / 30, seconds: NEXT / 30, cut: true },
      {
        film: "boba-start",
        from: READY / 30,
        seconds: START / 30,
        cut: true,
      },
      { film: "boba-truck", from: 0, seconds: TRUCK / 30, cut: true },
      { film: "boba-lap", from: 0, seconds: LAP / 30, cut: true },
    ],
    // In one place, on the grass at the top; the race needs none till it is won.
    lines: [
      { text: "TOO SLOW?", on: [2, 2], after: 2.35, stays: 1.6, top: 272 },
      { text: "GRAB A BOBA.", on: [3, 3], after: 0.25, stays: 1.8, top: 272 },
      // Over the line first: the answer to the first one, on the infield.
      { text: "TOO FAST.", on: [4, 4], after: 3.4, stays: 1.9, top: 1450 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
