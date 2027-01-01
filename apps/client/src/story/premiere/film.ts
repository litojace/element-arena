/**
 * The premiere's film: seven wide panels as data, played by the comic's own
 * engine (film-player.ts): its camera, cast, sounds and captions. One thing
 * happens at a time, and each line stands long enough to be read twice
 * (tests/unit/story-premiere-film.test.ts).
 *
 * It tells a newcomer whose world this is and what went wrong in it, and no
 * more: a wrong note is heard, never whose or why.
 */
import { LIGHTS_CATCH, underLight } from "../comic/backdrops/hum";
import { BOBWHITE } from "../comic/cues/premiere";
import {
  HEARTH,
  POT_SINGS,
  SEA_EDGE,
  WAVES_BREAK,
} from "../comic/backdrops/premiere-places";
import { GRAZING_TALL } from "../comic/cast/sheep-pose";
import type {
  Comic,
  ComicActor,
  ComicCast,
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
  yours: 5,
  villagers: 3.2,
  kettle: 1.1,
  note: 1,
  wrong: 2.6,
  sheep: 0.8,
  wave: 0.7,
  steps: 1.4,
  cloth: 0.8,
  bird: 2.2,
  leaves: 0.8,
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
/** The song, hummed: four short notes `every` ms apart, the last held. */
const hummed = (
  at: number,
  every: number,
  volume: number = LOUD.yours,
): PanelCueData[] =>
  SONG.map((note, i) => ({
    at: at + i * every,
    cue: "mm",
    volume,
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
    // (Up by the wall, where Skip never covers its feet.)
    spot: { x: 87, bottom: 24.5, height: 19.1 * (up ? 1 : GRAZING_TALL) },
    ...actor,
  },
];

/** The meadow hums along: its air stays under the song. */
const AIR = { withNotes: 0.7 };

/** You come by humming; behind you a sheep joins in. */
const JOINS_IN = { looksUp: 2300, sings: 4150, stops: 5350 };
const MEADOW: ComicPanel = {
  backdrop: "sheep-gate",
  width: 1,
  ms: 6100,
  camera: camera(6100, [3, 0, 1.04], [-1, 0, 1.08]),
  cues: [
    ...hummed(900, 430),
    // (Somebody in the grass answers, before the sheep does.)
    { at: 2900, cue: "bobwhite", volume: LOUD.bird },
    { at: JOINS_IN.sings, cue: "bleat", volume: LOUD.sheep },
  ],
  sound: AIR,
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
      spot: { x: 64, bottom: 14, height: 42 },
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

/** Four small waves break on the four notes, each further up the sand than the
 *  last, till the foam comes to the feet of two villagers who hum along. */
const SWAYS = { at: 250, every: WAVES_BREAK.every * 2, by: 3.5 };
const SEA: ComicPanel = {
  backdrop: "song-beach",
  width: 1,
  ms: 4000,
  camera: camera(4000, [1, 0, 1.03], [-1, 0, 1.03]),
  cues: [
    ...hummed(WAVES_BREAK.first, WAVES_BREAK.every, LOUD.villagers),
    ...SONG.map((note, i) => ({
      at: WAVES_BREAK.first + i * WAVES_BREAK.every,
      cue: "wave" as const,
      volume: LOUD.wave * (0.6 + i * 0.13),
      semitones: note - 4,
      cutAfter: i < SONG.length - 1 ? 520 : 1300,
    })),
  ],
  waters: [{ of: "song-wash", ...SEA_EDGE, lands: WAVES_BREAK.first }],
  actors: [
    {
      who: "puddle",
      pose: "idle",
      facing: "right",
      mood: "happy",
      sways: SWAYS,
      // (Both by their own height from the left edge, so that on a narrow
      // screen neither is cut off there nor stands over the other's face.)
      spot: { x: 1, aside: 0.96, bottom: 10.5, height: 28 },
    },
    {
      who: "coral",
      pose: "idle",
      facing: "right",
      mood: "happy",
      sways: SWAYS,
      spot: { x: 1, aside: 2.2, bottom: 9, height: 31 },
    },
  ],
  sounds: SONG.map((_, i) => ({
    text: "shh",
    x: 46 + i * 11.5,
    bottom: 43 + i * 5,
    tilt: -6 + i * 3,
    size: "soft" as const,
    at: WAVES_BREAK.first + i * WAVES_BREAK.every,
    drift: true,
  })),
  caption: "storyintro.film.sea",
  captionAt: 600,
};

/** The pot sings the song, a puff of steam for every note. */
const SOUP: ComicPanel = {
  backdrop: "soup-hearth",
  width: 1,
  ms: 4000,
  camera: camera(4000, [-1, 0, 1.03], [1, 0, 1.03]),
  cues: SONG.map((note, i) => ({
    at: POT_SINGS.first + i * POT_SINGS.every,
    cue: "kettleSings",
    volume: LOUD.kettle,
    semitones: note - 12,
    cutAfter: 380,
  })),
  waters: [
    { of: "hearth-fire", ...HEARTH, lands: 0 },
    { of: "hearth-steam", ...HEARTH, lands: 0 },
  ],
  actors: [
    {
      who: "ladle",
      pose: "idle",
      facing: "left",
      mood: "happy",
      sways: { at: 300, every: POT_SINGS.every * 2, by: 3 },
      // (Its hind foot clear of Skip, its nose clear of the flames.)
      spot: { x: 57.5, bottom: 8, height: 43 },
    },
  ],
  sounds: steps("toot", POT_SINGS.first, POT_SINGS.every, {
    x: 31,
    bottom: 60,
    across: 6,
  }),
  caption: "storyintro.film.soup",
  captionAt: 600,
};

/** Under each light the faint shape of whose it is, and no more: who they are
 *  is the chapters' to tell. Each comes with its light. */
const KEEPERS: readonly (readonly [
  light: number,
  ComicCast,
  height: number,
  aside?: number,
])[] = [
  [0, "cragmuff", 15],
  [1, "tidelotl", 15],
  [2, "inkpurr", 15],
  [3, "snoozaku", 15],
  [4, "prismell", 14],
  [5, "lumiwick", 13.5],
  [6, "fizz", 12, -1.3],
  [6, "crackle", 12, 1.3],
];
const shapes = (): ComicActor[] =>
  KEEPERS.map(([light, who, height, aside = 0]) => {
    const { x, bottom } = underLight(light);
    return {
      who,
      pose: "idle",
      facing: "down",
      layer: "far",
      silhouette: true,
      haze: 1,
      noShadow: "in a dream",
      comes: {
        at: LIGHTS_CATCH.first + light * LIGHTS_CATCH.every,
        ms: LIGHTS_CATCH.over,
      },
      spot: { x: x + aside, bottom, height },
    };
  });

/** Each Keeper's note, in its own voice and at its own pitch
 *  (cues/keepers.ts). They ring together, and have died away by the picture's
 *  end: TI would grate on the DO you hum in the next. */
const RINGS_TO = 4250,
  RING_FADES = 500;
const GIVEN = [
  "givesDo",
  "givesRe",
  "givesMi",
  "givesFa",
  "givesSol",
  "givesLa",
  "givesTi",
] as const;
const SEVEN: ComicPanel = {
  backdrop: "hum-catches",
  width: 1,
  ms: 4800,
  camera: camera(4800, [-1, 0, 1.03], [1, 0, 1.03]),
  cues: GIVEN.map((cue, i) => {
    const at = LIGHTS_CATCH.first + i * LIGHTS_CATCH.every;
    return {
      at,
      cue,
      volume: LOUD.note,
      cutAfter: RINGS_TO - at,
      fadeOut: RING_FADES,
    };
  }),
  actors: shapes(),
  caption: "storyintro.film.seven",
  captionAt: 500,
};

/** You finish the song, a small rest, and then it comes, in no note's place.
 *  After it nobody makes a sound; only a little wind in the leaves comes back
 *  (a cue: the place's own leaves rest for seconds on end, as they like). */
export const WRONG = {
  hums: 250,
  every: 340,
  at: 2350,
  stare: 2450,
  windAgain: 5500,
};
const wakes: Partial<ComicActor> = {
  holds: [{ at: WRONG.stare, pose: "idle" }],
  turns: [{ at: WRONG.stare, facing: "right" }],
  moods: [{ at: WRONG.stare, mood: "surprised" }],
};
const WRONG_NOTE: ComicPanel = {
  backdrop: "sheep-gate",
  width: 1,
  ms: 6500,
  camera: camera(6500, [-3, -4, 1.18], [-4, -4, 1.27]),
  cues: [
    ...hummed(WRONG.hums, WRONG.every),
    // (Its "bob" and no more: the wrong note comes where its "WHITE" would.)
    {
      at: WRONG.at - BOBWHITE.bob - 120,
      cue: "bobwhite",
      volume: LOUD.bird,
      cutAfter: BOBWHITE.bob,
    },
    ...wrongNote(WRONG.at),
    { at: WRONG.windAgain, cue: "leavesPass", volume: LOUD.leaves },
  ],
  sound: {
    ...AIR,
    hush: [{ at: WRONG.at, why: "The wrong note takes the meadow with it." }],
  },
  actors: [
    // (Nearer than in the first picture: the one at the far left is out of it.)
    ...flock(true, wakes).slice(1),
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
      acts: [{ does: "start", at: WRONG.stare }],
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
      x: 72,
      bottom: 57,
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
  sound: { silent: "Everybody listens; the leaves it has left are a cue." },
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
      spot: { x: 23, bottom: -14, height: 70 },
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
      acts: [{ does: "hips", at: LOOKS.you, until: LOOKS.away - 100 }],
      turns: [{ at: LOOKS.away + 70, facing: "right" }],
      spot: { x: 59, bottom: -23, height: 84 },
    },
  ],
  caption: "storyintro.film.sheep",
  captionAt: 700,
};

/** Your snack is packed; the gate stands open, and you go off down the road,
 *  smaller and smaller, to the mountains chapter 1 begins under. */
const LEAVES_AT = 800,
  STEP_MS = 430;
/** Your snack on a stick over your shoulder. Seen from behind it is nearer
 *  than you, so it lies over your head's side, whatever grows there; its butt
 *  goes over the shoulder, and the bundle hangs out past your head. */
const SNACK: ComicActor["has"] = {
  picture: "snack-on-stick",
  x: 35,
  up: 19,
  width: 50,
  swings: { degrees: 2.6, about: { x: 11, up: 4 }, every: STEP_MS },
};
const OFF_YOU_GO: ComicPanel = {
  backdrop: "sheep-road",
  width: 1,
  ms: 5000,
  camera: camera(5000, [0, -3, 1.1], [0, -3, 1.07]),
  cues: [
    ...Array.from({ length: 9 }, (_, i) => ({
      at: LEAVES_AT + i * STEP_MS,
      cue: "stepGround" as const,
      volume: LOUD.steps / (1 + i * 0.35),
      // (With Reduce motion and on Low graphics you stand at the gate.)
      ofMotion: true as const,
    })),
    // (And there it is again, once you are through the gate.)
    { at: 3000, cue: "bobwhite", volume: LOUD.bird },
  ],
  actors: [
    {
      who: "sheep-right",
      pose: "idle",
      facing: "right",
      gaze: "right",
      spot: { x: 26, bottom: 15, height: 30 },
    },
    {
      who: "sheep-left",
      pose: "sit",
      facing: "left",
      spot: { x: 75, bottom: 16, height: 29 * GRAZING_TALL },
    },
    {
      who: "you",
      pose: "idle",
      facing: "up",
      has: SNACK,
      goesFar: {
        at: LEAVES_AT,
        ms: 5000 + DRIFT_ON - LEAVES_AT,
        to: { x: 50.5, bottom: 31.5 },
        eye: 44,
      },
      spot: { x: 49, bottom: 7, height: 44 },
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
export const TITLE_CUES: ComicPanel["cues"] = [
  { at: 700, cue: "givesSol", volume: LOUD.note * 0.5 },
  { at: 1150, cue: "givesMi", volume: LOUD.note * 0.55 },
  { at: 1650, cue: "givesDo", volume: LOUD.note * 0.9 },
];
