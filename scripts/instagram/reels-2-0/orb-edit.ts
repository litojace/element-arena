/**
 * The 2 Jan Reel: Orb Ball (orb-scenes.ts), cut (README.md here). A friend's
 * goal into the left net opens it; our champion jumps in from the touchline
 * and scores in the right one, so "either goal" is seen without sound; the
 * end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import type { Reel } from "./reel";

/** Orb Ball's own sounds (claude/orb-ball-sounds, approved by the owner
 *  26 Dec) over the song: their loudest, the goal, this far over it (dB);
 *  the kicks and saves keep the game's balance under it. */
const PITCH_OVER_SONG = 16;

export const ORB_EDITS: Record<string, Reel> = {
  "orb-2jan": {
    // Mystowl's first goal (orb-in frame 80) on the downbeat of bar 9; at
    // 146 a minute a beat is 12.3 frames, so the cut (3 beats on) and the
    // second goal (5 beats after the cut) fall on beats too.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 80) },
    hits: [],
    shots: [
      // Mystowl runs in from below the pitch at once, takes the ball off
      // the blue striker, kicks it into the RIGHT net (2.67 s): the kick,
      // the flight, the net and GOAL! Zap in one picture; then the hop.
      { film: "orb-in", from: 0, seconds: 117 / 30, sound: PITCH_OVER_SONG },
      // A clean cut: on the other half Mystowl takes the ball off the red
      // striker and kicks it into the LEFT net, 5 beats after the cut.
      {
        film: "orb-back",
        from: 25 / 30,
        seconds: 104 / 30,
        cut: true,
        sound: PITCH_OVER_SONG,
      },
    ],
    lines: [
      { text: "JUMP IN.", on: [0, 0], after: 0.1, stays: 0.8, top: 450 },
      { text: "EITHER GOAL.", on: [1, 1], after: 0.2, stays: 0.9, top: 420 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};

/** The same cut with the song alone: the fallback if Orb Ball's sounds
 *  aren't live by 2 Jan. */
ORB_EDITS["orb-2jan-nosfx"] = {
  ...ORB_EDITS["orb-2jan"],
  shots: ORB_EDITS["orb-2jan"].shots.map(({ sound: _, ...shot }) => shot),
};
