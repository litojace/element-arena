/**
 * Four friends against Tidelotl, one thing at a time (pace.ts).
 *
 * 1. Under the Reel's opening it sits among them, then dives. Its ripple hunts
 *    Mystowl, and it bursts out of the ground where Mystowl stood.
 * 2. It dives again. Its ripple hunts Mystowl, who leads it onto an island and
 *    is off at the last moment: it comes up there, stuck on dry land.
 * 3. Pangrove's leaf storm, right beside it.
 * 4. Nearly beaten, it slips back into the water and comes up in the middle of
 *    the court. The last bolt of Voltkit's thunderstorm ends it there.
 *
 * Another story than Cragmuff's (cragmuff-reel.ts), and one that only this
 * boss can tell: what hunts them is under their feet.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { OPENS } from "./openings";
import type { Look } from "./scene";
import type { Act, Place } from "./script";
import { openedEarly, scripted, type Fight } from "./scripted";

/** The seconds (the film's) it bursts up: among them, then on the island. */
const LANDS = { opening: 0.24, island: 5.1 };

/** The film starts this long (s) before the story: the Reel's opening, and the
 * ripple hunting them. */
export const HUNTED = 1;

/**
 * Before the story: at the boss till it dives, then off in a fright, and back.
 * The fight was chosen by eye when it began with everybody waiting there: each
 * is back on that very spot, so it goes on as it was.
 */
const scatters = (
  [flees, to]: [at: number, to: Place],
  [turns, home]: [at: number, home: Place],
): Act[] => [
  { at: -5, strike: "boss" },
  { at: -1.9, strike: null },
  { at: flees, run: to },
  { at: flees, look: null },
  { at: turns, run: home, exactly: true },
];

const STORY: Omit<Fight, "path"> = {
  on: {
    boss: "tidewyrm",
    cue: {
      stands: [1000, 430],
      attacks: [
        { kind: "dive", lands: LANDS.opening, target: 0 },
        { kind: "dive", lands: LANDS.island, target: 0 },
      ],
      facesUs: true,
      travels: true,
      // Stuck there for seven seconds, and no sweep of its tail.
      chapter: { phase: 3, peril: 1 },
      plain: true,
      // The storm takes the last of it.
      health: 0.2515,
    },
  },
  seconds: 18.2,
  blow: LANDS.island,
  live: true,
  bossBar: -HUNTED,
  // It looks at us: two and two over its gills, to both sides of its face.
  aside: { p2: [-128, 0], p3: [-128, 87], p4: [128, 0], me: [128, 87] },
  seed: 379,
  actors: [
    // The bait.
    {
      name: "hoot",
      champion: "mystowl",
      starts: [1000, 585],
      acts: [
        ...scatters([-1.6, [960, 570]], [-1.34, [1000, 448.5]]),
        { at: -0.1, dash: [955, 640] },
        { at: 0.4, fight: [930, 665], roam: 60 },
        // To the island: it gets there as the ripple closes in.
        { at: 3, run: [1160, 662] },
        { at: 4.5, dash: [1240, 793] },
        { at: 5.2, fight: [1250, 785], roam: 70 },
        // Off before the others: it has the longest way home, below Pangrove.
        { at: 11.4, run: [1180, 825] },
        { at: 12, run: [975, 750] },
        { at: 13.3, fight: [975, 680], roam: 65 },
      ],
    },
    {
      name: "wattson",
      champion: "coilemur",
      starts: [900, 500],
      acts: [
        ...scatters([-1.54, [862, 512]], [-1.14, [900, 500]]),
        { at: -0.44, run: [863, 601] },
        { at: 0.26, fight: [865, 560], roam: 67 },
        { at: 3.06, run: [930, 640] },
        { at: 4.4, run: [977, 763] },
        { at: 5.3, fight: [1027, 734], roam: 76 },
        { at: 12.06, run: [765, 575] },
        { at: 13.4, fight: [715, 555], roam: 60 },
      ],
    },
    {
      name: "fern",
      champion: "pangrove",
      starts: [1050, 535],
      acts: [
        ...scatters([-1.5, [1045, 572]], [-1.1, [1050, 535]]),
        { at: -0.1, run: [1087, 677] },
        { at: 0.56, fight: [1084, 592], roam: 61 },
        { at: 3.06, run: [1010, 590] },
        { at: 3.96, run: [1092, 798] },
        { at: 5.46, fight: [1132, 795], roam: 72 },
        { at: 7.66, cast: ULT_SLOT, aim: "boss" },
        // Its blades turn on the boss to the end.
        { at: 7.96, fight: [1120, 725], roam: 30 },
        { at: 10.7, fight: [1125, 775], roam: 65 },
        { at: 12.25, run: [815, 610] },
        { at: 13, fight: [801, 575], roam: 70 },
      ],
    },
    {
      name: "zappy_z",
      champion: "voltkit",
      starts: [1100, 475],
      acts: [
        ...scatters([-1.64, [1152, 434]], [-1.14, [1100, 475]]),
        { at: -0.3, run: [1205, 480] },
        { at: 0.4, fight: [1190, 505], roam: 55 },
        { at: 3.06, run: [1080, 480] },
        { at: 4.4, run: [867, 666] },
        { at: 5.16, fight: [874, 678], roam: 60 },
        { at: 12.06, run: [1005, 460] },
        { at: 13, fight: [988, 467], roam: 78 },
        { at: 13.4, cast: ULT_SLOT, aim: "boss" },
        { at: 14.9, run: [985, 545] },
      ],
    },
  ],
};

const EARLY = OPENS + HUNTED;

/** The fight filmed along this path. */
const filmed = (path: Look[]) =>
  scripted(openedEarly(EARLY, { ...STORY, path }));

export const TIDELOTL_REEL = {
  "tidelotl-island": filmed([
    // Where it bursts up and the island, in one picture; then the middle.
    [0, 1060, 515, 900],
    [12.2, 1060, 515, 900],
    [12.65, 868, 475, 860],
  ]),
  // The Reel's cover: stuck on the sand, near, with the words between the two
  // islands.
  "tidelotl-cover": filmed([[0, 1083, 609, 750]]),
};
