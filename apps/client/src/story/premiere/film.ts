/**
 * The premiere's film: three wide panels as data, played by the comic's own
 * engine (film-player.ts): its camera, cast, sounds and captions. It says
 * what the first chapter's first pages say and no more: a wrong note is
 * heard, never whose or why.
 */
import { LIGHTS_FALTER } from "../comic/backdrops/hum";
import type { Comic, ComicPanel } from "../comic/comic-types";
import { KEEPER_NOTES } from "../comic/cues/notes";

/** The camera drifts on past a panel's end (`ms`), so none stands still. */
const DRIFT_ON = 600;

const PANELS: ComicPanel[] = [
  {
    backdrop: "vale-wide",
    width: 1,
    ms: 2900,
    cues: [
      { at: 200, cue: "hum" },
      { at: 400, cue: "breeze" },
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
    ms: 3500,
    cues: [
      ...Object.values(KEEPER_NOTES).map((semitones, i) => ({
        at: LIGHTS_FALTER.first + i * LIGHTS_FALTER.every,
        cue: "keeperNote" as const,
        volume: 0.55,
        semitones,
      })),
      { at: LIGHTS_FALTER.at, cue: "sour" },
    ],
    camera: {
      from: { x: 0, y: 0, zoom: 1.02 },
      to: { x: 0, y: 0, zoom: 1.12 },
      ms: 3500 + DRIFT_ON,
    },
    shake: { at: LIGHTS_FALTER.at, strength: "light" },
    actors: [],
    sounds: [
      {
        text: "hMm…mm?",
        x: 64,
        bottom: 12,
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
    ms: 2200,
    cues: [{ at: 300, cue: "mm", volume: 2.5 }],
    camera: {
      from: { x: 0, y: 0, zoom: 1.02 },
      to: { x: 0, y: 1, zoom: 1.12 },
      ms: 2200 + DRIFT_ON,
    },
    actors: [
      {
        who: "you",
        pose: "idle",
        facing: "down",
        noShadow: "cut off",
        spot: { x: 70, bottom: -12, height: 88 },
        turns: [{ at: 800, facing: "right" }],
        moods: [
          { at: 0, mood: "hurt" },
          { at: 800, mood: "focus" },
        ],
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
