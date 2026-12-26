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
    on: {
      boss: "grumblecrag",
      cue: {
        stands: [1300, 130],
        attacks: [{ kind: "charge", lands: 0.75 }],
        travels: true,
      },
    },
    // Six beats of the raid song after the crash.
    seconds: 3.85,
    blow: 1.23,
    over: [1148, 272],
    high: [980, 920],
    actors: [
      // The bait: it stands in the lane till the ram comes.
      {
        name: "zappy_z",
        champion: "voltkit",
        starts: [1155, 460],
        acts: [
          { at: 0.9, dash: [995, 400] },
          { at: 1.6, cast: ULT_SLOT, aim: "boss" },
          { at: 2.3, strike: "boss" },
        ],
      },
      {
        name: "bubbles",
        champion: "tidefin",
        starts: [1230, 410],
        acts: [
          { at: 0.1, run: [1330, 440] },
          { at: 1.4, cast: ULT_SLOT, aim: "boss" },
          { at: 2.5, strike: "boss" },
        ],
      },
      {
        name: "shardy",
        champion: "auralynx",
        starts: [1050, 430],
        acts: [
          { at: 0.2, run: [950, 510] },
          { at: 1.3, run: [1085, 420] },
          { at: 2.3, cast: 1, aim: "boss" },
          { at: 2.9, strike: "boss" },
        ],
      },
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [1170, 545],
        acts: [
          { at: 0.35, run: [1265, 590] },
          { at: 1.45, cast: 0, aim: "boss" },
          { at: 2.0, run: [1235, 470] },
          { at: 2.8, cast: 2, aim: "boss" },
        ],
      },
    ],
  },
};

/** By film. */
export const RAID_FIGHTS: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([film, fight]) => [film, scripted(fight)]),
);
