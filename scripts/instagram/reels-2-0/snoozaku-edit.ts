/** Snoozaku (snoozaku-reel.ts): the wrong step, then one dream through two
 * pairs of eyes, with their words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { UNDER_BAR } from "./boss-bar";
import { ultimatesCast } from "./named-moves";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";
import { SNOOZAKU, SNOOZAKU_REEL } from "./snoozaku-reel";

const WRONG_FILM = "snoozaku-wrong";
const DREAMER = "snoozaku-dreamer-sees";
const DREAM = SNOOZAKU_REEL[DREAMER];
const colour = token("--mode-raids");
/** How long (s) the wrong step goes on after the opening, and how long we look
 * through a friend's eyes. */
const SHOWS = {
  wrong: SNOOZAKU_REEL[WRONG_FILM].seconds - OPENS,
  friend: SNOOZAKU.opensOut,
};
/** Whose eyes we look through: on the bare floor under the Dreamer, the same
 * place both times. */
const EYES = { top: 1470, most: 80 };

export const SNOOZAKU_EDITS: Record<string, Reel> = {
  snoozaku: opened(
    "snoozaku",
    {
      // It sleeps through the song's quiet bars, and wakes as the band comes
      // back on bar 51: four bars after the wrong step.
      song: {
        track: "lobby",
        from: songFrom(
          "lobby",
          51 * 4,
          Math.round((SHOWS.wrong + SHOWS.friend + SNOOZAKU.wakes) * FPS),
        ),
      },
      hits: [PLAY_FREE],
      shots: [
        { film: WRONG_FILM, from: OPENS, seconds: SHOWS.wrong, sound: 0 },
        {
          film: "snoozaku-friend-sees",
          from: 0,
          seconds: SHOWS.friend,
          cut: true,
        },
        // The same moment again, through the one pair of eyes that sees it.
        {
          film: DREAMER,
          from: 0,
          seconds: DREAM.seconds,
          cut: true,
          sound: 0,
        },
      ],
      lines: [
        { text: "Wrong sign. Everybody pays.", on: [0, 0] },
        { text: "What three of you see", ...EYES, on: [1, 1] },
        {
          text: "What one of you sees",
          ...EYES,
          on: [2, 2],
          stays: SNOOZAKU.opensOut,
        },
        {
          text: "So talk to each other!",
          on: [2, 2],
          after: SNOOZAKU.calls[0] + 0.1,
          stays: SNOOZAKU.wakes - SNOOZAKU.calls[0] - 0.3,
        },
        {
          text: "Good morning!",
          on: [2, 2],
          after: SNOOZAKU.wakes,
          stays: 1,
        },
        {
          text: "...five more minutes.",
          on: [2, 2],
          after: SNOOZAKU.dozes + 0.25,
        },
      ],
      wordsTop: UNDER_BAR,
      moves: ultimatesCast(DREAM, {
        shot: 2,
        from: 0,
      }),
      end: { colour, seconds: 2.2 },
    },
    {
      name: "Snoozaku",
      line: ["Raid boss. Four of you.", "Only one sees the code."],
      focus: 830,
      colour,
    },
  ),
};
