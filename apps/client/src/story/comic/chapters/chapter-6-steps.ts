/**
 * Chapter 6 after the Echo Captain (T7): panel 10 of docs/story/chapter-6.md
 * on claude/story-design. Cindrake had its proper tussle; Pyranda knows
 * that laugh.
 */
import type { Comic, ComicActor } from "../comic-types";

/** The three of them on the Terrace stair, as both pages see them. */
const CINDRAKE: ComicActor = {
  who: "cindrake",
  pose: "sit",
  facing: "right",
  mood: "happy",
  spot: { x: 26, bottom: 13, height: 36 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 48, bottom: 13, height: 36 },
};
const PYRANDA: ComicActor = {
  who: "pyranda",
  pose: "sit",
  facing: "right",
  mood: "focus",
  spot: { x: 70, bottom: 13, height: 36 },
};

export const CHAPTER_6_STEPS: Comic = {
  id: "ch6.steps",
  place: { after: "c6-t7" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.steps.title",
  pages: [
    {
      // Panel 10 · medium · eye level: first on Cindrake…
      id: "proper-tussle",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 5, y: 0, zoom: 1.12 },
            to: { x: 6, y: -4, zoom: 1.16 },
            ms: 3400,
          },
          props: [
            {
              // The last of the Echo Captain.
              picture: "high-steps-bubble",
              spot: { x: 11, bottom: 14, height: 40 },
              until: 300,
              over: 900,
            },
          ],
          actors: [CINDRAKE, YOU, PYRANDA],
          cues: [
            { at: 300, cue: "blip" },
            { at: 700, cue: "rockWind", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.properTussle",
              left: 5,
              right: 50,
              top: 5,
              at: 600,
            },
            {
              who: "cindrake",
              line: "story.ch6.steps.itWasMe",
              left: 5,
              right: 50,
              top: 26,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // …then on Pyranda, looking up at the small light.
      id: "that-laugh",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: -9, y: -7, zoom: 1.22 },
            ms: 1600,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              noShadow: true,
              spot: { x: 90, bottom: 70, height: 10 },
            },
            CINDRAKE,
            YOU,
            PYRANDA,
          ],
          cues: [{ at: 100, cue: "cackleFar", volume: 0.5 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.steps.notSmug",
              left: 24,
              right: 20,
              top: 5,
              at: 700,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.nobodyAsks",
              left: 24,
              right: 20,
              top: 26,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
