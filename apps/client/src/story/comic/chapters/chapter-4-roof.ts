/**
 * Chapter 4, panel 5: a pillow roof, after the first stage. You caught
 * Astrabun, and Zest's dream has leaked.
 */
import type { Comic } from "../comic-types";

/** The dream: its two pictures and who is dreamt of rise and sink as one. */
const DREAM = { x: 48.8, bottom: 47.2, height: 52.2 } as const;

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
          // floating asleep, to a dream the size of a house. The camera is
          // nearly there when Mystowl speaks, so its bubble points at it.
          backdrop: "heights-roof",
          width: 1,
          ms: 6500,
          // "A laugh; a snore, mid-word; a soft wobble."
          cues: [
            { at: 200, cue: "giggle" },
            { at: 3700, cue: "snore", volume: 0.5 },
            { at: 4400, cue: "wobble", volume: 0.6 },
          ],
          camera: {
            from: { x: 4, y: -24, zoom: 1.6 },
            to: { x: -4, y: 4, zoom: 1.08 },
            at: 900,
            ms: 2200,
          },
          actors: [
            {
              // The real one, down on the dock: asleep, and smiling.
              who: "zest",
              pose: "idle",
              asleep: true,
              layer: "mid",
              tilt: 80,
              spot: { x: 38.6, bottom: 9.7, height: 5.8 },
            },
            {
              // The one it dreams of, showing its muscles.
              who: "zest",
              pose: "wave",
              at: 0.35,
              layer: "mid",
              noShadow: true,
              afloat: true,
              spot: { x: 48.8, bottom: 52, height: 34 },
            },
            {
              who: "astrabun",
              pose: "sit",
              mood: "happy",
              layer: "mid",
              spot: { x: 46, bottom: 13.8, height: 21 },
            },
            {
              who: "you",
              pose: "sit",
              facing: "left",
              mood: "normal",
              layer: "mid",
              spot: { x: 51, bottom: 13.8, height: 21 },
            },
            {
              // Asleep in the air; awake for a word; asleep; awake again.
              who: "mystowl",
              pose: "idle",
              mood: "happy",
              moods: [
                { at: 2000, mood: "normal" },
                { at: 3500, mood: "happy" },
                { at: 4400, mood: "normal" },
              ],
              noShadow: true,
              spot: { x: 59.2, bottom: 25, height: 17 },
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
              // Mystowl's, off again mid-word.
              text: "z",
              layer: "mid",
              x: 57.2,
              bottom: 41,
              tilt: 8,
              size: "soft",
              at: 3500,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.roof.caughtMe",
              left: 3,
              right: 68,
              top: 40,
              at: 600,
            },
            {
              who: "mystowl",
              line: "story.ch4.roof.except",
              left: 57.5,
              right: 2,
              top: 4,
              at: 2200,
            },
            {
              who: "mystowl",
              line: "story.ch4.roof.myNap",
              left: 57.5,
              right: 2,
              top: 24,
              at: 3200,
            },
            {
              who: "mystowl",
              line: "story.ch4.roof.itLeaked",
              left: 57.5,
              right: 2,
              top: 34,
              at: 4600,
            },
          ],
        },
      ],
    },
  ],
};
