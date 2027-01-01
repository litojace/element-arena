/**
 * The premiere's film: seven wide panels as data, played by the comic's own
 * engine (film-player.ts): its camera, cast, sounds and captions. One thing
 * happens at a time, and each line stands long enough to be read twice
 * (tests/unit/story-premiere-film.test.ts).
 *
 * It tells a newcomer whose world this is and what went wrong in it, and no
 * more: a wrong note is heard, never whose or why.
 */
import { LIGHTS_CATCH } from "../comic/backdrops/hum";
import { GRAZING_TALL } from "../comic/cast/sheep-pose";
import type {
  Comic,
  ComicActor,
  ComicPanel,
  ComicSound,
  PanelCueData,
} from "../comic/comic-types";
import { KEEPER_NOTES } from "../comic/cues/notes";

/**
 * How loud it is (volumes over the comic's own): it plays alone, once, often
 * from a phone's speaker. Measured, in docs/story-introduction.md.
 */
const LOUD = {
  yours: 4,
  kettle: 1.4,
  note: 1,
  wrong: 2.6,
  sheep: 1.6,
  wave: 0.7,
  steps: 1.4,
  cloth: 1.3,
} as const;

/** The song everything hums, as far as anybody gets: its notes' semitones. */
const SONG = [
  KEEPER_NOTES.do,
  KEEPER_NOTES.re,
  KEEPER_NOTES.mi,
  KEEPER_NOTES.sol,
] as const;
/** The small hum's recording sounds 498.5 Hz (measured): this puts it on a
 *  DO, two octaves over middle C's own. */
const MM_ON_DO = 0.84;
/** You hum the song: four short notes `every` ms apart, the last held. */
const youHum = (at: number, every: number): PanelCueData[] =>
  SONG.map((note, i) => ({
    at: at + i * every,
    cue: "mm",
    volume: LOUD.yours,
    semitones: MM_ON_DO + note,
    cutAfter: i < SONG.length - 1 ? every - 40 : 600,
  }));
/** … and it is lettered, a step up for every note. */
const steps = (
  text: string,
  at: number,
  every: number,
  { x, bottom, across }: { x: number; bottom: number; across: number },
): ComicSound[] =>
  SONG.map((note, i) => ({
    text,
    x: x + i * across,
    bottom: bottom + note * 1.3,
    tilt: -6 + i * 3,
    size: "soft",
    at: at + i * every,
    drift: true,
  }));

/**
 * The wrong note, from far off. Its recording lies between SOL and LA, a
 * semitone from each; two of them a little apart grate on each other, and
 * each stays nearer that middle than any Keeper's note (the same test).
 * `share` of its full level.
 */
export const WRONG_APART = [-0.2, 0.3] as const;
const wrongNote = (at: number, share = 1): PanelCueData[] =>
  WRONG_APART.map((semitones, i) => ({
    // (Its own gap would swallow a second sooner.)
    at: at + i * 130,
    cue: "sour",
    volume: LOUD.wrong * share * (1 - i * 0.2),
    semitones,
  }));

/** The camera drifts on past a panel's end (`ms`), so none stands still. */
const DRIFT_ON = 700;
const camera = (
  ms: number,
  from: [x: number, y: number, zoom: number],
  to: [x: number, y: number, zoom: number],
): ComicPanel["camera"] => {
  const shot = ([x, y, zoom]: typeof from) => ({ x, y, zoom });
  return { from: shot(from), to: shot(to), ms: ms + DRIFT_ON };
};

/** The sheep that hums with all its heart, and two that eat. */
const SINGER_AT = { x: 41, bottom: 18, height: 28 };
/** The two, as tall as they stand in the panel's end: `up` or eating. */
const flock = (up: boolean, actor: Partial<ComicActor> = {}): ComicActor[] => [
  {
    who: "sheep-right",
    pose: "sit",
    facing: "right",
    spot: { x: 12, bottom: 22.5, height: 21 * (up ? 1 : GRAZING_TALL) },
    ...actor,
  },
  {
    who: "sheep-left",
    pose: "sit",
    facing: "left",
    spot: { x: 87, bottom: 21.5, height: 22 * (up ? 1 : GRAZING_TALL) },
    ...actor,
  },
];

