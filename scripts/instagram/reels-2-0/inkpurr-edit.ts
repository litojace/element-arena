/** The Inkpurr fight (inkpurr-reel.ts) whole, with its words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { UNDER_BAR } from "./boss-bar";
import { INKPURR, INKPURR_REEL } from "./inkpurr-reel";
import { ultimatesCast } from "./named-moves";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";

const FILM = "inkpurr-yard";
const SCENE = INKPURR_REEL[FILM];
const colour = token("--mode-raids");

/** Below the lowest cats, as the upper ones stand right under the health bar,
 * and all of one size, small enough to end inside the safe zone (px). */
const WORDS = { top: 1482, most: 76 };
/** A line from second `from` of the film to second `until`. */
const line = (
  text: string,
  from: number,
  until: number,
): Reel["lines"][number] => ({
  text,
  ...WORDS,
  on: [0, 0],
  after: from - OPENS,
  stays: until - from,
});

export const INKPURR_EDITS: Record<string, Reel> = {
  inkpurr: opened(
    "inkpurr",
    {
      // The song holds its breath for four bars and comes back on bar 40, as
      // the sixth hit lands and the copies vanish.
      song: {
        track: "spire",
        from: songFrom(
          "spire",
          40 * 4,
          Math.round((INKPURR.found - OPENS) * FPS),
        ),
      },
      hits: [PLAY_FREE],
      shots: [
        {
          film: FILM,
          from: OPENS,
          seconds: SCENE.seconds - OPENS,
          // Louder than the other bosses' (dB): six light hits are the turn
          // of this one, over a song that holds its breath.
          sound: 7,
        },
      ],
      lines: [
        line("One of these is real.", OPENS + 0.1, 5.2),
        // Only once they have hit the wrong one.
        line("Only one has a shadow.", 6.3, 8.2),
        line("Six hits in a row!", 8.3, INKPURR.found + 0.2),
        line("Good night, kitty.", 14.7, 16.2),
      ],
      wordsTop: UNDER_BAR,
      moves: ultimatesCast(SCENE, { shot: 0, from: OPENS }),
      end: { colour, seconds: 2.2 },
    },
    {
      name: "Inkpurr",
      line: ["Raid boss. Four of you.", "It plays hide and seek."],
      focus: 830,
      colour,
    },
  ),
};
