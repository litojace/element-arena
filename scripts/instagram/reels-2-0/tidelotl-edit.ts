/** The fight with Crabalot (once Tidelotl; tidelotl-reel.ts) whole, with its words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { UNDER_BAR } from "./boss-bar";
import { ultimatesCast } from "./named-moves";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";
import { HUNTED, TIDELOTL_REEL } from "./tidelotl-reel";

const FILM = "tidelotl-island";
const SCENE = TIDELOTL_REEL[FILM];
const { blow, seconds } = SCENE;
if (blow === undefined) throw new Error(`${FILM}: its scene has no blow`);
const colour = token("--mode-raids");
/** The second of its story (tidelotl-reel.ts) it is off the sand again. */
const SLIPS = 12.1;

export const TIDELOTL_EDITS: Record<string, Reel> = {
  tidelotl: opened(
    "tidelotl",
    {
      // It bursts up on the island as bar 20 opens.
      song: {
        track: "pvp",
        from: songFrom("pvp", 20 * 4, Math.round((blow - OPENS) * FPS)),
      },
      hits: [PLAY_FREE],
      shots: [{ film: FILM, from: OPENS, seconds: seconds - OPENS, sound: 0 }],
      lines: [
        { text: "It's right under you.", on: [0, 0], stays: HUNTED + 1.1 },
        {
          text: "Lead it to the sand!",
          on: [0, 0],
          after: HUNTED + 2.9,
          stays: 2.2,
        },
        { text: "Stuck! Get it!", on: [0, 0], after: HUNTED + 5.8, stays: 1.7 },
        // Nearly beaten, it slips off the sand.
        {
          text: "It's getting away!",
          on: [0, 0],
          after: HUNTED + SLIPS,
          stays: 1.3,
        },
      ],
      wordsTop: UNDER_BAR,
      moves: ultimatesCast(SCENE, { shot: 0, from: OPENS }),
      end: { colour, seconds: 2.2 },
    },
    {
      name: "Crabalot",
      line: ["Raid boss. Four of you.", "Get it out of the water."],
      focus: 860,
      colour,
    },
  ),
};
