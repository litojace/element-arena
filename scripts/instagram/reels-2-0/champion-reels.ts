/**
 * The three champion Reels, as data (README.md here): three moves each, one a
 * shot, and a line over each. The first move's blow opens the Reel; each other
 * one falls two beats after its cut.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { CHARACTERS } from "../../../packages/shared/src/index";
import { beatFrames, songFrom, type Song } from "./beats";
import { CHAMPION_SCENES } from "./champion-scenes";
import { FPS } from "./plan";
import { BLOW, PLAY_FREE, cutsOn, type Reel } from "./reel";
import { elementColour, type Element } from "./words";

type ChampionReel = {
  champion: CharacterId;
  /** Its song, and the bar of it that the first blow opens. */
  song: Song;
  bar: number;
  /** Each move's film, the beats it stays, and the line over it. */
  moves: { film: string; beats: number; line: string }[];
};

/** The beats between a cut and the blow after it. */
const LEAD = 2;

function championReel({ champion, song, bar, moves }: ChampionReel): Reel {
  const { until, beats } = cutsOn(song);
  const colour = elementColour(
    CHARACTERS[champion].element.toLowerCase() as Element,
  );
  let beat = 0;
  const shots = moves.map(({ film, beats: stay }, i) => {
    const { blow } = CHAMPION_SCENES[film];
    if (blow === undefined) throw new Error(`${film}: its scene has no blow`);
    const from = blow - (i ? LEAD * beatFrames(song) : BLOW) / FPS;
    const seconds = i ? beats(beat, beat + stay) : until(stay);
    beat += stay;
    return { film, from, seconds, cut: i > 0, sound: 0 };
  });
  return {
    song: { track: song, from: songFrom(song, bar * 4, BLOW) },
    hits: [PLAY_FREE],
    shots,
    lines: moves.map(({ line }, i) => ({
      text: line,
      edge: [colour],
      on: [i, i],
    })),
    end: { colour, seconds: 2.2, cut: true },
  };
}

export const CHAMPION_REELS: Record<string, Reel> = {
  "3-pyranda": championReel({
    champion: "pyranda",
    song: "pvp",
    bar: 20,
    moves: [
      { film: "pyranda-mortar", beats: 10, line: "This is Pyranda. Very shy." },
      { film: "pyranda-curtain", beats: 10, line: "Your shots? Toast." },
      { film: "pyranda-storm", beats: 10, line: "Still shy. Promise." },
    ],
  }),
  "5-terradon": championReel({
    champion: "terradon",
    song: "pvp-alt",
    bar: 32,
    moves: [
      {
        film: "terradon-ricochet",
        beats: 10,
        line: "Meet Terradon. Slow? Ha.",
      },
      { film: "terradon-nap", beats: 10, line: "Nap time. Don't poke." },
      { film: "terradon-mountain", beats: 13, line: "You woke the mountain." },
    ],
  }),
  "6-sunbara": championReel({
    champion: "sunbara",
    song: "pvp",
    bar: 72,
    moves: [
      {
        film: "sunbara-daybreak",
        beats: 10,
        line: "Every team needs a capybara.",
      },
      { film: "sunbara-spring", beats: 12, line: "Bestie hurt? Hot spring." },
      { film: "sunbara-sunlink", beats: 12, line: "Plugged into the sun." },
    ],
  }),
};
