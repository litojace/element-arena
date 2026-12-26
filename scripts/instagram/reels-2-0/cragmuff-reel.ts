/**
 * Four friends against Cragmuff, in two charges.
 *
 * 1. "HIDE BEHIND A PILLAR.": it goes for Halcyra. She has the south-east
 *    pillar (1065, 595) between them and steps aside once the lane locks; it
 *    bonks the stone and its core opens. One answer at a time.
 * 2. "IT TURNS!": it goes for Astrabun, with no pillar in line. She hops
 *    aside and it runs up to the top wall. In chapter 2 at peril 3 a missed
 *    charge turns round and comes back (raid.ts chargeBack); by then she is
 *    behind the north-east pillar (1065, 305), on its way back, and it bonks
 *    that one, its dizzy face to us. Her third Mochi Pound staggers it, and
 *    all four jump for joy.
 *
 * First filmed on main; the staging and the two lines are that film's.
 * Cragmuff looks down its lane only with the game's "Cragmuff faces down its
 * charge lane" fix (#1790): cast it on a game that has it, or it runs sideways.
 */
import type { Look, Scene } from "./scene";
import { scripted, type Fight } from "./scripted";

/** Seconds (the film's) at which each charge sets off down its lane. */
const FIRST = 0.9,
  SECOND = 5.0;

const STORY: Omit<Fight, "path"> = {
  on: {
    boss: "grumblecrag",
    cue: {
      stands: [1310, 560],
      attacks: [
        { kind: "charge", lands: FIRST, target: 0 },
        { kind: "charge", lands: SECOND, target: 2 },
      ],
      travels: true,
      chapter: { phase: 2, peril: 3 },
      plain: true,
    },
  },
  seconds: 11.4,
  blow: FIRST + 0.3,
  actors: [
    // The first bait.
    {
      name: "halo",
      champion: "halcyra",
      starts: [985, 606],
      acts: [
        { at: 0.35, run: [985, 718] },
        { at: 3.6, cast: 1, aim: "boss" },
        { at: 7.3, cast: 1, aim: "boss" },
        { at: 7.6, run: [968, 350] },
        { at: 10.2, jump: true },
      ],
    },
    {
      name: "frosty",
      champion: "glacelle",
      starts: [980, 470],
      acts: [
        { at: 1.6, cast: 2, aim: "boss" },
        // Round behind the ram, clear of Astrabun's hiding place.
        { at: 2.2, run: [1240, 430] },
        { at: 2.95, run: [1300, 562] },
        { at: 7, run: [1248, 330] },
        { at: 10.5, jump: true },
      ],
    },
    // The second bait. Her third Mochi Pound staggers it (raid.ts crackTricks).
    {
      name: "mochi",
      champion: "astrabun",
      starts: [1185, 350],
      acts: [
        // One hop, out of the lane and in behind the NE pillar.
        { at: 4.4, dash: [990, 440] },
        // Watching the ram from behind the pillar.
        { at: 4.75, look: "boss" },
        { at: 7.2, run: [1012, 246] },
        { at: 9.0, cast: 1, aim: "boss" },
        { at: 9.35, cast: 1, aim: "boss" },
        { at: 9.7, cast: 1, aim: "boss" },
        { at: 10.3, jump: true },
      ],
    },
    {
      name: "boulder",
      champion: "wombolder",
      starts: [1330, 720],
      acts: [
        { at: 2.5, cast: 1, aim: "boss" },
        { at: 6.9, run: [1205, 432] },
        { at: 7.8, cast: 1, aim: "boss" },
        { at: 10.4, jump: true },
      ],
    },
  ],
};

/**
 * Its cameras: wide enough for the lane and the pillar, up with it to the wall
 * where it turns, then in on the dizzy ram.
 */
const PATHS: Record<string, Look[]> = {
  "cragmuff-pillars": [
    [0, 1175, 480, 930],
    [1.5, 1160, 500, 880],
    [4.2, 1160, 500, 880],
    [5.2, 1150, 330, 880],
    [6.4, 1150, 330, 880],
    [7.3, 1145, 380, 820],
    [9.7, 1108, 290, 700],
  ],
  // The same, a tenth closer.
  "cragmuff-closer": [
    [0, 1172, 450, 870],
    // Till the words have gone.
    [1.15, 1172, 450, 870],
    [2, 1155, 500, 780],
    [4.2, 1155, 500, 780],
    [5.2, 1155, 265, 770],
    [6.4, 1155, 265, 770],
    [7.3, 1145, 385, 740],
    [9.7, 1108, 290, 640],
  ],
  // For the cover's still: close on it as it comes back down at us.
  "cragmuff-cover": [
    [0, 1175, 480, 930],
    [6.3, 1150, 330, 880],
    [6.62, 1092, 232, 630],
  ],
};

export const CRAGMUFF_REEL: Record<string, Scene> = Object.fromEntries(
  Object.entries(PATHS).map(([name, path]) => [
    name,
    scripted({ ...STORY, path }),
  ]),
);
