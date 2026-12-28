/**
 * The premiere's film: three wide panels as data, played by the comic's own
 * engine (film-player.ts): its camera, cast, sounds and captions. It says
 * what the first chapter's first pages say and no more: a wrong note is
 * heard, never whose or why.
 */
import { LIGHTS_FALTER } from "../comic/backdrops/hum";
import type { Comic, ComicPanel } from "../comic/comic-types";
import { KEEPER_NOTES } from "../comic/cues/notes";

/**
 * How loud it is (volumes over the comic's own): it plays alone, once, often
 * from a phone's speaker. The notes stand over the hum and the breeze, and
 * the wrong one over the notes. Measured, in docs/story-introduction.md.
 */
const LOUD = { hum: 2.4, breeze: 1.9, note: 1, wrong: 4 } as const;

/**
 * The wrong note: the hum gone sour, and itself again a little sharp and a
 * moment late, so the two grate on each other. `share` of its full level.
 */
const wrongNote = (at: number, share = 1): ComicPanel["cues"] => [
  { at, cue: "sour", volume: LOUD.wrong * share },
  {
    at: at + 110,
    cue: "sour",
    volume: LOUD.wrong * share * 0.8,
    semitones: 0.9,
  },
];

/** The camera drifts on past a panel's end (`ms`), so none stands still. */
const DRIFT_ON = 600;

/** The seven notes' panel, and how long they ring into the wrong one. */
const SEVEN_MS = 3050,
  NOTES_OVERLAP = 250;
/** The last panel, and when you turn to where the wrong note came from. */
const REACTION_MS = 2850,
  TURNS_AT = 1100;

const PANELS: ComicPanel[] = [
  {
    backdrop: "vale-wide",
    width: 1,
    ms: 2900,
    cues: [
      { at: 200, cue: "hum", volume: LOUD.hum },
      { at: 400, cue: "breeze", volume: LOUD.breeze },
      { at: 1600, cue: "hum", volume: LOUD.hum * 0.8 },
    ],
    camera: {
      from: { x: 4, y: 0, zoom: 1.07 },
      to: { x: -3, y: 0, zoom: 1.12 },
      ms: 2900 + DRIFT_ON,
    },
    actors: [
      {
        who: "you",
        pose: "idle",
        mood: "happy",
        facing: "right",
        walkIn: { from: -24, ms: 2700 },
        spot: { x: 64, bottom: 13, height: 42 },
      },
    ],
    sounds: [
      {
        text: "hmmMMmm~",
        x: 72,
        bottom: 60,
        tilt: -4,
        size: "soft",
        at: 500,
        drift: true,
      },
    ],
    caption: "storyintro.film.world",
    captionAt: 300,
  },
  {
    backdrop: "hum-falters",
    width: 1,
    ms: SEVEN_MS,
    cues: [
      // Each falls silent as its light dulls: the wrong note is left alone.
      ...Object.values(KEEPER_NOTES).map((semitones, i) => {
        const at = LIGHTS_FALTER.first + i * LIGHTS_FALTER.every;
        return {
          at,
          cue: "keeperNote" as const,
          volume: LOUD.note,
          semitones,
          cutAfter:
            LIGHTS_FALTER.at + i * LIGHTS_FALTER.apart + NOTES_OVERLAP - at,
        };
      }),
      ...wrongNote(LIGHTS_FALTER.at)!,
    ],
    camera: {
      from: { x: 0, y: 0, zoom: 1.02 },
      to: { x: 0, y: 0, zoom: 1.12 },
      ms: SEVEN_MS + DRIFT_ON,
    },
    shake: { at: LIGHTS_FALTER.at, strength: "light" },
    actors: [],
    sounds: [
      {
        text: "hMm…mm?",
        // (In the open sky over the lights: Skip is under them.)
        x: 60,
        bottom: 52,
        tilt: 11,
        size: "loud",
        at: LIGHTS_FALTER.at,
      },
    ],
    caption: "storyintro.film.seven",
    captionAt: 200,
  },
  {
    backdrop: "vale-close",
    width: 1,
    ms: REACTION_MS,
    cues: [
      // It rings on, further off, to the right.
      ...wrongNote(100, 0.5)!,
      { at: 1000, cue: "breeze", volume: LOUD.breeze },
    ],
    camera: {
      from: { x: 0, y: 0, zoom: 1.02 },
      to: { x: 0, y: 1, zoom: 1.12 },
      ms: REACTION_MS + DRIFT_ON,
    },
    actors: [
      {
        who: "you",
        pose: "idle",
        facing: "down",
        noShadow: "cut off",
        armsLow: true,
        // Its crest, a costume's too, stays under the words.
        spot: { x: 50, bottom: -23, height: 84 },
        mood: "normal",
        moods: [
          { at: 150, mood: "surprised" },
          { at: TURNS_AT, mood: "worried" },
        ],
        // (While its eyes are shut on the change of face: face-change.ts.)
        turns: [{ at: TURNS_AT + 70, facing: "right" }],
      },
    ],
    caption: "storyintro.film.wrong",
    captionAt: 200,
  },
];

export const PREMIERE_FILM: Comic = {
  id: "premiere",
  place: { before: "c1-t1" },
  element: "earth",
  kicker: "storymap.kicker",
  title: "storymap.title",
  pages: PANELS.map((panel, i) => ({ id: `film-${i + 1}`, panels: [panel] })),
};

/** The hum's recording sounds 212 Hz (measured): this puts it on a low DO. */
const HUM_ON_DO = -8.36;

/**
 * Under the title: the hum, in tune, and three of the seven notes coming down
 * to rest on DO, which rings out. The story opens on a question, but the
 * film ends on a note that is finished.
 */
export const TITLE_CUES: ComicPanel["cues"] = [
  { at: 200, cue: "hum", volume: LOUD.hum * 0.9, semitones: HUM_ON_DO },
  ...(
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
  })),
];
