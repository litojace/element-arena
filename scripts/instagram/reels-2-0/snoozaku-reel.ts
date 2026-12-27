/**
 * Four friends against Snoozaku: a code of three signs, and only one of them
 * can see it (next-bosses/PLAN.md on the pictures branch). The same fight
 * through two pairs of eyes: one friend's, who sees nothing, and the
 * Dreamer's, who sees the code. The Dreamer calls, the others step.
 *
 * A trial of the picture, with the looks of before the bosses' new ones.
 */
import type { Look } from "./scene";
import { scripted, type Fight } from "./scripted";

/** When (s) the dream begins, and the Dreamer calls each sign. */
export const SNOOZAKU = { dreams: 0.5, calls: [2.5, 4.1, 5.7] };
/** One of the friends who don't see the code: the first of them dreams. */
const FRIEND = "p2";
/** Its place, and the two signs of the code: one above the other. */
const HOME: [number, number] = [800, 450];
const STAR: [number, number] = [1100, 270],
  MOON: [number, number] = [1100, 630];

const CODE: Omit<Fight, "path"> = {
  on: {
    boss: "somnara",
    cue: {
      stands: HOME,
      attacks: [{ kind: "dream-sequence", lands: SNOOZAKU.dreams }],
      facesUs: true,
      chapter: { phase: 1, peril: 3 },
      plain: true,
    },
  },
  seconds: 8,
  blow: SNOOZAKU.calls[2] + 0.9,
  // The game's dice pick who dreams, and the code: with these it is the first
  // one, and moon, star, moon.
  seed: 8,
  calls: SNOOZAKU.calls,
  actors: [
    {
      name: "frost",
      champion: "auralynx",
      starts: [960, 480],
      acts: [{ at: 0, look: MOON }],
    },
    {
      name: "biscuit",
      champion: "coilemur",
      starts: [960, 660],
      acts: [{ at: SNOOZAKU.calls[0] + 0.3, run: MOON }],
    },
    {
      name: "bubbles",
      champion: "tidefin",
      starts: [980, 240],
      acts: [{ at: SNOOZAKU.calls[1] + 0.3, run: STAR }],
    },
    {
      name: "pebble",
      champion: "terradon",
      starts: [1100, 780],
      acts: [{ at: SNOOZAKU.calls[2] + 0.3, run: MOON }],
    },
  ],
};

/** Near on the Dreamer and what stands over its head, till a stranger has read
 * it at a phone's size; then wide, over the sleeper and both signs, before the
 * first call. Any closer there, and the friend at the star stands under the
 * Reel's words. */
const OPENS_OUT: Look[] = [
  [0, 1000, 385, 460],
  [SNOOZAKU.calls[0] - 1.3, 1000, 385, 460],
  [SNOOZAKU.calls[0], 945, 470, 1020],
  [CODE.seconds, 945, 470, 1020],
];

export const SNOOZAKU_REEL = {
  "snoozaku-dreamer-sees": scripted({ ...CODE, path: OPENS_OUT }),
  "snoozaku-friend-sees": scripted({ ...CODE, path: OPENS_OUT, sees: FRIEND }),
};
