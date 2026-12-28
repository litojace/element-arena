/** The Storm Twins (storm-twins-reel.ts): two tries, their words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { ON_FLOOR, UNDER_TWO_BARS } from "./boss-bar";
import { ultimatesCast } from "./named-moves";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";
import { STORM_TWINS_REEL, TWINS } from "./storm-twins-reel";

const LATE = STORM_TWINS_REEL["twins-late"];
const BOTH = STORM_TWINS_REEL["twins-both"];
const colour = token("--mode-raids");
/** The first try up to the second (s). */
const TRY = LATE.seconds - OPENS;

/** Terradon's ultimate: its name is gone before the twin gets up right under it. */
const NAMED = ultimatesCast(LATE, { shot: 0, from: OPENS }).map((named) => ({
  ...named,
  stays: TWINS.rises - 0.1 - OPENS - named.after,
}));

export const STORM_TWINS_EDITS: Record<string, Reel> = {
  "storm-twins": opened(
    "storm-twins",
    {
      // The shot through both opens bar 28, a part no other Reel plays.
      song: {
        track: "pvp-alt",
        from: songFrom(
          "pvp-alt",
          28 * 4,
          Math.round((TRY + TWINS.fires) * FPS),
        ),
      },
      hits: [PLAY_FREE],
      shots: [
        { film: "twins-late", from: OPENS, seconds: TRY, sound: 0 },
        // Plainly another try: a cut, with both of them up again.
        {
          film: "twins-both",
          from: 0,
          seconds: BOTH.seconds,
          cut: true,
          sound: 0,
        },
      ],
      lines: [
        { text: "One down!", on: [0, 0], after: 0.1, stays: 1.5 },
        // It is up again (storm-twins-reel.ts), and they have seen it.
        {
          text: "...oh.",
          on: [0, 0],
          after: TWINS.rises + 0.5 - OPENS,
        },
        // On the floor here: the plug goes in the other way up, high.
        { text: "Take two.", ...ON_FLOOR, on: [1, 1], stays: 1.6 },
        {
          text: "Both at once!",
          ...ON_FLOOR,
          on: [1, 1],
          after: TWINS.fires + 0.2,
          stays: 1.1,
        },
        {
          text: "Aww. Besties.",
          ...ON_FLOOR,
          on: [1, 1],
          after: TWINS.clicks + 0.4,
        },
      ],
      wordsTop: UNDER_TWO_BARS,
      moves: NAMED,
      end: { colour, seconds: 2.2 },
    },
    {
      name: "Storm Twins",
      // Not a word of how: that is what the first try finds out.
      line: ["Raid boss. Two of them.", "Four of you. Easy."],
      focus: 830,
      sound: 0,
      colour,
    },
  ),
};
