/**
 * The premiere's film: a story comic of three wide panels, as data, played
 * by the comic's own engine (its camera, cast, sounds and captions). It
 * says what the first chapter's first pages say and no more: a wrong note
 * is heard, never whose or why.
 */
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type {
  Backdrop,
  ScenePiece,
} from "../../apps/client/src/story/comic/backdrops/backdrop";
import {
  KEEPER_LIGHTS,
  lightAt,
  lightBox,
  lightPicture,
} from "../../apps/client/src/story/comic/scenery/hum-lights";
import { KEEPER_NOTES } from "../../apps/client/src/story/comic/cues/notes";

/** When each light catches with its note, and when all falter (ms). */
const CATCH = { first: 250, every: 210, over: 260 };
const FALTER = 2350;
/** How long each panel stands before the next fades in. */
export const PANEL_MS = [2900, 3500, 2200];

/** The lights closer together than the "Previously" hangs them: all seven are
 *  in the picture on every phone. One shrink of the whole string about its
 *  middle light, so the thread still meets from light to light. */
const CLOSE = 0.6;
const closeBox = (i: number) => {
  const { x, y, w, h } = lightBox(i);
  const middle = lightAt((KEEPER_LIGHTS - 1) / 2);
  return {
    x: middle.x + (x - middle.x) * CLOSE,
    y: middle.y + (y - middle.y) * CLOSE,
    w: w * CLOSE,
    h: h * CLOSE,
  };
};

/** The seven lights catch one after another, then dull at the wrong note. */
const lights: Backdrop = {
  layers: {
    far: [{ picture: "hum-sky" }],
    mid: Array.from({ length: KEEPER_LIGHTS }, (_, i): ScenePiece[] => {
      const box = closeBox(i);
      return [
        { picture: lightPicture(i, false), box },
        {
          picture: lightPicture(i, true),
          box,
          at: CATCH.first + i * CATCH.every,
          until: FALTER + i * 40,
          over: CATCH.over,
          always: true,
        },
      ];
    }).flat(),
  },
  ground: "none",
  darkSky: true,
};

const line = (key: string) => key as never;

export function premiereComic(): Comic {
  (BACKDROPS as Record<string, Backdrop>)["si-lights"] = lights;
  return {
    id: "premiere",
    place: { before: "c1-t1" },
    element: "earth",
    kicker: line("storymap.kicker"),
    title: line("storymap.title"),
    pages: [
      {
        id: "world",
        panels: [
          {
            backdrop: "vale-wide",
            width: 1,
            ms: PANEL_MS[0],
            cues: [
              { at: 200, cue: "hum" },
              { at: 400, cue: "breeze" },
            ],
            camera: {
              from: { x: 4, y: 0, zoom: 1.07 },
              to: { x: -3, y: 0, zoom: 1.12 },
              ms: PANEL_MS[0] + 600,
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
            caption: line("demo.film.1"),
            captionAt: 300,
          },
        ],
      },
      {
        id: "seven",
        panels: [
          {
            backdrop: "si-lights" as never,
            width: 1,
            ms: PANEL_MS[1],
            cues: [
              ...Object.values(KEEPER_NOTES).map((semitones, i) => ({
                at: CATCH.first + i * CATCH.every,
                cue: "keeperNote" as const,
                volume: 0.55,
                semitones,
              })),
              { at: FALTER, cue: "sour" as const },
            ],
            camera: {
              from: { x: 0, y: 0, zoom: 1.02 },
              to: { x: 0, y: 0, zoom: 1.12 },
              ms: PANEL_MS[1] + 600,
            },
            shake: { at: FALTER, strength: "light" },
            actors: [],
            sounds: [
              {
                text: "hMm…mm?",
                x: 64,
                bottom: 12,
                tilt: 11,
                size: "loud",
                at: FALTER,
              },
            ],
            caption: line("demo.film.2"),
            captionAt: 200,
          },
        ],
      },
      {
        id: "wrong",
        panels: [
          {
            backdrop: "vale-close",
            width: 1,
            ms: PANEL_MS[2],
            cues: [{ at: 300, cue: "mm", volume: 2.5 }],
            camera: {
              from: { x: 0, y: 0, zoom: 1.02 },
              to: { x: 0, y: 1, zoom: 1.12 },
              ms: PANEL_MS[2] + 600,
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
            caption: line("demo.film.3"),
            captionAt: 200,
          },
        ],
      },
    ],
  };
}
