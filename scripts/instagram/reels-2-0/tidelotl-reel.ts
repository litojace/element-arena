/**
 * Four friends against Tidelotl, one thing at a time (pace.ts).
 *
 * 1. It bursts out of the ground among them as the film opens.
 * 2. It dives again. Its ripple hunts Mystowl, who leads it onto an island and
 *    is off at the last moment: it comes up there, stuck on dry land.
 * 3. Pangrove's leaf storm, right beside it.
 * 4. It slips back into the water, comes up in the middle of the court, and
 *    Voltkit's thunderstorm finds it there.
 *
 * Another story than Cragmuff's (cragmuff-reel.ts), and one that only this
 * boss can tell: what hunts them is under their feet.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Look } from "./scene";
import { seenFrom, type Fight } from "./scripted";

/** The seconds (the film's) it bursts up: among them, then on the island. */
const LANDS = { opening: 0.25, island: 5.1 };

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
      chapter: { phase: 1, peril: 1 },
      plain: true,
    },
  },
  seconds: 17.5,
  blow: LANDS.island,
  live: true,
  seed: 379,
  // It is under water already.
  warm: 80,
  actors: [
    // The bait.
    {
      name: "hoot",
      champion: "mystowl",
      starts: [1000, 440],
      acts: [
        { at: -2.6, run: [1000, 450] },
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
        { at: -2.6, run: [905, 505] },
        { at: -0.45, run: [863, 601] },
        { at: 0.25, fight: [865, 560], roam: 67 },
        { at: 3.05, run: [930, 640] },
        { at: 4.4, run: [977, 763] },
        { at: 5.3, fight: [1027, 734], roam: 76 },
        { at: 12.05, run: [765, 575] },
        { at: 13.4, fight: [715, 555], roam: 60 },
      ],
    },
    {
      name: "fern",
      champion: "pangrove",
      starts: [1050, 535],
      acts: [
        { at: -2.6, run: [1055, 540] },
        { at: -0.1, run: [1087, 677] },
        { at: 0.55, fight: [1084, 592], roam: 61 },
        { at: 3.05, run: [1010, 590] },
        { at: 3.95, run: [1092, 798] },
        { at: 5.45, fight: [1132, 795], roam: 72 },
        { at: 7.65, cast: ULT_SLOT, aim: "boss" },
        // Its blades turn on the boss to the end.
        { at: 7.95, fight: [1120, 725], roam: 30 },
        { at: 10.7, fight: [1125, 775], roam: 65 },
        { at: 12.05, run: [815, 610] },
        { at: 13, fight: [801, 575], roam: 70 },
      ],
    },
    {
      name: "zappy_z",
      champion: "voltkit",
      starts: [1100, 475],
      acts: [
        { at: -2.6, run: [1105, 475] },
        { at: -0.3, run: [1205, 480] },
        { at: 0.4, fight: [1190, 505], roam: 55 },
        { at: 3.05, run: [1080, 480] },
        { at: 4.4, run: [867, 666] },
        { at: 5.15, fight: [874, 678], roam: 60 },
        { at: 12.05, run: [1005, 460] },
        { at: 13, fight: [988, 467], roam: 78 },
        { at: 13.7, cast: ULT_SLOT, aim: "boss" },
        { at: 14.8, run: [985, 545] },
      ],
    },
  ],
};

/** Its cameras. */
const PATHS: Record<string, Look[]> = {
  "tidelotl-island": [
    // Where it bursts up and the island, in one picture; then the middle.
    [0, 1060, 515, 900],
    [12.2, 1060, 515, 900],
    [12.65, 868, 475, 860],
  ],
  // The Reel's cover: stuck on the sand, near, with the words between the two
  // islands.
  "tidelotl-cover": [[0, 1083, 609, 750]],
};

export const TIDELOTL_REEL = seenFrom(STORY, PATHS);
