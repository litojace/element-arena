/**
 * Chapter 6 after its first duel (T1): panels 5 and 5a of
 * docs/story/chapter-6.md on claude/story-design. Pyranda was brave, and
 * asks you if it was.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_CANYON: Comic = {
  id: "ch6.canyon",
  place: { after: "c6-t1" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.canyon.title",
  pages: [
    {
      // Panel 5 · medium · eye level · 3.5 s, pushing in on Pyranda.
      id: "brave",
      panels: [
        {
          backdrop: "canyon",
          width: 1,
          ms: 3500,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -4, y: -3, zoom: 1.16 },
            ms: 3500,
          },
          props: [
            {
              picture: "canyon-rock",
              spot: { x: 91, bottom: 6, height: 26 },
            },
          ],
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "dizzy",
              moods: [{ at: 1000, mood: "happy" }],
              spot: { x: 61, bottom: 13, height: 44 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              beats: [{ at: 400, pose: "skill1" }],
              spot: { x: 33, bottom: 14, height: 44 },
            },
          ],
          cues: [
            { at: 100, cue: "rockWind" },
            { at: 1050, cue: "pyrandaSqueak", semitones: 3 },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "quips.pyranda.brave",
              left: 48,
              right: 6,
              top: 7,
              at: 1200,
            },
          ],
        },
      ],
      replies: [
        { id: "veryBrave", line: "story.ch6.canyon.veryBrave" },
        { id: "elevenTimes", line: "story.ch6.canyon.elevenTimes" },
      ],
    },
    {
      // Told it was brave: no words, all tail.
      id: "very-brave",
      after: "veryBrave",
      panels: [
        {
          backdrop: "canyon",
          width: 1,
          ms: 2200,
          camera: {
            from: { x: -14, y: -11, zoom: 1.56 },
            to: { x: -14, y: -12, zoom: 1.62 },
            ms: 2200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "happy",
              holds: [{ at: 500, pose: "victory" }],
              spot: { x: 61, bottom: 13, height: 44 },
            },
          ],
          cues: [{ at: 500, cue: "pyrandaSqueak", semitones: 5 }],
        },
      ],
    },
    {
      // Panel 5a, after "You said sorry eleven times": it kept count too.
      id: "twelve",
      after: "elevenTimes",
      panels: [
        {
          backdrop: "canyon",
          width: 1,
          ms: 2200,
          camera: {
            from: { x: -14, y: -11, zoom: 1.56 },
            to: { x: -14, y: -12, zoom: 1.62 },
            ms: 2200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "hurt",
              spot: { x: 61, bottom: 13, height: 44 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.canyon.twelve",
              left: 4,
              right: 50,
              top: 12,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
