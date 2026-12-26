/**
 * Reel 2's fights, played to a script (script.ts), each one small story: a
 * boss warns, the friends get out, one just in time, its blow lands, and a
 * friend's big move answers it. Other friends for every boss.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Scene } from "./scene";
import { scripted, type Fight } from "./scripted";

const FIGHTS: Record<string, Fight> = {
  // It charges at the little mouse, who is off at the last moment; the pillar
  // is not, and there it stands, dizzy, as they all let go at it.
  "cragmuff-charge": {
    // It charges the bait, who dashes out from under its horns: it hits the
    // stone instead, and lies there dizzy. Then one answer at a time.
    on: {
      boss: "grumblecrag",
      cue: {
        stands: [1300, 420],
        attacks: [{ kind: "charge", lands: 0.75 }],
        travels: true,
      },
    },
    seconds: 3.85,
    blow: 1.23,
    path: [
      [0, 1175, 540, 800],
      [0.7, 1175, 545, 800],
      [1.25, 1145, 600, 710],
      [3.8, 1140, 605, 690],
    ],
    actors: [
      {
        name: "zappy_z",
        champion: "voltkit",
        starts: [1155, 750],
        acts: [
          { at: 0.9, dash: [1000, 700] },
          { at: 1.25, run: [1010, 725] },
          { at: 1.6, cast: ULT_SLOT, aim: "boss" },
          { at: 3.4, jump: true },
        ],
      },
      // These two sprint across the lane, one each way.
      {
        name: "bubbles",
        champion: "tidefin",
        starts: [1070, 690],
        acts: [
          { at: -0.05, run: [1280, 640] },
          { at: 1.3, cast: ULT_SLOT, aim: "boss" },
          { at: 3.5, jump: true },
        ],
      },
      {
        name: "shardy",
        champion: "auralynx",
        starts: [1320, 800],
        acts: [
          { at: -0.05, run: [1040, 820] },
          { at: 2.8, cast: 0, aim: "boss" },
          { at: 3.45, jump: true },
        ],
      },
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [1290, 715],
        acts: [
          { at: 0.35, run: [1265, 800] },
          { at: 2.0, cast: 0, aim: "boss" },
          { at: 3.55, jump: true },
        ],
      },
    ],
  },
};

/** By film. */
export const RAID_FIGHTS: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([film, fight]) => [film, scripted(fight)]),
);
