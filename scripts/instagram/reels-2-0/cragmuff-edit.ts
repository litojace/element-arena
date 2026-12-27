/** The Cragmuff fight (cragmuff-reel.ts) whole, with its words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { UNDER_BAR } from "./boss-bar";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { ultimatesCast } from "./named-moves";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";

const FILM = "cragmuff-pillars";
const SCENE = CRAGMUFF_REEL[FILM];
const { blow, seconds } = SCENE;
if (blow === undefined) throw new Error(`${FILM}: its scene has no blow`);
const colour = token("--mode-raids");

export const CRAGMUFF_EDITS: Record<string, Reel> = {
  cragmuff: opened(
    "cragmuff",
    {
      // The first bonk opens bar 20.
      song: {
        track: "raid",
        from: songFrom("raid", 20 * 4, Math.round((blow - OPENS) * FPS)),
      },
      hits: [PLAY_FREE],
      shots: [{ film: FILM, from: OPENS, seconds: seconds - OPENS, sound: 0 }],
      lines: [
        { text: "Hide behind a pillar.", on: [0, 0], stays: 1.8 },
        { text: "Dizzy? Hit it!", on: [0, 0], after: 2.1, stays: 1.3 },
        { text: "One down.", on: [0, 0], after: 8.3, stays: 1.4 },
        { text: "One more pillar!", on: [0, 0], after: 10.3, stays: 2 },
        // Wombolder is up again; and the boss, once the moon's name is gone.
        { text: "Got you!", on: [0, 0], after: 13, stays: 1 },
        { text: "Nap time.", on: [0, 0], after: 16.1, stays: 2 },
      ],
      wordsTop: UNDER_BAR,
      moves: ultimatesCast(SCENE, { shot: 0, from: OPENS }),
      end: { colour, seconds: 2.2 },
    },
    {
      name: "Cragmuff",
      line: ["Raid boss. Four of you.", "Trick it into a pillar."],
      focus: 780,
      colour,
    },
  ),
};
