/**
 * Chapter 4, panel 5: a pillow roof, after the first stage. You caught
 * Astrabun, and Zest's dream has leaked: it comes down on the only bridge.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type { Comic, ComicPanel } from "../comic-types";
import { atTheCrossing, zestAsleep } from "./chapter-4-crossing";

/** The dream: its two pictures and who is dreamt of rise and sink as one. */
const DREAM = { x: 48.8, bottom: 47.2, height: 52.2 } as const;

/** … and where it comes down: over the middle of the rope bridge. */
const ON_THE_BRIDGE = { x: 51.3, bottom: 14, height: 56 } as const;

const inTheWay = {
  ...atTheCrossing,
  actors: [
    zestAsleep,
    {
      who: "zest",
      pose: "wave",
      at: 0.35,
      layer: "mid",
      noShadow: "in a dream",
      afloat: true,
      spot: { x: 51.3, bottom: 21, height: 34 },
    },
    {
      who: "astrabun",
      pose: "idle",
      facing: "right",
      mood: "happy",
      layer: "mid",
      spot: { x: 36.6, bottom: HEIGHTS_GROUND.crossing, height: 21 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      mood: "normal",
      layer: "mid",
      spot: { x: 33, bottom: HEIGHTS_GROUND.crossing, height: 21 },
    },
    {
      who: "mystowl",
      pose: "idle",
      facing: "right",
      mood: "normal",
      layer: "mid",
      spot: { x: 40.2, bottom: HEIGHTS_GROUND.crossing, height: 21 },
    },
  ],
  props: [
    {
      picture: "heights-dream-in",
      layer: "mid",
      afloat: true,
      spot: ON_THE_BRIDGE,
    },
    {
      picture: "heights-dream",
      layer: "mid",
      afloat: true,
      front: true,
      spot: ON_THE_BRIDGE,
    },
  ],
} satisfies Partial<ComicPanel>;
const AT_THE_BRIDGE = { x: 5, y: 1, zoom: 1.22 };

export const CHAPTER_4_ROOF: Comic = {
  id: "ch4.roof",
  place: { after: "c4-t1" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.roof.title",
  pages: [
    {
      id: "it-leaked",
      panels: [
        {
          // Panel 5 · medium, tilting up · 6.5 s: from Astrabun to Mystowl,
          // dozing on the ridge, to a dream the size of a house. The camera is
          // nearly there when Mystowl speaks, so its bubble points at it.
          backdrop: "heights-roof",
          width: 1,
          ms: 6300,
          // "A laugh; a snore, mid-word; a soft wobble."
          cues: [
            { at: 200, cue: "giggle" },
            { at: 4800, cue: "snore", volume: 0.5 },
          ],
          camera: {
            from: { x: 4, y: -24, zoom: 1.6 },
            to: { x: -4, y: 4, zoom: 1.08 },
            at: 400,
            ms: 1900,
          },
          actors: [
            {
              // The real one, down on the dock: asleep, and smiling.
              who: "zest",
              pose: "idle",
              asleep: true,
              layer: "mid",
              tilt: 80,
              on: "the dock, far below",
              spot: { x: 38.6, bottom: 9.7, height: 5.8 },
            },
            {
              // The one it dreams of, showing its muscles.
              who: "zest",
              pose: "wave",
              at: 0.35,
              layer: "mid",
              noShadow: "in a dream",
              afloat: true,
              spot: { x: 48.8, bottom: 52, height: 34 },
            },
            {
              who: "astrabun",
              pose: "sit",
              mood: "happy",
              layer: "mid",
              spot: { x: 46, bottom: HEIGHTS_GROUND.roof, height: 21 },
            },
            {
              who: "you",
              pose: "sit",
              facing: "left",
              mood: "normal",
              layer: "mid",
              spot: { x: 51, bottom: HEIGHTS_GROUND.roof, height: 21 },
            },
            {
              // Asleep on the ridge beside you; awake for a word; asleep.
              who: "mystowl",
              pose: "sit",
              mood: "happy",
              moods: [
                { at: 3100, mood: "normal" },
                { at: 4600, mood: "happy" },
              ],
              spot: { x: 57.2, bottom: HEIGHTS_GROUND.roof, height: 20 },
            },
          ],
          props: [
            {
              picture: "heights-dream-in",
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
          ],
          sounds: [
            {
              // Mystowl's, off again mid-word: over its crest, on the side its
              // bubble leaves free in every language.
              text: "z",
              layer: "mid",
              x: 52.5,
              bottom: 29,
              tilt: 8,
              size: "soft",
              at: 4600,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.roof.caughtMe",
              left: 3,
              right: 68,
              top: 8,
              at: 1900,
            },
            {
              who: "mystowl",
              line: "story.ch4.roof.except",
              left: 57.5,
              right: 2,
              top: 4,
              at: 3300,
            },
            {
              who: "mystowl",
              line: "story.ch4.roof.myNap",
              left: 57.5,
              right: 2,
              top: 24,
              at: 4300,
            },
          ],
        },
      ],
    },
    {
      // It comes down across the way on, with Zest in it, flexing.
      id: "its-dream",
      panels: [
        {
          ...inTheWay,
          ms: 3400,
          cues: [
            { at: 300, cue: "wobble", volume: 0.6 },
            { at: 100, cue: "breeze", volume: 0.5 },
          ],
          camera: {
            from: { x: 2, y: 3, zoom: 1.12 },
            to: AT_THE_BRIDGE,
            ms: 3200,
          },
          bubbles: [
            {
              who: "zest",
              from: 1,
              line: "story.ch4.roof.strongest",
              left: 60,
              right: 3,
              top: 3,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // Whose it is, and no way round it.
      id: "on-the-bridge",
      panels: [
        {
          ...inTheWay,
          ms: 5600,
          cues: [{ at: 3300, cue: "creak", volume: 0.5 }],
          camera: {
            from: AT_THE_BRIDGE,
            to: { x: 9, y: 4, zoom: 1.3 },
            at: 2400,
            ms: 2600,
          },
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.roof.itLeaked",
              left: 24,
              right: 48,
              top: 4,
              at: 500,
            },
            {
              who: "mystowl",
              line: "story.ch4.roof.onTheBridge",
              left: 30,
              right: 44,
              top: 28,
              at: 2700,
            },
          ],
        },
      ],
    },
  ],
};
