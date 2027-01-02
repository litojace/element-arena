/**
 * Chapter 4, panel 6: after the second stage the bridge is clear, and Zest
 * sleeps on, a winner. Then the Sheep Field: Lavender has lost count, and
 * Lotus' dream has come down over the path.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type { Comic, ComicActor, PictureProp } from "../comic-types";
import { atTheCrossing, zestAsleep } from "./chapter-4-crossing";

/** The dream: its two pictures and who is dreamt of rise and sink as one. */
const DREAM = { x: 64.7, bottom: 20, height: 71 } as const;

/** Leaning on its crook, asleep, and counting all the same. */
export const lavenderAsleep: ComicActor = {
  who: "lavender",
  pose: "idle",
  asleep: true,
  layer: "mid",
  lean: -9,
  spot: { x: 41, bottom: HEIGHTS_GROUND.fieldBack, height: 19 },
};
const inTheField: ComicActor[] = [
  lavenderAsleep,
  {
    // Afloat on a pond that isn't there.
    who: "lotus",
    pose: "idle",
    asleep: true,
    layer: "mid",
    noShadow: "in the water",
    afloat: true,
    spot: { x: 50.8, bottom: 16.4, height: 18 },
  },
  {
    // The one it dreams of, as tall as the Observatory.
    who: "lotus",
    pose: "idle",
    layer: "mid",
    noShadow: "in a dream",
    afloat: true,
    spot: { x: 67.2, bottom: 28.6, height: 37 },
  },
];
const itsDream: PictureProp[] = [
  {
    picture: "heights-pond",
    layer: "mid",
    spot: { x: 50.8, bottom: 12.4, height: 10.2 },
  },
  {
    picture: "heights-dream-lotus",
    layer: "mid",
    afloat: true,
    spot: DREAM,
  },
  {
    picture: "heights-dream",
    layer: "mid",
    afloat: true,
    front: true,
    spot: DREAM,
  },
];

/** You and Astrabun, stopped where the path runs into the dream. */
const before = (mood: ComicActor["mood"]): ComicActor[] => [
  {
    who: "you",
    pose: "idle",
    facing: "right",
    mood: "normal",
    gaze: "up-right",
    layer: "mid",
    spot: { x: 54.9, bottom: HEIGHTS_GROUND.fieldBack, height: 21 },
  },
  {
    who: "astrabun",
    pose: "idle",
    facing: "right",
    mood,
    gaze: "up-right",
    layer: "mid",
    spot: { x: 58.4, bottom: HEIGHTS_GROUND.fieldBack, height: 21 },
  },
];

/** As near as its page before leaves the camera. */
const NEARER = { x: -6, y: 1, zoom: 1.12 };

export const CHAPTER_4_FIELD: Comic = {
  id: "ch4.field",
  place: { after: "c4-t2" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.field.title",
  pages: [
    {
      id: "zest-won",
      panels: [
        {
          ...atTheCrossing,
          ms: 5000,
          camera: {
            from: { x: 4, y: 2, zoom: 1.2 },
            to: { x: 30, y: -20, zoom: 1.7 },
            at: 400,
            ms: 2000,
          },
          actors: [
            zestAsleep,
            {
              who: "astrabun",
              pose: "idle",
              facing: "left",
              mood: "happy",
              layer: "mid",
              spot: { x: 34.6, bottom: HEIGHTS_GROUND.crossing, height: 21 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              mood: "happy",
              layer: "mid",
              spot: { x: 38.4, bottom: HEIGHTS_GROUND.crossing, height: 21 },
            },
          ],
          props: [
            {
              // All that is left of the dream.
              picture: "heights-sparks",
              layer: "mid",
              front: true,
              spot: { x: 51.3, bottom: 20, height: 40 },
              motion: { kind: "fade", at: 500 },
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.field.popped",
              left: 24,
              right: 48,
              top: 8,
              at: 1900,
            },
          ],
        },
      ],
    },
    {
      id: "lost-count",
      panels: [
        {
          // Panel 6 · medium · eye level · 4 s: the dream the path runs
          // into, over its shoulder.
          backdrop: "heights-field",
          width: 1,
          ms: 6300,
          // "A sheep's sleepy bleat."
          cues: [{ at: 250, cue: "bleat" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: NEARER,
            ms: 2000,
          },
          actors: [...inTheField, ...before("normal")],
          props: itsDream,
          bubbles: [
            {
              who: "lavender",
              line: "story.ch4.field.counting",
              left: 4,
              right: 56,
              top: 14,
              at: 1500,
            },
            {
              who: "lavender",
              line: "story.ch4.field.lostCount",
              left: 4,
              right: 56,
              top: 32,
              at: 2900,
            },
            {
              who: "lotus",
              // The big one.
              from: 2,
              line: "story.ch4.field.taller",
              left: 66,
              right: 1,
              top: 3,
              at: 4700,
            },
          ],
        },
      ],
    },
    {
      // Then a push in to it, until it closes over the eye.
      id: "in-we-go",
      panels: [
        {
          backdrop: "heights-field",
          width: 1,
          ms: 5000,
          // The dream closes over the picture (`engulf`).
          cues: [{ at: 3600, cue: "longBubble", cutAfter: 1100 }],
          engulf: { at: 3600 },
          camera: {
            from: NEARER,
            to: { x: -10, y: -1, zoom: 1.25 },
            ms: 3600,
          },
          actors: [...inTheField, ...before("happy")],
          props: itsDream,
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.field.beBig",
              // (Its tail comes down between you and Astrabun: smaller, it
              // stays nearer Astrabun in every language.)
              tight: true,
              left: 16,
              right: 48,
              top: 16,
              at: 700,
            },
          ],
        },
      ],
    },
  ],
};
