/**
 * The three champion Reels, as data (README.md here): three moves each, one a
 * shot, and a line over each. Every cut and every move's blow falls on a beat;
 * only the first shot may open later, right on its blow.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { CHARACTERS } from "../../../packages/shared/src/index";
import { beatFrames, onBeats, songFrom, type Song } from "./beats";
import { CHAMPION_FIGHTS } from "./champion-fights";
import { CHAMPION_SCENES } from "./champion-scenes";
import { FPS } from "./plan";
import { BLOW, PLAY_FREE, type Reel } from "./reel";
import { elementColour, type Element } from "./words";

type Move = {
  film: string;
  /** The beats before its blow, and after it. */
  lead: number;
  after: number;
  /** The line over it, how far down it sits and how long it stays (words.ts,
   * reel.ts). */
  line: Pick<Reel["lines"][number], "text" | "top" | "stays">;
};
type ChampionReel = {
  champion: CharacterId;
  /** Its song, and the bar of it that the first blow opens. */
  song: Song;
  bar: number;
  moves: Move[];
};

const FILMS = { ...CHAMPION_SCENES, ...CHAMPION_FIGHTS };
/** The lead of a first shot that opens on its blow (reel.ts), in beats. */
const opens = (song: Song) => BLOW / beatFrames(song);

function championReel({ champion, song, bar, moves }: ChampionReel): Reel {
  const beat = beatFrames(song);
  const stays = onBeats(
    song,
    moves.map(({ lead, after }) => lead + after),
  );
  const shots = moves.map(({ film, lead }, i) => {
    const { blow } = FILMS[film];
    if (blow === undefined) throw new Error(`${film}: its scene has no blow`);
    const from = blow - (lead * beat) / FPS;
    if (from < 0) throw new Error(`${film}: its film starts after its lead`);
    return { film, from, seconds: stays[i], cut: i > 0, sound: 0 };
  });
  return {
    song: {
      track: song,
      from: songFrom(song, bar * 4, Math.round(moves[0].lead * beat)),
    },
    hits: [PLAY_FREE],
    shots,
    lines: moves.map(({ line }, i) => ({ ...line, on: [i, i] })),
    end: {
      colour: elementColour(
        CHARACTERS[champion].element.toLowerCase() as Element,
      ),
      seconds: 2.2,
      cut: true,
    },
  };
}

export const CHAMPION_REELS: Record<string, Reel> = {
  "3-pyranda": championReel({
    champion: "pyranda",
    song: "pvp",
    bar: 20,
    moves: [
      {
        film: "pyranda-mortar",
        lead: opens("pvp"),
        after: 9,
        line: { text: "This is Pyranda. Very shy." },
      },
      {
        film: "pyranda-curtain",
        lead: 2,
        after: 8,
        line: { text: "Your shots? Toast." },
      },
      {
        film: "pyranda-storm",
        lead: 2,
        after: 8,
        line: { text: "Still shy. Promise." },
      },
    ],
  }),
  "5-terradon": championReel({
    champion: "terradon",
    song: "pvp-alt",
    bar: 32,
    moves: [
      {
        film: "terradon-wake",
        lead: 2,
        after: 5,
        line: { text: "Meet Terradon. Do not wake.", stays: 1.9 },
      },
      {
        film: "terradon-bank",
        lead: 4,
        after: 2,
        // Gone before its shell comes by.
        line: { text: "Slow? Ha.", top: 1465, stays: 1.5 },
      },
      {
        film: "terradon-shell",
        lead: 5,
        after: 2,
        line: { text: "Nap time. Don't poke.", stays: 1.9 },
      },
    ],
  }),
  "6-sunbara": championReel({
    champion: "sunbara",
    song: "pvp",
    bar: 72,
    moves: [
      {
        film: "sunbara-spring",
        lead: opens("pvp"),
        after: 10,
        line: { text: "Every team needs a capybara." },
      },
      {
        film: "sunbara-daybreak",
        lead: 2,
        after: 5,
        line: { text: "Rise and shine." },
      },
      {
        film: "sunbara-sunlink",
        lead: 2,
        after: 9,
        line: { text: "Plugged into the sun." },
      },
    ],
  }),
};
