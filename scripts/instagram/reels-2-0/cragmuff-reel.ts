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
  actors: [
    // The first bait.
    {
      name: "halo",
      champion: "halcyra",
      starts: [985, 606],
      acts: [
        { at: 0.35, run: [1010, 722] },
        { at: 1.6, look: "boss" },
        { at: 2.15, cast: ULT_SLOT, aim: "boss" },
        { at: 5.1, run: [960, 705] },
      ],
    },
    {
      name: "frosty",
      champion: "glacelle",
      starts: [1330, 440],
      acts: [
        { at: 7.65, run: [1330, 345] },
        // Out of the picture till the moon is done, so that it has one owner.
        { at: 10.3, run: [1222, 340] },
        { at: 10.75, cast: ULT_SLOT, aim: [1105, 266] },
      ],
    },
    // The second bait.
    {
      name: "mochi",
      champion: "astrabun",
      starts: [1185, 350],
      acts: [
        // One hop, out of the lane and in behind the NE pillar.
        { at: 5.9, dash: [990, 440] },
        // Watching the ram from behind the pillar.
        { at: 6.25, look: "boss" },
        // Into sight, turned to it, as the slabs sink.
        { at: 8.95, run: [986, 338] },
        { at: 9.55, cast: ULT_SLOT, aim: [1105, 332] },
        // And off the ice, which is not hers.
        { at: 10.4, look: [1010, 700] },
        { at: 10.5, run: [1010, 455] },
      ],
    },
    {
      name: "boulder",
      champion: "wombolder",
      starts: [1330, 720],
      acts: [
        { at: 2.75, run: [1350, 632] },
        { at: 3.3, look: "boss" },
        { at: 3.7, cast: ULT_SLOT, aim: "boss" },
        // Off its wool, onto clear floor.
        { at: 4.4, run: [1335, 640] },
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
    [0, 1175, 480, 930],
    [1.45, 1160, 500, 880],
    [1.95, 1102, 620, 580],
    [3.25, 1102, 620, 580],
    [3.65, 1228, 595, 590],
    [4.9, 1228, 595, 590],
    [5.4, 1160, 480, 880],
    [6.6, 1150, 330, 880],
    [7.9, 1150, 330, 880],
    [8.65, 1150, 380, 820],
    [9.1, 1120, 285, 625],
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
