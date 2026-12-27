/**
 * The three champion Reels, as data (README.md here): three moves each, one a
 * shot, and a line over each. Every cut and every move's blow falls on a beat.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { CHARACTERS } from "../../../packages/shared/src/index";
import { beatFrames, onBeats, songFrom, type Song } from "./beats";
import { CHAMPION_FIGHTS } from "./champion-fights";
import { movesCast } from "./named-moves";
import { OPENING_FRAMES, openingFilm, type Opening } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";
import { elementColour, type Element } from "./words";

type Move = {
  film: string;
  /** The beats before its blow, and after it. */
  lead: number;
  after: number;
  /** The line over it, how far down it sits, when it comes in and how long it
   * stays (words.ts, reel.ts). */
  line: Pick<Reel["lines"][number], "text" | "top" | "after" | "stays">;
};
type ChampionReel = {
  champion: CharacterId;
  /** Its song, and the bar of it that the first blow opens. */
  song: Song;
  bar: number;
  /** Who it is, in one or two short rows, before the first move. */
  says?: Opening["line"];
  moves: Move[];
};

function championReel(
  reel: string,
  { champion, song, bar, says, moves }: ChampionReel,
): Reel {
  const beat = beatFrames(song);
  const stays = onBeats(
    song,
    moves.map(({ lead, after }) => lead + after),
  );
  const shots = moves.map(({ film, lead }, i) => {
    const { blow } = CHAMPION_FIGHTS[film];
    if (blow === undefined) throw new Error(`${film}: its scene has no blow`);
    const from = blow - (lead * beat) / FPS;
    if (from < 0) throw new Error(`${film}: its film starts after its lead`);
    return { film, from, seconds: stays[i], cut: i > 0 || !!says, sound: 0 };
  });
  const { name, element } = CHARACTERS[champion];
  const colour = elementColour(element.toLowerCase() as Element);
  // The opening shows the first film up to where the first shot takes it on.
  const { film, from } = shots[0];
  const runs = says ? OPENING_FRAMES : 0;
  const opensAt = Math.round(from * FPS) - runs;
  if (opensAt < 0) throw new Error(`${film}: too short before ${from} s`);
  const first = says ? 1 : 0;
  return {
    opening: says && { film, from: opensAt, name, line: says, colour },
    song: {
      track: song,
      from: songFrom(song, bar * 4, runs + Math.round(moves[0].lead * beat)),
    },
    hits: [PLAY_FREE],
    shots: says
      ? [{ film: openingFilm(reel), from: 0, seconds: runs / FPS }, ...shots]
      : shots,
    lines: moves.map(({ line }, i) => ({
      ...line,
      on: [first + i, first + i],
    })),
    // The first in each fight is the one the Reel is about.
    moves: shots.flatMap(({ film, from }, i) =>
      movesCast(CHAMPION_FIGHTS[film], 0, { shot: first + i, from }),
    ),
    end: { colour, seconds: 2.2, cut: true },
  };
}

export const CHAMPION_REELS: Record<string, Reel> = {
  "3-pyranda": championReel("3-pyranda", {
    champion: "pyranda",
    song: "pvp",
    bar: 20,
    says: ["Fire. Lobs chestnuts,", "then hides in its tail."],
    moves: [
      {
        film: "pyranda-mortar",
        lead: 5,
        after: 4,
        line: { text: "Very shy.", stays: 1.8 },
      },
      {
        film: "pyranda-curtain",
        lead: 3,
        after: 7,
        line: { text: "Your shots? Toast.", stays: 1.5 },
      },
      {
        film: "pyranda-storm",
        lead: 5,
        after: 7,
        // Once the smoke has gone, over the one still standing there.
        line: { text: "Still shy. Promise.", after: 3.55 },
      },
    ],
  }),
  "5-terradon": championReel("5-terradon", {
    champion: "terradon",
    song: "pvp-alt",
    bar: 32,
    says: ["Earth. Slow to wake.", "Hits like a landslide."],
    moves: [
      {
        film: "terradon-wake",
        lead: 5,
        after: 6,
        line: { text: "Do not wake.", stays: 2 },
      },
      {
        film: "terradon-bank",
        lead: 6,
        after: 4,
        line: { text: "Slow? Ha.", stays: 1.7 },
      },
      {
        film: "terradon-shell",
        lead: 7,
        after: 4,
        line: { text: "Nap time. Don't poke.", stays: 2 },
      },
    ],
  }),
  "6-sunbara": championReel("6-sunbara", {
    champion: "sunbara",
    song: "pvp",
    bar: 72,
    says: ["Light. Naps in the sun,", "then heals the team."],
    moves: [
      {
        film: "sunbara-spa",
        lead: 4,
        after: 6,
        line: { text: "Spa time!", stays: 1.8 },
      },
      {
        film: "sunbara-morning",
        lead: 6.5,
        after: 4.5,
        line: { text: "Rise and shine.", stays: 1.5 },
      },
      {
        film: "sunbara-sun",
        lead: 3,
        after: 7,
        line: { text: "Plugged into the sun.", stays: 1.7 },
      },
    ],
  }),
};
