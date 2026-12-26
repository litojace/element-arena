/**
 * The champion Reels' fights, played to a script (script.ts), one move each
 * and built up to it: foes rush the champion, it steps back, its move lands on
 * them. Other foes and another court for every move. The champion stands
 * above its foes in the picture, so it faces us.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Scene } from "./scene";
import { scripted, type Fight } from "./scripted";

const FIGHTS: Record<string, Fight> = {
  // Three chase the shy one, from three sides. It turns round and lets the
  // chestnuts talk: one each, one after the other, as they run in.
  "pyranda-rush": {
    on: { arena: "crystal-hollow" },
    seconds: 2.45,
    blow: 1.43,
    path: [
      [0, 590, 490, 720],
      [0.6, 590, 450, 720],
      [1.35, 590, 450, 720],
      [1.7, 600, 535, 720],
      [2, 600, 535, 720],
      [2.4, 590, 480, 710],
    ],
    actors: [
      {
        name: "marron",
        champion: "pyranda",
        starts: [500, 410],
        acts: [
          { at: 0, run: [465, 290] },
          // Down past its side: what falls stays clear of its face.
          { at: 0.45, cast: ULT_SLOT, aim: [685, 760] },
          // A shy little step towards us.
          { at: 2.05, run: [485, 345] },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        side: 1,
        starts: [650, 760],
        acts: [
          { at: 0, run: [495, 360] },
          { at: 1.5, run: [445, 510] },
        ],
      },
      // Hurt already: this one is knocked out.
      {
        name: "napsack",
        champion: "mossloth",
        side: 1,
        health: 0.1,
        falls: true,
        starts: [825, 880],
        acts: [{ at: 0, run: [555, 500] }],
      },
      {
        name: "boomer",
        champion: "wombolder",
        side: 1,
        starts: [200, 850],
        acts: [{ at: 0, run: [700, 690] }],
      },
    ],
  },
};

/** By film. */
export const CHAMPION_FIGHTS: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([film, fight]) => [film, scripted(fight)]),
);
