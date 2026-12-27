/**
 * Four friends against Cragmuff, one thing at a time.
 *
 * 1. "HIDE BEHIND A PILLAR.": it goes for Halcyra, the north-east pillar
 *    (1065, 305) between them, bonks the stone and stands there dizzy. The
 *    lance, level, from where Halcyra hid.
 * 2. It goes for Glacelle, behind the south-east pillar (1065, 595), down
 *    towards us. Astrabun's full moon, then Glacelle's own whiteout.
 *
 * The owner could not make out the champions' moves in the first version, and
 * found the third too fast and muddled. So between two big moments (a charge,
 * an ultimate) there is plain fighting for a while, and the camera only moves
 * then (pace.ts).
 *
 * Cragmuff looks down its lane only with the game's "Cragmuff faces its
 * charge" fix (#1796): cast it on a game that has it, or it runs sideways.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { WARM_UP, type Look } from "./scene";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import type { Act, Place } from "./script";
import { openedEarly, scripted, seenFrom, type Fight } from "./scripted";

/** Seconds (the film's) at which each charge sets off down its lane. */
const FIRST = 1.4,
  SECOND = 9.4;

/**
 * Under the Reel's opening it is at the boss already. The fight was chosen by
 * eye when it began at the turn that ends this: turning then, it goes on tick
 * for tick as it was, if its last blow before (`stops`) is over by then and it
 * looked another way.
 */
const warmsUp = ([x, y]: Place, stops = -52 / FPS): Act[] => [
  { at: -3, strike: "boss" },
  { at: stops, strike: null },
  { at: -50 / FPS, look: [x + 100, y] },
];

const STORY: Omit<Fight, "path"> = {
  on: {
    boss: "grumblecrag",
    cue: {
      stands: [1330, 305],
      attacks: [
        { kind: "charge", lands: FIRST, target: 0 },
        { kind: "charge", lands: SECOND, target: 1 },
      ],
      travels: true,
      chapter: { phase: 2, peril: 3 },
      plain: true,
    },
  },
  seconds: 17.9,
  // When it meets the stone.
  blow: FIRST + 0.2,
  live: true,
  seed: 562,
  actors: [
    // The first bait.
    {
      name: "halo",
      champion: "halcyra",
      starts: [980, 320],
      acts: [
        ...warmsUp([980, 320], -60 / FPS),
        { at: -59 / FPS, look: [980, 420] },
        { at: -1.6, fight: [980, 345], roam: 40 },
        { at: 2.9, run: [965, 285] },
        { at: 3.9, cast: ULT_SLOT, aim: "boss" },
        { at: 5.8, fight: [980, 390], roam: 65 },
        { at: 10.2, fight: [955, 430], roam: 60 },
      ],
    },
    // The second bait: behind the south-east pillar when the lane locks.
    {
      name: "frosty",
      champion: "glacelle",
      starts: [1180, 640],
      acts: [
        ...warmsUp([1180, 640]),
        { at: -1.6, fight: [1185, 630], roam: 60 },
        { at: 7.0, run: [1062, 705] },
        { at: 10.4, fight: [1020, 690], roam: 60 },
        { at: 14.6, cast: ULT_SLOT, aim: [1085, 500] },
      ],
    },
    {
      name: "mochi",
      champion: "astrabun",
      starts: [1330, 430],
      acts: [
        ...warmsUp([1330, 430]),
        { at: -1.6, fight: [1300, 425], roam: 70 },
        // Clear of both lanes before the ram sets off.
        { at: 0.9, run: [1270, 450] },
        { at: 1.9, fight: [1150, 425], roam: 60 },
        { at: 8.9, run: [1255, 470] },
        { at: 9.75, fight: [1160, 565], roam: 60 },
        { at: 11.3, cast: ULT_SLOT, aim: [1085, 595] },
        { at: 13.2, fight: [1100, 600], roam: 70 },
      ],
    },
    {
      name: "boulder",
      champion: "wombolder",
      starts: [1375, 425],
      acts: [
        ...warmsUp([1375, 425]),
        { at: -1.6, fight: [1375, 420], roam: 60 },
        { at: 1.9, fight: [1240, 400], roam: 55 },
        { at: 8.9, run: [1290, 370] },
        { at: 9.75, fight: [1200, 440], roam: 60 },
      ],
    },
  ],
};

/** Its camera: wide for a charge, in on the ultimates after it. */
const PATH: Look[] = [
  // Under the opening, all of the boss and the two behind it.
  [-0.9, 1212, 420, 930],
  [-0.45, 1180, 420, 930],
  [2.2, 1180, 420, 930],
  [2.65, 1090, 350, 720],
  [6.1, 1090, 350, 720],
  [6.55, 1130, 500, 880],
  [10.0, 1130, 500, 880],
  [10.45, 1085, 510, 760],
];

export const CRAGMUFF_REEL = {
  // The Reel's opening shows the moments before the story.
  "cragmuff-pillars": scripted({
    ...openedEarly(OPENS, { ...STORY, path: PATH }),
    warm: WARM_UP,
  }),
  // The Reel's cover: just before the first charge meets the stone, near, and
  // below the court's wall, which is soft from this near.
  ...seenFrom(STORY, { "cragmuff-cover": [[0, 1128, 384, 690]] }),
};
