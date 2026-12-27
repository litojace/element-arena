/** The Cragmuff fight (cragmuff-reel.ts) whole, with its words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { ultimatesCast } from "./named-moves";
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
      { text: "Hide behind a pillar.", on: [0, 0], stays: 2.2 },
      { text: "Dizzy? Hit it!", on: [0, 0], after: 2.5, stays: 1.3 },
    ],
    moves: ultimatesCast(CRAGMUFF_REEL[FILM], { shot: 0, from: 0 }),
    end: { colour: token("--mode-raids"), seconds: 2.2 },
  },
};
