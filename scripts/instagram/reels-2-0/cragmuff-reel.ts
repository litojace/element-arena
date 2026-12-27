/**
 * Four friends against Cragmuff, on its last legs, one thing at a time.
 *
 * 1. "HIDE BEHIND A PILLAR.": it goes for Halcyra, the north-east pillar
 *    (1065, 305) between them, bonks the stone and stands there dizzy. The
 *    lance, level, from where Halcyra hid.
 * 2. It shakes rocks down on everybody. Three run clear; Wombolder, nearly out
 *    of health, is too slow.
 * 3. Three left. It goes for Glacelle, behind the south-east pillar (1065,
 *    595), down towards us, and is dizzy once more. Astrabun has Wombolder on
 *    its feet again, and its full moon takes the last of the boss's health: it
 *    goes down, and to sleep.
 *
 * The owner could not make out the champions' moves in the first version, and
 * found the third too fast and muddled. So between two big moments (an attack,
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

/** Seconds (the film's) at which each charge sets off down its lane, and the
 * rocks come down. */
const FIRST = 1.4,
  ROCKS = 8.1,
  SECOND = 11.9;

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
        { kind: "debris", lands: ROCKS },
        { kind: "charge", lands: SECOND, target: 1 },
      ],
      travels: true,
      chapter: { phase: 3, peril: 1 },
      plain: true,
      // The moon takes the last of it.
      health: 0.3295,
    },
  },
  seconds: 18.1,
  // When it meets the stone.
  blow: FIRST + 0.2,
  live: true,
  bossBar: 0,
  // It looks left, all film long: two and two over its wool, clear of its horn.
  aside: { me: [30, 0], p4: [106, 0], p3: [30, 87], p2: [106, 87] },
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
        { at: 2.4, run: [965, 285] },
        { at: 3.4, cast: ULT_SLOT, aim: "boss" },
        { at: 5.2, fight: [945, 400], roam: 45 },
        { at: ROCKS - 1.35, run: [918, 282] },
        { at: ROCKS + 0.05, fight: [925, 385], roam: 45 },
        { at: SECOND - 0.45, run: [900, 420] },
        { at: SECOND + 0.35, fight: [950, 420], roam: 50 },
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
        { at: ROCKS - 1.25, run: [1230, 760] },
        { at: ROCKS + 0.1, fight: [1200, 740], roam: 60 },
        { at: SECOND - 2.4, run: [1062, 705] },
        { at: SECOND + 0.55, fight: [1020, 690], roam: 60 },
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
        { at: ROCKS - 1.35, run: [1338, 480] },
        { at: ROCKS + 0.05, fight: [1135, 445], roam: 40 },
        // Beside Wombolder, clear of the lane, till it is up again.
        { at: SECOND - 1.9, run: [1235, 480] },
        { at: SECOND + 0.45, fight: [1210, 470], roam: 45 },
        { at: SECOND + 2.1, cast: ULT_SLOT, aim: [1135, 590] },
      ],
    },
    {
      name: "boulder",
      champion: "wombolder",
      starts: [1375, 425],
      // One good knock and it is down.
      health: 0.1,
      falls: true,
      acts: [
        ...warmsUp([1375, 425]),
        { at: -1.6, fight: [1375, 420], roam: 60 },
        { at: 1.9, fight: [1240, 400], roam: 55 },
        // Too slow for the rocks.
        { at: ROCKS - 0.75, run: [1262, 440] },
      ],
    },
  ],
};

/** Its camera: wide for a charge and the rocks, in on the ultimates. */
const PATH: Look[] = [
  // Under the opening, all of the boss and the two behind it.
  [-1, 1215, 420, 960],
  [-0.55, 1208, 420, 960],
  [2.2, 1208, 420, 960],
  [2.65, 1117, 350, 730],
  [5.5, 1117, 350, 730],
  [5.95, 1120, 455, 920],
  [12.6, 1120, 455, 920],
  [13.05, 1101, 500, 880],
];

export const CRAGMUFF_REEL = {
  // The Reel's opening shows the moments before the story.
  "cragmuff-pillars": scripted({
    ...openedEarly(OPENS, { ...STORY, path: PATH }),
    warm: WARM_UP,
  }),
  // The Reel's cover, off its first seconds: just before the first charge meets the stone, near, and
  // below the court's wall, which is soft from this near.
  ...seenFrom(
    { ...STORY, seconds: 2.5 },
    { "cragmuff-cover": [[0, 1128, 384, 690]] },
  ),
};
