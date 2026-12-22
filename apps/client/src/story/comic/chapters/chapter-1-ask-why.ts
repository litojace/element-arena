/**
 * Chapter 1, panel 9: the Crystal Hollow, after the 2v2. The first time
 * Terradon opens its eyes, and the question the chapter turns on.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_ASK_WHY: Comic = {
  id: "ch1.askWhy",
  place: { after: "c1-t5" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.askWhy.title",
  pages: [
    {
      id: "why",
      panels: [
        {
          // Panel 9 · medium · 4 s, pushing in on Terradon.
          backdrop: "hollow",
          width: 1,
          ms: 4000,
          cues: [{ at: 200, cue: "crystalChime" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: -4, y: 1, zoom: 1.16 },
            ms: 4000,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              // Asleep, then awake: its eyes open here for the first time.
              mood: "happy",
              moods: [{ at: 500, mood: "focus" }],
              spot: { x: 62, bottom: 12, height: 52 },
            },
            {
              who: "wombolder",
              pose: "sit",
              mood: "dizzy",
              moods: [{ at: 2100, mood: "normal" }],
              spot: { x: 33, bottom: 11, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.ch1.askWhy.ask",
              left: 38,
              right: 3,
              top: 8,
              at: 800,
            },
            {
              who: "wombolder",
              line: "story.ch1.askWhy.stubborn",
              left: 3,
              right: 64,
              top: 20,
              at: 2200,
            },
          ],
        },
      ],
    },
    {
      id: "holding",
      panels: [
        {
          // Its answer, by itself: the camera has gone to it (the hollow and
          // its crystals come nearer with it), it stands where it stood.
          backdrop: "hollow",
          width: 1,
          ms: 2400,
          camera: {
            from: { x: -18, y: 5, zoom: 1.9 },
            to: { x: -19, y: 5.5, zoom: 1.98 },
            ms: 2400,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              mood: "focus",
              spot: { x: 62, bottom: 12, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.ch1.askWhy.holding",
              left: 6,
              right: 40,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
  ],
};
