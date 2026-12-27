/**
 * The 2 Jan Reel: Orb Ball (orb-scenes.ts), cut (README.md here). Mystowl
 * jumps in from the touchline and scores in the right net, then has a shot
 * saved at the left one and scores the rebound, so "either goal" is seen
 * without sound; the end card in the Plaza's own blue (--pz-act).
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
    // Mystowl's first goal (orb-in frame 100) on the downbeat of bar 9; at
    // 146 a minute a beat is 12.3 frames, so the second (frame 217) falls
    // on the off-beat after the ninth.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 100) },
    hits: [],
    shots: [
      // The bots play; Mystowl runs in from below the pitch (1.2 s), carries
      // the ball side-on and kicks it into the RIGHT net (3.3 s); the hop.
      // It ends before the ball goes back to the middle.
      { film: "orb-in", from: 0, seconds: 134 / 30, sound: PITCH_OVER_SONG },
      // A clean cut: on the other half the LEFT keeper saves the first shot,
      // the ball comes loose and the second goes in (2.8 s).
      {
        film: "orb-back",
        from: 0,
        seconds: 120 / 30,
        cut: true,
        sound: PITCH_OVER_SONG,
      },
    ],
    // On plain grass in one place, one at a time, gone before each GOAL!
    // sign. The second waits until the camera has left the penalty box.
    lines: [
      { text: "JUMP IN.", on: [0, 0], after: 0.1, stays: 1.6, top: 1415 },
      { text: "EITHER GOAL.", on: [1, 1], after: 1, stays: 1.5, top: 1415 },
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

/** The opening (opening.ts) on Orb Ball, to choose from: a few seconds. */
for (const kind of ["window", "banner"])
  ORB_EDITS[`orb-opening-${kind}`] = {
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 100) },
    hits: [],
    shots: [
      { film: `orb-2jan-opening-${kind}`, from: 0, seconds: 59 / 30 },
      { film: "orb-in", from: 59 / 30, seconds: 75 / 30, cut: true },
    ],
    lines: [],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  };

/** The longer cut (owner, 26 Dec: "hơi ngắn"): the opening, the first goal,
 *  the ball lost and won back, a save, the second goal and a high five. */
ORB_EDITS["orb-2jan-long"] = {
  song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 100) },
  hits: [],
  shots: [
    {
      film: "orb-2jan-opening-window",
      from: 0,
      seconds: 59 / 30,
      sound: PITCH_OVER_SONG,
    },
    {
      film: "orb-in",
      from: 59 / 30,
      seconds: 75 / 30,
      cut: true,
      sound: PITCH_OVER_SONG,
    },
    {
      film: "orb-steal",
      from: 0,
      seconds: 4,
      cut: true,
      sound: PITCH_OVER_SONG,
    },
    // Out before a bot runs through the high five.
    {
      film: "orb-back",
      from: 0,
      seconds: 156 / 30,
      cut: true,
      sound: PITCH_OVER_SONG,
    },
  ],
  lines: [
    { text: "WIN IT BACK.", on: [2, 2], after: 2.55, stays: 1, top: 1462 },
    { text: "EITHER GOAL.", on: [3, 3], after: 1, stays: 1.5, top: 1415 },
  ],
  end: { colour: token("--pz-act"), seconds: 2.6 },
};
