/**
 * Chapter 1, panel 8a: after the fourth stage, before the side stage it
 * opens. Coach Cocoa says what an Echo is.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_COACH: Comic = {
  id: "ch1.coach",
  place: { after: "c1-t4" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.coach.title",
  pages: [
    {
      id: "echoes",
      panels: [
        {
          // Panel 8a · medium · 3 s, in the camp's practice ring. The
          // dummy is still wobbling from somebody's hit.
          backdrop: "camp",
          width: 1,
          ms: 3000,
          cues: [{ at: 250, cue: "whistle" }],
          camera: {
            from: { x: 1, y: 0, zoom: 1.04 },
            to: { x: -1, y: 0, zoom: 1.08 },
            ms: 3000,
          },
          props: [
            {
              picture: "camp-dummy",
              spot: { x: 70, bottom: 15, height: 44 },
              motion: { kind: "wobble", at: 0 },
            },
            {
              // Round Cocoa's neck.
              picture: "camp-whistle",
              spot: { x: 50, bottom: 16.8, height: 9 },
              front: true,
            },
          ],
          actors: [
            {
              who: "cocoa",
              pose: "idle",
              mood: "happy",
              spot: { x: 50, bottom: 13, height: 30 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 28, bottom: 13, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "cocoa",
              line: "story.ch1.coach.notMonsters",
              left: 12,
              right: 54,
              top: 10,
              at: 500,
            },
            {
              who: "cocoa",
              line: "story.ch1.coach.stillGoing",
              left: 48,
              right: 3,
              top: 10,
              at: 1800,
            },
          ],
        },
      ],
    },
  ],
};
