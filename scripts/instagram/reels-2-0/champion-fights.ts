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
  // Three go for the shy one. It backs off, and lets the chestnuts talk: one
  // each, one after the other.
  "pyranda-rush": {
    on: { arena: "crystal-hollow" },
    seconds: 3.4,
    blow: 1.43,
    over: [615, 430],
    high: [860, 830],
    actors: [
      {
        name: "marron",
        champion: "pyranda",
        starts: [615, 410],
        acts: [
          { at: 0, run: [615, 320] },
          { at: 0.45, cast: ULT_SLOT, aim: [615, 900] },
          // A shy little step towards us.
          { at: 2.2, run: [627, 335] },
        ],
      },
      // The first chestnut's: right behind it, it gets a blow in.
      {
        name: "inkling",
        champion: "shadopus",
        side: 1,
        starts: [555, 600],
        acts: [
          { at: -0.1, run: [565, 430] },
          { at: 0.85, strike: "me" },
          { at: 1.15, strike: null },
          { at: 2, run: [470, 560] },
        ],
      },
      // The third's: it throws from afar.
      {
        name: "skye",
        champion: "halcyra",
        side: 1,
        starts: [570, 850],
        acts: [
          { at: 0, run: [532, 748] },
          { at: 0.6, strike: "me" },
          { at: 0.75, strike: null },
          { at: 2.3, run: [440, 790] },
        ],
      },
      // The second's, hurt already: it runs right into it.
      {
        name: "napsack",
        champion: "mossloth",
        side: 1,
        health: 0.1,
        falls: true,
        starts: [800, 690],
        acts: [{ at: 0.1, run: [715, 612] }],
      },
    ],
  },
};

/** By film. */
export const CHAMPION_FIGHTS: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([film, fight]) => [film, scripted(fight)]),
);
