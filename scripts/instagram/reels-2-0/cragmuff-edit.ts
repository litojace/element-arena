/** The Cragmuff fight (cragmuff-reel.ts) whole, with its words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";

const FILM = "cragmuff-pillars";
const { blow, seconds } = CRAGMUFF_REEL[FILM];
if (blow === undefined) throw new Error(`${FILM}: its scene has no blow`);

export const CRAGMUFF_EDITS: Record<string, Reel> = {
  cragmuff: {
    // The first bonk opens bar 20.
    song: {
      track: "raid",
      from: songFrom("raid", 20 * 4, Math.round(blow * FPS)),
    },
    hits: [PLAY_FREE],
    shots: [{ film: FILM, from: 0, seconds, sound: 0 }],
    lines: [
      { text: "Hide behind a pillar.", on: [0, 0], stays: 1 },
      // Once the crack it tore in the floor has faded from under them.
      { text: "It turns!", on: [0, 0], after: 7.55, stays: 0.75, top: 1200 },
    ],
    end: { colour: token("--mode-raids"), seconds: 2.2 },
  },
};
