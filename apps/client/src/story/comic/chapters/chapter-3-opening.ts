/**
 * Chapter 3's opening comic, before its first stage (T1): panel 1 of
 * docs/story/chapter-3.md on claude/story-design (section 10, "Opening",
 * with its drawing and motion notes).
 */
import type { Comic } from "../comic-types";

/** Tidefin's rowboat at the jetty, its far side and its near side. */
const BOAT = { x: 18, bottom: 2, height: 17.5 };

export const CHAPTER_3_OPENING: Comic = {
  id: "ch3.opening",
  place: { before: "c3-t1" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.title",
  pages: [
    {
      // Panel 1 · establishing · high angle, down to the boat · 6 s.
      id: "gardens",
      panels: [
        {
          backdrop: "gardens-wide-copies",
          width: 1,
          ms: 6000,
          // Down from the moon, over the dark garden, to the boat.
          camera: {
            from: { x: 0, y: 28, zoom: 1.6 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 4000,
          },
          props: [
            { picture: "gardens-boat-far", spot: BOAT },
            { picture: "gardens-boat-near", front: true, spot: BOAT },
          ],
          actors: [
            {
              who: "tidefin",
              pose: "idle",
              facing: "right",
              mood: "normal",
              noShadow: true,
              spot: { x: 16.5, bottom: 9.5, height: 20 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 43, bottom: 10, height: 21 },
            },
          ],
          sounds: [
            {
              text: "hee hee",
              x: 72,
              bottom: 27,
              tilt: -6,
              size: "soft",
              at: 3400,
            },
          ],
          // The last strokes are heard before the camera finds the boat.
          cues: [
            { at: 150, cue: "oars" },
            { at: 3400, cue: "copyGiggle", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch3.opening.wait",
              left: 2,
              right: 72,
              top: 30,
              at: 4000,
            },
            {
              who: "tidefin",
              line: "story.ch3.opening.waiting",
              left: 2,
              right: 72.5,
              top: 49,
              at: 5000,
            },
          ],
          caption: "story.ch3.opening.place",
          captionAt: 2000,
        },
      ],
    },
  ],
};