/** You come by humming; behind you a sheep joins in. */
const JOINS_IN = { looksUp: 2300, sings: 4150, stops: 5350 };
const MEADOW: ComicPanel = {
  backdrop: "sheep-gate",
  width: 1,
  ms: 6100,
  camera: camera(6100, [3, 0, 1.04], [-1, 0, 1.08]),
  cues: [
    ...youHum(900, 430),
    { at: JOINS_IN.sings, cue: "bleat", volume: LOUD.sheep },
  ],
  actors: [
    ...flock(false),
    {
      who: "sheep-right",
      pose: "sit",
      facing: "right",
      holds: [
        { at: JOINS_IN.looksUp, pose: "idle" },
        { at: JOINS_IN.sings, pose: "victory" },
        { at: JOINS_IN.stops, pose: "idle" },
      ],
      moods: [{ at: JOINS_IN.stops, mood: "happy" }],
      spot: SINGER_AT,
    },
    {
      who: "you",
      pose: "idle",
      mood: "happy",
      facing: "right",
      walkIn: { from: -38, ms: 3900 },
      turns: [{ at: 4750, facing: "left" }],
      moods: [
        { at: 4680, mood: "surprised" },
        { at: 5550, mood: "gentle" },
      ],
      spot: { x: 66, bottom: 14, height: 42 },
    },
  ],
  sounds: [
    ...steps("hm", 900, 430, { x: 42, bottom: 62, across: 5 }),
    {
      text: "mmMEHHhh~",
      x: 42,
      bottom: 53,
      tilt: -9,
      size: "loud",
      at: JOINS_IN.sings,
      drift: true,
    },
  ],
  caption: "storyintro.film.world",
  captionAt: 600,
};

const SEA: ComicPanel = {
  backdrop: "premiere-sea",
  width: 1,
  ms: 4000,
  camera: camera(4000, [0, 0, 1.03], [-2, 0, 1.07]),
  cues: [{ at: 500, cue: "wave", volume: LOUD.wave }],
  actors: [
    {
      who: "coral",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 47, bottom: 12, height: 33 },
    },
    {
      who: "puddle",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 33, bottom: 12, height: 29 },
    },
  ],
  caption: "storyintro.film.sea",
  captionAt: 600,
};

const KETTLE = { first: 900, every: 430 };
const SOUP: ComicPanel = {
  backdrop: "premiere-kitchen",
  width: 1,
  ms: 4000,
  camera: camera(4000, [1, 0, 1.03], [0, 0, 1.08]),
  cues: SONG.map((note, i) => ({
    at: KETTLE.first + i * KETTLE.every,
    cue: "kettleSings",
    volume: LOUD.kettle,
    semitones: note - 12,
    cutAfter: 380,
  })),
  puffs: SONG.map((_, i) => ({
    of: "steam",
    x: 42 + i * 1.4,
    bottom: 47 + i * 2,
    size: 13 + i * 3,
    at: KETTLE.first + i * KETTLE.every,
    ms: 1300,
  })),
  actors: [
    {
      who: "ladle",
      pose: "idle",
      facing: "left",
      mood: "happy",
      spot: { x: 73, bottom: 9, height: 37 },
    },
  ],
  sounds: steps("toot", KETTLE.first, KETTLE.every, {
    x: 45,
    bottom: 60,
    across: 7,
  }),
  caption: "storyintro.film.soup",
  captionAt: 600,
};

const SEVEN: ComicPanel = {
  backdrop: "hum-catches",
  width: 1,
  ms: 4800,
  camera: camera(4800, [0, 0, 1.02], [0, 0, 1.09]),
  cues: Object.values(KEEPER_NOTES).map((semitones, i) => ({
    at: LIGHTS_CATCH.first + i * LIGHTS_CATCH.every,
    cue: "keeperNote" as const,
    volume: LOUD.note,
    semitones,
  })),
  actors: [],
  caption: "storyintro.film.seven",
  captionAt: 500,
};

/** You finish the song, a small rest, and then it comes, in no note's place.
 *  After it nobody makes a sound. */
