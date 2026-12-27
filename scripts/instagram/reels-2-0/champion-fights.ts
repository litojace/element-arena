/**
 * The champion Reels' fights, played to a script (script.ts), one move each
 * and built up to it: foes rush the champion, it steps back, its move lands on
 * them. Other foes and another court for every move. The champion stands
 * above its foes in the picture, so it faces us.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { PYRANDA_FIGHTS } from "./pyranda-fights";
import type { Scene } from "./scene";
import { scripted, type Fight } from "./scripted";
import { SUNBARA_FIGHTS } from "./sunbara-fights";
import { TERRADON_FIGHTS } from "./terradon-fights";

const FIGHTS: Record<string, Fight> = {
  // Three chase the shy one, from three sides. It turns round and lets the
  // chestnuts talk: one each, one after the other, as they run in.
  "pyranda-rush": {
    on: { arena: "crystal-hollow" },
    seconds: 2.45,
    blow: 1.43,
    path: [
      [0, 620, 535, 720],
      [0.6, 620, 500, 720],
      [1.35, 620, 500, 720],
      [1.7, 620, 545, 720],
      [2, 620, 545, 720],
      [2.45, 595, 510, 650],
    ],
    actors: [
      {
        name: "marron",
        champion: "pyranda",
        starts: [505, 465],
        acts: [
          { at: 0, run: [470, 360] },
          // Down past its side: what falls stays clear of its face.
          { at: 0.45, cast: ULT_SLOT, aim: [700, 760] },
          // A shy little step towards us.
          { at: 2.05, run: [490, 410] },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        side: 1,
        starts: [665, 815],
        acts: [
          { at: 0, run: [510, 415] },
          { at: 1.5, run: [448, 520] },
        ],
      },
      // Hurt already: this one is knocked out.
      {
        name: "napsack",
        champion: "mossloth",
        side: 1,
        health: 0.1,
        falls: true,
        starts: [955, 850],
        acts: [{ at: 0, run: [540, 560] }],
      },
      {
        name: "boomer",
        champion: "wombolder",
        side: 1,
        starts: [205, 850],
        acts: [{ at: 0, run: [720, 740] }],
      },
    ],
  },
  ...PYRANDA_FIGHTS,
  ...TERRADON_FIGHTS,
  ...SUNBARA_FIGHTS,
};

/** By film. Each is about what its champion does, and it stands under the
 * Reel's words: the numbers are the others'. */
export const CHAMPION_FIGHTS: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([film, fight]) => [
    film,
    { ...scripted(fight), quiet: ["me", ...(fight.quiet ?? [])] },
  ]),
);
