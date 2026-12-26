/**
 * The 5 Jan Reel: Volt Boba, then the Dash Track (boba-scenes.ts), cut
 * (README.md here). The tortoise trips, drinks, and passes the hare at the
 * last hurdle; the end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import type { Reel } from "./reel";

/** Frames of each take, and where Terradon crosses the line in the last. */
const START = 129,
  TRUCK = 101,
  LAP = 170,
  WINS = 98;

export const BOBA_EDITS: Record<string, Reel> = {
  "boba-5jan": {
    // Over the line on a downbeat of the song's chorus.
    song: { track: "pvp", from: songFrom("pvp", 16 * 4, START + TRUCK + WINS) },
    hits: [],
    shots: [
      { film: "boba-start", from: 0, seconds: START / 30 },
      { film: "boba-truck", from: 0, seconds: TRUCK / 30, cut: true },
      { film: "boba-lap", from: 0, seconds: LAP / 30, cut: true },
    ],
    // In one place, on the grass at the top; the race needs no words.
    lines: [
      { text: "TOO SLOW?", on: [0, 0], after: 2.65, stays: 1.6, top: 272 },
      { text: "GRAB A BOBA.", on: [1, 1], after: 0.25, stays: 1.8, top: 272 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
