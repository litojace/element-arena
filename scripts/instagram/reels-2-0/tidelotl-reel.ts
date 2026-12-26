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
import type { Scene } from "./scene";
import { scripted } from "./scripted";

/** The seconds (the film's) it bursts up: among them, then on the island. */
const LANDS = { opening: 0.25, island: 5.1 };

export const TIDELOTL_REEL: Record<string, Scene> = {
  "tidelotl-island": scripted({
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
    seed: 929,
    // It is under water already.
    warm: 80,
    path: [
      // Where it bursts up and the island, in one picture; then the middle.
      [0, 1072, 515, 900],
      [12.2, 1072, 515, 900],
      [12.65, 868, 475, 860],
    ],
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
          { at: 4.5, dash: [1288, 690] },
          { at: 5.1, fight: [1262, 748], roam: 65 },
          { at: 12.05, run: [975, 640] },
          { at: 13.1, fight: [960, 640], roam: 65 },
        ],
      },
      {
        name: "wattson",
        champion: "coilemur",
        starts: [900, 500],
        acts: [
          { at: -2.6, run: [905, 505] },
          { at: -0.35, run: [860, 600] },
          { at: 0.55, fight: [890, 550], roam: 55 },
          { at: 3.05, run: [930, 640] },
          { at: 4.2, run: [985, 730] },
          { at: 5.2, fight: [1032, 730], roam: 58 },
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
          { at: -0.3, run: [1125, 710] },
          { at: 0.55, fight: [1080, 585], roam: 60 },
          { at: 3.05, run: [1010, 590] },
          { at: 4, run: [1055, 800] },
          { at: 5.15, fight: [1150, 775], roam: 65 },
          { at: 7.65, cast: ULT_SLOT, aim: "boss" },
          { at: 12.05, run: [815, 610] },
          { at: 13.1, fight: [820, 600], roam: 55 },
        ],
      },
      {
        name: "zappy_z",
        champion: "voltkit",
        starts: [1090, 450],
        acts: [
          { at: -2.6, run: [1095, 450] },
          { at: -0.3, run: [1205, 400] },
          { at: 0.4, fight: [1180, 470], roam: 55 },
          { at: 3.05, run: [1235, 450] },
          { at: 5.2, fight: [1220, 470], roam: 60 },
          { at: 12.05, run: [1000, 450] },
          { at: 13.1, fight: [1010, 440], roam: 70 },
          { at: 13.7, cast: ULT_SLOT, aim: "boss" },
          { at: 14.8, run: [985, 545] },
        ],
      },
    ],
  }),
};
