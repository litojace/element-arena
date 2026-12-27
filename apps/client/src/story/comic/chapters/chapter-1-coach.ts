/**
 * Chapter 1, panel 8a (the read-through, P8a): after the fourth stage,
 * before the side stage it opens. Coach Cocoa says what an Echo is, with
 * the Spire on the horizon.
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
              mood: "listening",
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
          ],
        },
      ],
    },
    {
      // The tower over there; and one great match, going on by itself.
      id: "still-ringing",
      panels: [
        {
          backdrop: "spire-view",
          width: 1,
          ms: 5200,
          cues: [{ at: 900, cue: "crystalChime", volume: 0.8 }],
          camera: {
            from: { x: -2, y: 0, zoom: 1.05 },
            to: { x: 2, y: 0, zoom: 1.1 },
            ms: 5200,
          },
          props: [
            {
              picture: "camp-whistle",
              spot: { x: 34, bottom: 18.8, height: 9.0 },
              front: true,
            },
          ],
          actors: [
            {
              who: "cocoa",
              pose: "idle",
              facing: "right",
              mood: "happy",
              beats: [{ at: 700, pose: "basic" }],
              spot: { x: 33, bottom: 15, height: 27 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "listening",
              facing: "right",
              spot: { x: 12, bottom: 15, height: 33 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              echo: true,
              comes: { at: 2700, ms: 900 },
              beats: [
                { at: 3300, pose: "basic" },
                { at: 4500, pose: "blink" },
              ],
              spot: { x: 54, bottom: 21, height: 28 },
            },
            {
              who: "halcyra",
              pose: "idle",
              facing: "left",
              echo: true,
              comes: { at: 2700, ms: 900 },
              beats: [{ at: 3900, pose: "basic" }],
              spot: { x: 80, bottom: 21, height: 28 },
            },
          ],
          bubbles: [
            {
              who: "cocoa",
              line: "story.ch1.coach.spire",
              left: 14,
              right: 42,
              top: 5,
              at: 400,
            },
            {
              who: "cocoa",
              line: "story.ch1.coach.stillGoing",
              left: 16,
              right: 42,
              top: 25,
              at: 2800,
            },
          ],
        },
      ],
    },
  ],
};
