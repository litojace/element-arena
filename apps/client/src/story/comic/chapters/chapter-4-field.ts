/**
 * Chapter 4, panel 6: the Sheep Field, after the second stage. Lavender has
 * lost count, and Lotus' dream has come down over the path.
 */
import type { Comic } from "../comic-types";

/** The dream: its two pictures and who is dreamt of rise and sink as one. */
const DREAM = { x: 64.7, bottom: 20, height: 71 } as const;

export const CHAPTER_4_FIELD: Comic = {
  id: "ch4.field",
  place: { after: "c4-t2" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.field.title",
  pages: [
    {
      id: "lost-count",
      panels: [
        {
          // Panel 6 · medium · eye level · 4 s: a push in to the dream the
          // path runs into, until it closes over the eye.
          backdrop: "heights-field",
          width: 1,
          ms: 4200,
          // "A sheep's sleepy bleat."; the dream, as it swells.
          cues: [
            { at: 250, cue: "bleat" },
            { at: 2800, cue: "wobble", volume: 0.5 },
          ],
          engulf: { at: 2800 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -10, y: 3, zoom: 1.22 },
            ms: 3000,
          },
          actors: [
            {
              // Leaning on its crook, asleep, and counting all the same.
              who: "lavender",
              pose: "idle",
              asleep: true,
              layer: "mid",
              tilt: -9,
              spot: { x: 41, bottom: 13.6, height: 19 },
            },
            {
              // Afloat on a pond that isn't there.
              who: "lotus",
              pose: "idle",
              asleep: true,
              layer: "mid",
              noShadow: true,
              afloat: true,
              spot: { x: 50.8, bottom: 16.4, height: 18 },
            },
            {
              // The one it dreams of, as tall as the Observatory.
              who: "lotus",
              pose: "idle",
              layer: "mid",
              noShadow: true,
              afloat: true,
              spot: { x: 67.2, bottom: 28.6, height: 37 },
            },
          ],
          props: [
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
          ],
          bubbles: [
            {
              who: "lavender",
              line: "story.ch4.field.counting",
              left: 4,
              right: 56,
              top: 14,
              at: 600,
            },
            {
              who: "lavender",
              line: "story.ch4.field.lostCount",
              left: 4,
              right: 56,
              top: 32,
              at: 2000,
            },
          ],
        },
      ],
    },
  ],
};
