/** Prismell (prismell-reel.ts): one lance on its shield, then the light and the
 * same lance again, with their words and song. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { ON_FLOOR, UNDER_BAR } from "./boss-bar";
import { movesCast } from "./named-moves";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PRISMELL, PRISMELL_REEL, SHIELD } from "./prismell-reel";
import { PLAY_FREE, type Reel } from "./reel";

const colour = token("--mode-raids");
/** How long (s) the first fight goes on after the opening: its storm's first
 * bolt falls four bars before the shield bursts, its lance on a beat between. */
const SHIELD_SHOWS = SHIELD.ends - OPENS;
/** When (s) "Same shot" is said, before the second lance. */
const AGAIN = PRISMELL.lands - 1.6;
/** Whose storm it is, by seat. Only the second is named, and till "Same shot":
 * the lance is that shot. */
const ZAPPY = 2;
const STORM = movesCast(PRISMELL_REEL["prismell-light"], ZAPPY, {
  shot: 1,
  from: 0,
}).map((named) => ({ ...named, stays: AGAIN - 0.1 - named.after }));

export const PRISMELL_EDITS: Record<string, Reel> = {
  prismell: opened(
    "prismell",
    {
      // The shield bursts as bar 20 opens and the cymbals come in: a part of
      // the song well before Inkpurr's.
      song: {
        track: "spire",
        from: songFrom(
          "spire",
          20 * 4,
          Math.round((SHIELD_SHOWS + PRISMELL.bursts) * FPS),
        ),
      },
      hits: [PLAY_FREE],
      shots: [
        {
          film: "prismell-shield",
          from: OPENS,
          seconds: SHIELD_SHOWS,
        },
        {
          film: "prismell-light",
          from: 0,
          seconds: PRISMELL.ends,
          cut: true,
          sound: 0,
        },
      ],
      lines: [
        {
          text: "Minus three?!",
          ...ON_FLOOR,
          on: [0, 0],
          after: SHIELD.lands + 0.1 - OPENS,
        },
        {
          text: "Somebody carry the light!",
          ...ON_FLOOR,
          on: [1, 1],
          stays: PRISMELL.bursts - 0.3,
        },
        {
          text: "Same shot. Again!",
          ...ON_FLOOR,
          on: [1, 1],
          after: AGAIN,
          stays: 1.45,
        },
        {
          text: "Minus sixty-four!",
          ...ON_FLOOR,
          on: [1, 1],
          after: PRISMELL.lands + 0.1,
        },
      ],
      wordsTop: UNDER_BAR,
      moves: STORM,
      end: { colour, seconds: 2.2 },
    },
    {
      name: "Prismell",
      line: ["Raid boss. Four of you.", "Nothing gets through."],
      focus: 880,
      sound: 0,
      colour,
    },
  ),
};
