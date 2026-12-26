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
    // Mystowl's first goal (orb-in frame 110) on the downbeat of bar 9; at
    // 146 a minute a beat is 12.3 frames, so the cut (frame 135) and the
    // second goal (4 beats after the cut) fall on beats too.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 110) },
    // The Plaza plays no sound for a kick or a goal (plaza-scene.ts): the
    // song alone.
    hits: [],
    shots: [
      // The bots play a loose ball; Mystowl comes in from below the pitch,
      // wins it, kicks it into the RIGHT net (3.66 s): GOAL! Zap.
      { film: "orb-in", from: 0, seconds: 4.5 },
      // A clean cut: on the other half Mystowl takes the ball off the red
      // striker and kicks it into the LEFT net, 4 beats after the cut.
      // Out before the ball goes back to the middle (3.5 s).
      { film: "orb-back", from: 11 / 30, seconds: 91 / 30, cut: true },
    ],
    lines: [
      // On the grass below the pitch, while Mystowl comes in; gone long
      // before the GOAL! sign.
      { text: "JUMP IN.", on: [0, 0], after: 0.2, stays: 1.6, top: 1450 },
      // As Mystowl heads for the other net; gone before its GOAL! sign.
      { text: "EITHER GOAL.", on: [1, 1], stays: 1.25, top: 1120 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
