/** The Tidelotl fight (tidelotl-reel.ts) whole, with its words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { ultimatesCast } from "./named-moves";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";
import { TIDELOTL_REEL } from "./tidelotl-reel";

const FILM = "tidelotl-island";
const { blow, seconds } = TIDELOTL_REEL[FILM];
if (blow === undefined) throw new Error(`${FILM}: its scene has no blow`);

export const TIDELOTL_EDITS: Record<string, Reel> = {
  tidelotl: {
    // It bursts up on the island as bar 20 opens.
    song: {
      track: "pvp",
      from: songFrom("pvp", 20 * 4, Math.round(blow * FPS)),
    },
    hits: [PLAY_FREE],
    shots: [{ film: FILM, from: 0, seconds, sound: 0 }],
    lines: [
      { text: "It's right under you.", on: [0, 0], stays: 1.9 },
      { text: "Lead it to the sand!", on: [0, 0], after: 2.9, stays: 2.2 },
      { text: "Stuck! Get it!", on: [0, 0], after: 5.8, stays: 1.7 },
    ],
    moves: ultimatesCast(TIDELOTL_REEL[FILM], { shot: 0, from: 0 }),
    end: { colour: token("--mode-raids"), seconds: 2.2 },
  },
};
