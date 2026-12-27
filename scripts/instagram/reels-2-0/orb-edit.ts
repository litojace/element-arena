/**
 * The 2 Jan Reel: Orb Ball (orb-scenes.ts), cut (README.md here). Mystowl
 * jumps in from the touchline and scores in the right net, then has a shot
 * saved at the left one and scores the rebound, so "either goal" is seen
 * without sound; the end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { OPENING_FRAMES } from "./openings";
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

/** The longer cut (owner, 26 Dec: "hơi ngắn"): under the opening the bots
 *  play while Mystowl watches; then in, the ball lost and won back, the first
 *  goal, a save, the second goal and a high five. */
ORB_EDITS["orb-2jan-long"] = {
  // Its first goal (orb-in frame 100, the cut's 221) on a downbeat.
  song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, 221) },
  hits: [],
  shots: [
    {
      film: "orb-2jan-opening-window",
      from: 0,
      seconds: OPENING_FRAMES / 30,
      sound: PITCH_OVER_SONG,
    },
    {
      film: "orb-lost",
      from: OPENING_FRAMES / 30,
      seconds: 86 / 30,
      cut: true,
      sound: PITCH_OVER_SONG,
    },
    // From where Mystowl has run in and meets the ball.
    {
      film: "orb-in",
      from: 38 / 30,
      seconds: 96 / 30,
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
    { text: "WIN IT BACK.", on: [1, 1], after: 1.5, stays: 1.1, top: 1415 },
    { text: "EITHER GOAL.", on: [3, 3], after: 1, stays: 1.5, top: 1415 },
  ],
  end: { colour: token("--pz-act"), seconds: 2.6 },
};

/** The story (owner, 26 Dec: "hay hơn nữa thì duyệt"): a save on the line,
 *  everything at the other end for nothing, and home, fed up, a ball in
 *  the back scores for Mystowl in the very net it saved. */
const TRIES = 180;
const WALK = 76;
const HOME = 224;
ORB_EDITS["orb-2jan-tale"] = {
  // The goal (orb-home frame 60) on a downbeat.
  song: {
    track: "pvp-alt",
    from: songFrom("pvp-alt", 12 * 4, TRIES + WALK + 60),
  },
  hits: [],
  shots: [
    { film: "orb-tale-opening-window", from: 0, seconds: OPENING_FRAMES / 30 },
    {
      film: "orb-save",
      from: OPENING_FRAMES / 30,
      seconds: (TRIES - OPENING_FRAMES) / 30,
      cut: true,
    },
    // The two are one shot (tools/orb-walk-search.ts).
    { film: "orb-walk", from: 0, seconds: WALK / 30, cut: true },
    { film: "orb-home", from: 0, seconds: HOME / 30, cut: true },
  ].map((shot) => ({ ...shot, sound: PITCH_OVER_SONG })),
  lines: [
    { text: "SO CLOSE.", on: [1, 1], after: 1.9, stays: 1.6, top: 1415 },
    { text: "I GIVE UP.", on: [2, 2], after: 0.3, stays: 1.9, top: 1415 },
    { text: "WRONG GOAL.", on: [3, 3], after: 2.75, stays: 1.7, top: 1462 },
    { text: "STILL COUNTS.", on: [3, 3], after: 5.2, stays: 2, top: 1415 },
  ],
  end: { colour: token("--pz-act"), seconds: 2.4 },
};

/** A real match of the pitch's own four, uncut (owner, 26 Dec: "Làm trận thật
 *  giữa 4 bot đi, ko có người chơi"): orb-match-scenes.ts. Its words are a
 *  commentator's, on the grass below whoever plays. */
const matchReel = (
  name: string,
  film: string,
  /** The frame of the goal, and the last before they kick off again. */
  { goal: GOAL, last: LAST }: { goal: number; last: number },
  /** Before the goal, and after it. */
  [before, after]: [[number, number], [number, number]],
  /** What is said, when, how long (s) and how far down (px). */
  words: [text: string, at: number, stays: number, top: number][],
): Reel => ({
  // The goal (frame 594) on a downbeat.
  song: { track: "pvp-alt", from: songFrom("pvp-alt", 16 * 4, 594) },
  hits: [],
  shots: [
    {
      film: `${name}-opening-window`,
      from: 0,
      seconds: OPENING_FRAMES / 30,
      sound: PITCH_OVER_SONG,
    },
    {
      film,
      from: OPENING_FRAMES / 30,
      seconds: (LAST - OPENING_FRAMES) / 30,
      cut: true,
      sound: PITCH_OVER_SONG,
    },
  ],
  lines: [
    // The board leaves the picture, so the score is on top of it.
    {
      text: before.join(" : "),
      score: before,
      on: [1, 1],
      after: 0.1,
      stays: (GOAL - OPENING_FRAMES) / 30 - 0.1,
      snaps: true,
    },
    {
      text: after.join(" : "),
      score: after,
      on: [1, 1],
      after: (GOAL - OPENING_FRAMES) / 30,
      snaps: true,
    },
    ...words.map(([text, at, stays, top]): Reel["lines"][number] => ({
      text,
      on: [1, 1],
      after: at - OPENING_FRAMES / 30,
      stays,
      top,
    })),
  ],
  end: { colour: token("--pz-act"), seconds: 2.4 },
});
ORB_EDITS["orb-match"] = matchReel(
  "orb-match",
  "match-101976",
  { goal: 594, last: 638 },
  [
    [2, 2],
    [2, 3],
  ],
  [
    ["SAVED!", 3.9, 1.6, 1190],
    ["SO CLOSE!", 9.2, 1.7, 1400],
    ["SAVED AGAIN!", 16.55, 1.8, 1260],
  ],
);
/** From 0:0 to the match's first goal (owner, 27 Dec). */
ORB_EDITS["orb-first"] = matchReel(
  "orb-first",
  "match-400884",
  { goal: 520, last: 562 },
  [
    [0, 0],
    [1, 0],
  ],
  [
    ["SAVED!", 3.9, 1.25, 430],
    ["SO CLOSE!", 6.4, 1.5, 430],
  ],
);
