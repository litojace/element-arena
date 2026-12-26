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
    // Mystowl's first goal (orb-in frame 56) on the downbeat of bar 9; at
    // 146 a minute a beat is 12.3 frames, so the second (frame 142) is on
    // the seventh beat after it.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 56) },
    hits: [],
    shots: [
      // Mystowl runs in from below the pitch, collects the ball, carries it
      // side-on and kicks it into the RIGHT net (1.87 s); then the hop.
      { film: "orb-in", from: 0, seconds: 95 / 30, sound: PITCH_OVER_SONG },
      // A clean cut: the same on the other half, into the LEFT net.
      {
        film: "orb-back",
        from: 0,
        seconds: 88 / 30,
        cut: true,
        sound: PITCH_OVER_SONG,
      },
    ],
    // Both on the grass below the ad boards, one at a time, gone long
    // before each GOAL! sign.
    lines: [
      { text: "JUMP IN.", on: [0, 0], after: 0.1, stays: 0.9, top: 1400 },
      { text: "EITHER GOAL.", on: [1, 1], stays: 0.9, top: 1440 },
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
