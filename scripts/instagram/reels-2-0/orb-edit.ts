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
    // Mystowl's first goal (orb-in frame 141) on the downbeat of bar 9; at
    // 146 a minute a beat is 12.3 frames, so the cut (3 beats on) and the
    // second goal (5 beats after the cut) fall on beats too.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 141) },
    // The Plaza plays no sound for a kick or a goal (plaza-scene.ts): the
    // song alone, unless Plaza kick and goal sounds are live by 2 Jan.
    hits: [],
    shots: [
      // The bots play; Mystowl runs in from above the pitch, collects the
      // ball, turns with it, kicks it into the RIGHT net (4.7 s): GOAL! Zap,
      // and the picture goes back to Mystowl for the hop.
      { film: "orb-in", from: 0, seconds: 178 / 30 },
      // A clean cut: on the other half Mystowl takes the ball off the red
      // striker and kicks it into the LEFT net, 5 beats after the cut.
      { film: "orb-back", from: 22 / 30, seconds: 101 / 30, cut: true },
    ],
    lines: [
      // On the grass below the pitch, as Mystowl comes in; gone before the
      // GOAL! sign.
      { text: "JUMP IN.", on: [0, 0], after: 1.9, stays: 1.4, top: 760 },
      // On the other half as Mystowl takes on the striker, on the upper
      // pitch while it is clear (0.35 to 1.25 s after the cut, looked at
      // frame by frame); gone before the second GOAL! sign.
      { text: "EITHER GOAL.", on: [1, 1], after: 0.35, stays: 0.9, top: 560 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
