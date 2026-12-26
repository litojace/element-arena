/**
 * Four friends against Cragmuff, in two charges.
 *
 * 1. "HIDE BEHIND A PILLAR.": it goes for Halcyra. She has the south-east
 *    pillar (1065, 595) between them and steps aside once the lane locks; it
 *    bonks the stone and its core opens. Her lance, then Wombolder's landslide.
 * 2. "IT TURNS!": it goes for Astrabun, with no pillar in line. She hops
 *    aside and it runs up to the top wall. In chapter 2 at peril 3 a missed
 *    charge turns round and comes back (raid.ts chargeBack); by then she is
 *    behind the north-east pillar (1065, 305), on its way back, and it bonks
 *    that one, its dizzy face to us. The full moon, then Glacelle's whiteout.
 *
 * The owner could not make out the champions' moves in the first version. So
 * the camera is wide for the charges only, then goes in; one big move at a
 * time, about a second each, once the dust has settled; and each is cast from
 * clear floor below the ram and beside it, to be seen from its side.
 *
 * Cragmuff looks down its lane only with the game's "Cragmuff faces down its
 * charge lane" fix (#1790): cast it on a game that has it, or it runs sideways.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Look, Scene } from "./scene";
import { scripted, type Fight } from "./scripted";

/** Seconds (the film's) at which each charge sets off down its lane. */
const FIRST = 0.9,
  SECOND = 6.5;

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
  seconds: 12.15,
  // When it meets the stone.
  blow: FIRST + 0.17,
  live: true,
  seed: 148,
  actors: [
    // The first bait.
    {
      name: "halo",
      champion: "halcyra",
      starts: [985, 606],
      acts: [
        { at: -1.6, fight: [985, 600], roam: 40 },
        { at: 0.35, run: [945, 690] },
        { at: 0.95, fight: [925, 672], roam: 45 },
        { at: 2.15, cast: ULT_SLOT, aim: "boss" },
        { at: 4.7, fight: [1025, 635], roam: 70 },
        { at: 8.6, fight: [1015, 495], roam: 55 },
      ],
    },
    {
      name: "frosty",
      champion: "glacelle",
      starts: [1330, 420],
      acts: [
        { at: -1.6, fight: [1330, 420], roam: 80 },
        { at: 1.1, fight: [1215, 400], roam: 55 },
        { at: 4.6, fight: [1300, 440], roam: 75 },
        { at: 7.7, fight: [1230, 405], roam: 45 },
        { at: 10.75, cast: ULT_SLOT, aim: [1105, 266] },
      ],
    },
    // The second bait.
    {
      name: "mochi",
      champion: "astrabun",
      starts: [1220, 440],
      acts: [
        { at: -1.6, fight: [1230, 450], roam: 70 },
        { at: 1.1, fight: [1200, 500], roam: 90 },
        // Off with her great hammer while a friend's big move lands.
        { at: 2.4, run: [1285, 490] },
        { at: 3.6, run: [1180, 440] },
        { at: 4.4, run: [1185, 350] },
        // One hop, out of the lane and in behind the NE pillar.
        { at: 5.9, dash: [990, 440] },
        { at: 6.2, run: [955, 530] },
        { at: 6.85, run: [960, 400] },
        // Rice dough at it, from behind the pillar.
        { at: 7.5, cast: 2, aim: "boss" },
        { at: 7.9, run: [955, 290] },
        { at: 8.4, fight: [995, 300], roam: 70 },
        { at: 9.55, cast: ULT_SLOT, aim: [1105, 332] },
      ],
    },
    {
      name: "boulder",
      champion: "wombolder",
      starts: [1420, 600],
      acts: [
        { at: -1.6, fight: [1420, 600], roam: 80 },
        { at: 1.1, fight: [1250, 610], roam: 80 },
        { at: 3.0, run: [1350, 632] },
        { at: 3.7, cast: ULT_SLOT, aim: "boss" },
        { at: 4.9, fight: [1300, 640], roam: 80 },
        { at: 7.2, cast: 1, aim: "boss" },
        { at: 7.6, fight: [1300, 400], roam: 80 },
        { at: 8.45, fight: [1225, 260], roam: 70 },
      ],
    },
  ],
};

/**
 * Its cameras: wide enough for the lane and the pillar, in on whoever strikes
 * the dizzy ram, out again before it runs, up with it to the wall, and in.
 */
const PATHS: Record<string, Look[]> = {
  "cragmuff-pillars": [
    [0, 1178, 480, 930],
    [1.45, 1155, 500, 880],
    [1.95, 1090, 610, 620],
    [3.25, 1090, 610, 620],
    [3.65, 1228, 595, 590],
    [4.9, 1228, 595, 590],
    [5.4, 1160, 480, 880],
    [6.6, 1150, 330, 880],
    [7.9, 1150, 330, 880],
    [8.65, 1150, 380, 820],
    [9.1, 1118, 300, 670],
  ],
  // For the cover's still: close on it as it comes back down at us.
  "cragmuff-cover": [
    [0, 1175, 480, 930],
    [7.8, 1150, 330, 880],
    [8.12, 1092, 232, 630],
  ],
};

export const CRAGMUFF_REEL: Record<string, Scene> = Object.fromEntries(
  Object.entries(PATHS).map(([name, path]) => [
    name,
    scripted({ ...STORY, path }),
  ]),
);
