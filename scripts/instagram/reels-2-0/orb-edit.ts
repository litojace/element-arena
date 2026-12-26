/**
 * The 2 Jan Reel: Orb Ball (orb-scenes.ts), cut (README.md here). A friend's
 * goal into the left net opens it; our champion jumps in from the touchline
 * and scores in the right one, so "either goal" is seen without sound; the
 * end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import type { Reel } from "./reel";

export const ORB_EDITS: Record<string, Reel> = {
  "orb-2jan": {
    // The friend's goal (frame 10) on the downbeat of bar 9.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 10) },
    // Rough cut: the song alone (the Plaza's kick and goal sounds to come).
    hits: [],
    shots: [
      // The friend's goal lands at 0.33 s; its GOAL! banner plays on.
      { film: "orb-open", from: 0, seconds: 1.4 },
      // Our champion runs on from the top touchline; the goal at 0.78 s,
      // its banner, a dance. Out before 2.28 s, when the ball goes back to
      // the middle (resetSeconds) and the camera would swing after it.
      { film: "orb-jump", from: 0, seconds: 2.2 },
    ],
    lines: [
      { text: "JUMP IN.", on: [1, 1], top: 360 },
      { text: "EITHER GOAL.", on: [1, 1], after: 0.75, top: 480 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