export const WRONG = { hums: 250, every: 340, at: 2350, stare: 2450 };
const wakes: Partial<ComicActor> = {
  holds: [{ at: WRONG.stare, pose: "idle" }],
  turns: [{ at: WRONG.stare, facing: "right" }],
  moods: [{ at: WRONG.stare, mood: "surprised" }],
};
const WRONG_NOTE: ComicPanel = {
  backdrop: "sheep-gate",
  width: 1,
  ms: 6500,
  camera: camera(6500, [-1, 0, 1.07], [-3, 0, 1.12]),
  cues: [...youHum(WRONG.hums, WRONG.every), ...wrongNote(WRONG.at)],
  actors: [
    ...flock(true, wakes),
    {
      who: "sheep-right",
      pose: "idle",
      mood: "happy",
      facing: "down",
      ...wakes,
      holds: undefined,
      spot: SINGER_AT,
    },
    {
      who: "you",
      pose: "idle",
      facing: "down",
      mood: "happy",
      turns: [{ at: WRONG.stare + 120, facing: "right" }],
      moods: [{ at: WRONG.stare + 50, mood: "surprised" }],
      spot: { x: 62, bottom: 14, height: 42 },
    },
  ],
  sounds: [
    ...steps("hm", WRONG.hums, WRONG.every, {
      x: 58,
      bottom: 62,
      across: 4.5,
    }),
    {
      text: "hMm…mm?",
      x: 69,
      bottom: 54,
      tilt: 9,
      size: "loud",
      at: WRONG.at,
      until: 4000,
    },
  ],
  caption: "storyintro.film.wrong",
  captionAt: 2950,
};

/** You look at the sheep; it looks at you; then you turn to where it came
 *  from. */
const LOOKS = { you: 700, sheep: 1700, away: 3300 };
const SUSPECT: ComicPanel = {
  backdrop: "sheep-gate-close",
  width: 1,
  ms: 5000,
  camera: camera(5000, [0, 0, 1.02], [-1, 0, 1.08]),
  cues: [{ at: LOOKS.away, cue: "clothStir", volume: LOUD.cloth }],
  actors: [
    {
      who: "sheep-right",
      pose: "idle",
      facing: "down",
      noShadow: "cut off",
      mood: "surprised",
      gaze: "right",
      moods: [{ at: LOOKS.sheep, mood: "normal" }],
      turns: [{ at: LOOKS.sheep, facing: "right" }],
      spot: { x: 26, bottom: -14, height: 70 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "down",
      noShadow: "cut off",
      armsLow: true,
      mood: "surprised",
      gazes: [
        { at: LOOKS.you, gaze: "left" },
        { at: LOOKS.away, gaze: undefined },
      ],
      moods: [
        { at: LOOKS.you, mood: "determined" },
        { at: LOOKS.away, mood: "listening" },
      ],
      turns: [{ at: LOOKS.away + 70, facing: "right" }],
      spot: { x: 66, bottom: -23, height: 84 },
    },
  ],
  caption: "storyintro.film.sheep",
  captionAt: 700,
};

const LEAVES_AT = 700,
  ON_FOOT = 4300;
const OFF_YOU_GO: ComicPanel = {
  backdrop: "sheep-gate",
  width: 1,
  ms: 5000,
  camera: camera(5000, [-3, 0, 1.08], [-3, 0, 1.03]),
  cues: [
    {
      at: LEAVES_AT,
      cue: "stepGround",
      volume: LOUD.steps,
      repeat: { times: 9, every: 480 },
    },
  ],
  actors: [
    ...flock(false),
    {
      who: "sheep-right",
      pose: "idle",
      facing: "right",
      gaze: "right",
      spot: SINGER_AT,
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      mood: "normal",
      has: { picture: "snack-bundle", x: 32, up: -4, width: 42 },
      legs: [{ at: LEAVES_AT, ms: ON_FOOT, to: { x: 52 }, gait: "walk" }],
      spot: { x: 62, bottom: 14, height: 42 },
    },
  ],
  caption: "storyintro.film.off",
  captionAt: 500,
};

const PANELS: ComicPanel[] = [
  MEADOW,
  SEA,
  SOUP,
  SEVEN,
  WRONG_NOTE,
  SUSPECT,
  OFF_YOU_GO,
];

export const PREMIERE_FILM: Comic = {
  id: "premiere",
  place: { before: "c1-t1" },
  element: "earth",
  kicker: "storymap.kicker",
  title: "storymap.title",
  pages: PANELS.map((panel, i) => ({ id: `film-${i + 1}`, panels: [panel] })),
};

/**
 * Under the title: three of the seven notes come down to rest on DO, which
 * rings out. The story opens on a question, but the film ends on a note that
 * is finished.
 */
export const TITLE_CUES: ComicPanel["cues"] = (
  [
    [700, "sol", 0.5],
    [1150, "mi", 0.55],
    [1650, "do", 0.9],
  ] as const
).map(([at, note, share]) => ({
  at,
  cue: "keeperNote" as const,
  volume: LOUD.note * share,
  semitones: KEEPER_NOTES[note],
}));
