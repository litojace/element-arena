/** The Inkpurr fight (inkpurr-reel.ts) whole, with its words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { UNDER_BAR } from "./boss-bar";
import { HELD, heldFilm } from "./held";
import { INKPURR, INKPURR_REEL } from "./inkpurr-reel";
import { ultimatesCast } from "./named-moves";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";

const FILM = "inkpurr-yard";
const SCENE = INKPURR_REEL[FILM];
const colour = token("--mode-raids");
/** The film runs till it is asleep, and that picture is held. */
const ASLEEP = HELD.inkpurr.frame / FPS;
const ENDS = ASLEEP + HELD.inkpurr.seconds;

/** Below the lowest cats, as the upper ones stand right under the health bar,
 * and all of one size, small enough to end inside the safe zone (px). */
const WORDS = { top: 1482, most: 76 };
/** A line from second `from` of the film to second `until`, on over the picture
 * it is held on. */
const line = (
  text: string,
  from: number,
  until: number,
): Reel["lines"][number] => ({
  text,
  ...WORDS,
  on: [0, until > ASLEEP ? 1 : 0],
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
          seconds: ASLEEP - OPENS,
          // Louder than the other bosses' (dB): six light hits are the turn
          // of this one, over a song that holds its breath.
          sound: 7,
        },
        {
          film: heldFilm("inkpurr"),
          from: 0,
          seconds: HELD.inkpurr.seconds,
          cut: true,
        },
      ],
      lines: [
        line("One of these is real.", OPENS + 0.1, 5.2),
        line("Wrong cat.", INKPURR.wrong, 6.9),
        // The rule, only once they have hit the wrong one.
        line("Only one has a shadow.", 7, INKPURR.found),
        line("Good night, kitty.", INKPURR.found + 3.2, ENDS - 0.1),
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
